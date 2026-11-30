// Claude Code PreToolUse hook (.claude/settings.json): refuses `git commit` and `git push` while
// on main, a push whose refspec targets main from any branch, and `gh pr merge` (CLAUDE.md, "Pull
// requests": the user merges on GitHub). GitHub's protection of main already refuses the push;
// this also stops the local commit, before there is anything to undo.
// Reads the hook's JSON on stdin; exit code 2 blocks the command and shows stderr to the agent.
// Ported from Batusaki/batusaki-website's scripts/claude-guard-main.mjs, with the merge added.

import { execFileSync } from 'node:child_process';
import path from 'node:path';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;
const input = JSON.parse(raw);
const command = input.tool_input?.command ?? '';

/** The branch checked out in dir ('' when it is not a repository or HEAD is detached). */
function currentBranch(dir) {
  try {
    return execFileSync('git', ['branch', '--show-current'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

// The text of a heredoc (<<EOF … EOF) or a PowerShell here-string (@' … '@) is data, not
// commands: a commit message or a PR body that mentions "git push … main" is not a push.
// What follows the heredoc's opening on its own line (`<<'EOF' && …`) is kept.
const code = command
  .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?^[ \t]*\2[ \t]*$/gm, '<<$2$3')
  .replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, "''");

const unquote = (s) => s.replace(/^(["'])(.*)\1$/, '$2');

// One segment per command of a chain (`a && b`, `a; b`, a pipe or a new line).
const segments = code.split(/&&|\|\||[;|\n]/);

// For git, the subcommand is the first word after git's own options (`-C <dir>`, `-c <key=value>`,
// `--no-pager`). A `-C` changes the repository the command acts on, so its branch is the one that
// counts.
const gitCalls = segments
  .map((segment) => segment.match(/\bgit((?:\s+-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|\s+--?[\w-]+(?:=\S+)?)*)\s+(commit|push)\b(.*)/))
  .filter(Boolean)
  .map(([, options, verb, args]) => {
    const dirs = [...options.matchAll(/-C\s+("[^"]*"|'[^']*'|\S+)/g)].map((m) => unquote(m[1]));
    const dir = dirs.reduce((d, next) => path.resolve(d, next), input.cwd ?? process.cwd());
    return { verb, args, dir };
  });

const reasons = new Set();
for (const { verb, args, dir } of gitCalls) {
  if (currentBranch(dir) === 'main') reasons.add(`git ${verb} while the current branch is main`);
  if (verb === 'push' && /(^|\s|:)main(\s|$)/.test(args)) reasons.add('a push that targets main');
}
if (segments.some((s) => /\bgh(\.exe)?\s+pr\s+merge\b/.test(s))) reasons.add('gh pr merge');

if (reasons.size) {
  console.error(`Blocked: ${[...reasons].join(' and ')}. Changes reach main only through a pull request from a branch, and the user merges it on GitHub (CLAUDE.md, "Pull requests").`);
  process.exit(2);
}
