// What the Claude Code SessionStart hooks put into the agent's context (.claude/settings.json),
// shared by claude-session-start.mjs and claude-after-compact.mjs. A hook's output is capped at
// MAX characters, so `compose` cuts the end, with a note, when the parts do not fit.
// Ported from Batusaki/batusaki-website's scripts/session-context.mjs, without its task lists.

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

/** The branch and `git status`, which every session hook writes last. */
export function gitPart(root) {
  const branch = git(root, ['branch', '--show-current']);
  return { title: 'git', body: `Branch: ${branch || '(none: not a repository or HEAD detached)'}\n${git(root, ['status', '--short', '--branch'])}` };
}

const section = (title, body) => `===== ${title} =====\n${body}\n`;

/** Joins an intro and parts into at most `max` characters, cutting the end with a note. */
export function compose(intro, parts, max = MAX) {
  const out = [intro, ...parts.map((p) => section(p.title, p.body))].join('\n');
  if (out.length <= max) return out;
  const note = '\n… truncated at the hook\'s limit.';
  return out.slice(0, max - note.length) + note;
}
