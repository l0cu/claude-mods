// Claude Code PostToolUse hook (.claude/settings.json): after an edit of a Markdown file, checks
// the repository's Markdown as the `check` job would (scripts/check-docs.mjs).
// Reads the hook's JSON on stdin; exit code 2 sends the errors back to the agent.
// Ported from Batusaki/batusaki-website's scripts/claude-post-edit.mjs.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw);
const project = process.env.CLAUDE_PROJECT_DIR || input.cwd;
const file = input.tool_input?.file_path;
if (!file || !file.endsWith('.md')) process.exit(0);

// The checkout the file belongs to: the nearest folder up with a .git (a file in a worktree).
// A Claude Code worktree under .claude/worktrees/ is checked as itself, not as the project.
function checkoutOf(abs) {
  for (let dir = path.dirname(abs); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    if (fs.existsSync(path.join(dir, '.git'))) return dir;
  }
  return null;
}
const abs = path.resolve(project, file);
const checkout = checkoutOf(abs);
const fromProject = checkout && path.relative(project, checkout);
const root = checkout && !fromProject.startsWith('..') && !path.isAbsolute(fromProject) ? checkout : project;

// A Markdown file outside this repository (a memory file, the scratchpad) is not its concern.
const relFile = path.relative(root, abs);
if (relFile.startsWith('..') || path.isAbsolute(relFile) || !fs.existsSync(path.join(root, 'scripts', 'check-docs.mjs'))) process.exit(0);

const result = spawnSync(process.execPath, ['scripts/check-docs.mjs'], { cwd: root, encoding: 'utf8' });
if (result.status !== 0) {
  console.error(`${relFile.split(path.sep).join('/')} was edited and the docs check fails (finish the change if it is mid-way):\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
