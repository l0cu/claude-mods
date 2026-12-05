// Claude Code SessionStart hook, matchers "startup" and "clear" (.claude/settings.json): writes
// where the last session left off (with the branch's task list progress and the issues In
// Progress), the open pull requests and their checks, the repository's unread notifications, the
// issues ready to start (blocked by no open issue its body names as `Bloquejada per #<n>`, or the
// older `Blocked by #<n>`), and each plugin's version on main against what this machine's Claude
// Code has installed. Stdout becomes the agent's context; its first reply turns it into a short
// summary for the user (CLAUDE.md, "Harness"). Reads GitHub through the user's own `gh`;
// without it, or offline, it says so. Always exits 0.
// Ported from Batusaki/batusaki-website's scripts/claude-session-start.mjs, without its
// milestones, priorities and team content.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compose, git, gitPart, planFile, projectRoot, readInput } from './session-context.mjs';

const LIMIT = { commits: 5, prs: 10, notifications: 10, candidates: 3 };
const BOARD = 'claude-mods';

const root = projectRoot(await readInput());
const lines = (text) => text.split('\n').filter(Boolean);
const indent = (list) => list.map((l) => `  ${l}`).join('\n') || '  (none)';

/**
 * The branch's task list and its **Progrés** line (**Progress** in a plan before #23), as a note
 * after the branch's name.
 */
function progressOf(branch) {
  const plan = planFile(root, branch);
  if (!plan) return '';
  const line = fs.readFileSync(path.join(root, plan), 'utf8').match(/\*\*(?:Progrés|Progress)\*\*\s*([^\n]+)/)?.[1];
  return line ? ` (task list ${plan}: ${line.trim()})` : ` (task list ${plan})`;
}

// 1. Where we left off: git alone, so it works without GitHub.

git(root, ['fetch', 'origin', 'main', '--quiet']);
const branch = git(root, ['branch', '--show-current']);
const local = [
  `Current branch: ${branch || '(none)'}${progressOf(branch)}`,
  `Uncommitted changes: ${lines(git(root, ['status', '--short'])).length}`,
  `Last commits on main:\n${indent(lines(git(root, ['log', 'origin/main', '--first-parent', `-${LIMIT.commits}`, '--format=%h %cr · %s'])))}`,
];
const behind = branch === 'main' ? lines(git(root, ['log', '--oneline', 'HEAD..origin/main'])).length : 0;
if (behind) local.push(`Local main is ${behind} commit(s) behind origin/main.`);
const unmerged = lines(git(root, ['branch', '--no-merged', 'origin/main', '--format=%(refname:short)'])).filter((b) => b !== branch);
if (unmerged.length) local.push(`Other local branches not merged into main:\n${indent(unmerged.map((b) => `${b}${progressOf(b)}`))}`);
const parts = [{ title: 'Where we left off', body: local.join('\n') }];

// 2. GitHub, through the user's own gh: the open pull requests, the issues and the notifications.

/** gh on PATH, or where GitHub CLI installs on Windows; null when missing, signed out or offline. */
function findGh() {
  const candidates = ['gh'];
  if (process.platform === 'win32') candidates.push(path.join(process.env.ProgramFiles ?? 'C:\\Program Files', 'GitHub CLI', 'gh.exe'));
  for (const gh of candidates) {
    try {
      execFileSync(gh, ['auth', 'status'], { stdio: 'ignore', timeout: 10000 });
      return gh;
    } catch (err) {
      if (err.code !== 'ENOENT') return null;
    }
  }
  return null;
}

/** One word for a PR's checks, from gh's statusCheckRollup (check runs and status contexts). */
function checksOf(rollup) {
  if (!rollup?.length) return 'no checks';
  const results = rollup.map((c) => c.conclusion || c.state || c.status || '');
  if (results.some((r) => /FAILURE|CANCELLED|TIMED_OUT|ERROR|ACTION_REQUIRED|STARTUP_FAILURE/.test(r))) return 'failing';
  if (results.some((r) => !/SUCCESS|SKIPPED|NEUTRAL/.test(r))) return 'running';
  return 'passing';
}

const GH = findGh();
const gh = (args) => JSON.parse(execFileSync(GH, args, { cwd: root, encoding: 'utf8', timeout: 20000, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }));

const ISSUES = `query($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    issues(states: OPEN, first: 100) { nodes {
      number title body
      labels(first: 20) { nodes { name } }
      assignees(first: 5) { nodes { login } }
      parent { number }
      projectItems(first: 5) { nodes { project { title } fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } } } }
    } }
  }
}`;

const labels = (node) => node.labels.nodes.map((l) => l.name);
const status = (issue) => issue.projectItems.nodes.find((i) => i.project.title === BOARD)?.fieldValueByName?.name ?? 'not on the board';
const line = (i) => `#${i.number} ${i.title}`;

function pullRequests() {
  const prs = gh(['pr', 'list', '--state', 'open', '--limit', String(LIMIT.prs), '--json', 'number,title,isDraft,headRefName,author,statusCheckRollup']);
  const list = prs.map((p) => `#${p.number}${p.isDraft ? ' (draft)' : ''} ${p.title} · ${p.headRefName} · by ${p.author?.login ?? '?'} · checks ${checksOf(p.statusCheckRollup)}`);
  parts.push({ title: 'Open pull requests', body: indent(list) });
}

function issues() {
  const repo = gh(['repo', 'view', '--json', 'nameWithOwner']).nameWithOwner;
  const [owner, name] = repo.split('/');
  const nodes = gh(['api', 'graphql', '-f', `query=${ISSUES}`, '-F', `owner=${owner}`, '-F', `name=${name}`]).data.repository.issues.nodes;
  const open = new Set(nodes.map((i) => i.number));
  const work = nodes.filter((i) => !labels(i).includes('epic'));

  const inProgress = work.filter((i) => status(i) === 'In Progress').map((i) => `${line(i)} (${i.assignees.nodes.map((a) => a.login).join(', ') || 'unassigned'})`);
  parts[0].body += `\nIssues In Progress:\n${indent(inProgress)}`;

  let notes = [];
  try {
    notes = gh(['api', '--paginate', '--slurp', 'notifications']).flat().filter((n) => n.repository.full_name === repo);
  } catch {
    notes = null;
  }
  const todos = notes === null ? ['(notifications could not be read)'] : notes.slice(0, LIMIT.notifications).map((n) => `Notification (${n.reason}): ${n.subject.type} · ${n.subject.title}`);
  if (notes && notes.length > LIMIT.notifications) todos.push(`… and ${notes.length - LIMIT.notifications} more notifications`);
  parts.push({ title: 'Unread notifications for this repository', body: indent(todos) });

  // Ready to start: Todo (or not on the board) and blocked by no open issue; by epic, then number.
  const blockers = (i) => [...(i.body ?? '').matchAll(/(?:Bloquejada per|Blocked by) #(\d+)/gi)].map((m) => Number(m[1])).filter((n) => open.has(n));
  const todo = work.filter((i) => ['Todo', 'not on the board'].includes(status(i)));
  const ready = todo
    .filter((i) => !blockers(i).length)
    .sort((a, b) => (a.parent?.number ?? 1e9) - (b.parent?.number ?? 1e9) || a.number - b.number)
    .slice(0, LIMIT.candidates)
    .map((i) => `${line(i)}${i.parent ? ` [epic #${i.parent.number}]` : ' [no epic]'}`);
  const blocked = todo.filter((i) => blockers(i).length).map((i) => `${line(i)} ← blocked by ${blockers(i).map((n) => `#${n}`).join(', ')}`);
  parts.push({ title: 'Issues ready to start (best first)', body: `${indent(ready)}${blocked.length ? `\nBlocked:\n${indent(blocked)}` : ''}` });
}

if (!GH) {
  parts.push({ title: 'GitHub', body: '`gh` is missing, signed out (`gh auth login`) or GitHub is unreachable: pull requests, issues and notifications not read.' });
} else {
  for (const [what, read] of [['pull requests', pullRequests], ['issues and notifications', issues]]) {
    try {
      read();
    } catch (err) {
      parts.push({ title: 'GitHub', body: `Could not read GitHub (${(err.message ?? '').split('\n')[0]}): ${what} not read.` });
    }
  }
}

// 3. Each plugin on origin/main (fetched above), against what Claude Code has installed. Claude
// Code's plugin auto-update runs in the background when a session starts, so an older installed
// version may be replaced a few seconds after this hook.

const pluginsDir = path.join(process.env.CLAUDE_CONFIG_DIR ?? path.join(os.homedir(), '.claude'), 'plugins');
const json = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};
const marketplace = json(git(root, ['show', 'origin/main:.claude-plugin/marketplace.json']));
const installed = json(fs.existsSync(path.join(pluginsDir, 'installed_plugins.json')) ? fs.readFileSync(path.join(pluginsDir, 'installed_plugins.json'), 'utf8') : '')?.plugins ?? {};
const versions = (marketplace?.plugins ?? []).map((p) => {
  const onMain = json(git(root, ['show', `origin/main:${p.source.replace(/^\.\//, '')}/.claude-plugin/plugin.json`]))?.version ?? '?';
  const here = [...new Set((installed[`${p.name}@${marketplace.name}`] ?? []).map((i) => i.version))];
  return `${p.name}: ${onMain} on main; installed ${here.length ? here.join(', ') : 'nothing'}`;
});
parts.push({ title: 'Plugins', body: indent(versions) });

const INTRO = `Session start. Your first reply to the user (in Catalan, a few lines) begins with the summary
of CLAUDE.md, "Harness": where we left off (the branch, its task list and the issues In
Progress), the open pull requests and their checks, the unread notifications, one to three issues
to start next with why, and any plugin whose installed version is not the one on main. Then
answer their message.
`;
process.stdout.write(compose(INTRO, [...parts, gitPart(root)]));
