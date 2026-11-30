// Claude Code SessionStart hook, matchers "startup" and "clear" (.claude/settings.json): writes
// where the last session left off, the open pull requests and their checks, and each plugin's
// version on main against what this machine's Claude Code has installed. Stdout becomes the
// agent's context; its first reply turns it into a short summary for the user (CLAUDE.md, "At
// the start of a session"). Reads GitHub through the user's own `gh`; without it, or offline, it
// says so. Always exits 0.
// Ported from Batusaki/batusaki-website's scripts/claude-session-start.mjs, without its issues,
// board and notifications: this repository has none of them.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { compose, git, gitPart, projectRoot, readInput } from './session-context.mjs';

const LIMIT = { commits: 5, prs: 10 };

const root = projectRoot(await readInput());
const lines = (text) => text.split('\n').filter(Boolean);
const indent = (list) => list.map((l) => `  ${l}`).join('\n') || '  (none)';

// 1. Where we left off: git alone, so it works without GitHub.

git(root, ['fetch', 'origin', 'main', '--quiet']);
const branch = git(root, ['branch', '--show-current']);
const local = [
  `Current branch: ${branch || '(none)'}`,
  `Uncommitted changes: ${lines(git(root, ['status', '--short'])).length}`,
  `Last commits on main:\n${indent(lines(git(root, ['log', 'origin/main', '--first-parent', `-${LIMIT.commits}`, '--format=%h %cr · %s'])))}`,
];
const behind = branch === 'main' ? lines(git(root, ['log', '--oneline', 'HEAD..origin/main'])).length : 0;
if (behind) local.push(`Local main is ${behind} commit(s) behind origin/main.`);
const unmerged = lines(git(root, ['branch', '--no-merged', 'origin/main', '--format=%(refname:short)'])).filter((b) => b !== branch);
if (unmerged.length) local.push(`Other local branches not merged into main:\n${indent(unmerged)}`);
const parts = [{ title: 'Where we left off', body: local.join('\n') }];

// 2. The open pull requests, through the user's own gh.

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
if (!GH) {
  parts.push({ title: 'Open pull requests', body: '`gh` is missing, signed out (`gh auth login`) or GitHub is unreachable: not read.' });
} else {
  try {
    const prs = JSON.parse(execFileSync(GH, ['pr', 'list', '--state', 'open', '--limit', String(LIMIT.prs), '--json', 'number,title,isDraft,headRefName,author,statusCheckRollup'], { cwd: root, encoding: 'utf8', timeout: 20000, stdio: ['ignore', 'pipe', 'ignore'] }));
    const list = prs.map((p) => `#${p.number}${p.isDraft ? ' (draft)' : ''} ${p.title} · ${p.headRefName} · by ${p.author?.login ?? '?'} · checks ${checksOf(p.statusCheckRollup)}`);
    parts.push({ title: 'Open pull requests', body: indent(list) });
  } catch (err) {
    parts.push({ title: 'Open pull requests', body: `Could not read GitHub (${(err.message ?? '').split('\n')[0]}): not read.` });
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
of CLAUDE.md, "At the start of a session": where we left off, the open pull requests and their
checks, and any plugin whose installed version is not the one on main. Then answer their message.
`;
process.stdout.write(compose(INTRO, [...parts, gitPart(root)]));
