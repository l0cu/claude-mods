// What the Claude Code SessionStart hooks put into the agent's context (.claude/settings.json),
// shared by claude-session-start.mjs and claude-after-compact.mjs. A hook's output is capped at
// MAX characters, so `compose` shortens the parts that may give room, then cuts the end, each
// with a note, when the parts do not fit.
// Ported from Batusaki/batusaki-website's scripts/session-context.mjs.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const MAX = 10000;

/** The hook's JSON on stdin, or {} when there is none. */
export async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export const projectRoot = (input) => process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();

/** git's output in root ('' when it is not a repository or git fails). */
export function git(root, args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 }).trim();
  } catch {
    return '';
  }
}

/** A repository file, or a note that it is missing (the hook may run outside this project). */
export function read(root, file) {
  try {
    return fs.readFileSync(path.join(root, file), 'utf8').trim();
  } catch {
    return `(${file} not found in ${root})`;
  }
}

/** The branch's task list: plans/<issue>-<type>-<slug>.md, named like the branch; undefined if none. */
export function planFile(root, branch) {
  const issue = branch.match(/^(\d+)-/)?.[1];
  const dir = path.join(root, 'plans');
  if (!issue || !fs.existsSync(dir)) return undefined;
  const name = fs.readdirSync(dir).find((n) => n.startsWith(`${issue}-`) && n.endsWith('.md'));
  return name && `plans/${name}`;
}

/** The branch's task list as a part that gives room first when the output is too long. */
export function planPart(root) {
  const branch = git(root, ['branch', '--show-current']);
  const plan = planFile(root, branch);
  return plan
    ? { title: `Task list: ${plan}`, body: read(root, plan), cut: 1, file: plan }
    : { title: 'Task list', body: `No task list for branch ${branch || '(none)'} in plans/.` };
}

/** The branch and `git status`, which every session hook writes last. */
export function gitPart(root) {
  const branch = git(root, ['branch', '--show-current']);
  return { title: 'git', body: `Branch: ${branch || '(none: not a repository or HEAD detached)'}\n${git(root, ['status', '--short', '--branch'])}` };
}

const section = (title, body) => `===== ${title} =====\n${body}\n`;

/**
 * Joins an intro and parts into at most `max` characters. Parts with `cut` give room in that
 * order (1 first); each keeps its start and a note naming its `file`. A part without `cut` is
 * never shortened and, as a last resort, the end of the whole output is cut.
 */
export function compose(intro, parts, max = MAX) {
  const bodies = parts.map((p) => p.body);
  const render = () => [intro, ...parts.map((p, i) => section(p.title, bodies[i]))].join('\n');
  const order = parts.map((p, i) => [p.cut, i]).filter(([c]) => c).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  for (const i of order) {
    const over = render().length - max;
    if (over <= 0) break;
    const note = `\n… cut to fit the hook's limit: read ${parts[i].file} for the rest.`;
    const keep = Math.max(0, bodies[i].length - over - note.length);
    bodies[i] = `${bodies[i].slice(0, keep).trimEnd()}${note}`;
  }
  let out = render();
  if (out.length > max) {
    const note = '\n… truncated at the hook\'s limit.';
    out = out.slice(0, max - note.length) + note;
  }
  return out;
}
