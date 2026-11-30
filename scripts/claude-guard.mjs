// Claude Code PreToolUse hook (.claude/settings.json): refuses `git commit` and `git push` while
// on main, a push to main from any branch (a refspec whose destination is main, `--all`,
// `--mirror`, or a bare push whose upstream is main), and `gh pr merge` (CLAUDE.md, "Pull
// requests": the user merges on GitHub). Text in quotes, a heredoc or a here-string is data, not
// a command. GitHub's protection of main already refuses the push; this also stops the local
// commit, before there is anything to undo.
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
const unfenced = command
  .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?^[ \t]*\2[ \t]*$/gm, '<<$2$3')
  .replace(/@(['"])\r?\n[\s\S]*?\r?\n\1@/g, "''");

// So is a quoted string (`git commit -m "… gh pr merge …"`, `git grep "gh pr merge"`): each one
// becomes a placeholder, so its words, and any `;` or `&&` in it, are not read as commands. A
// placeholder that is an argument (a `-C` folder, a refspec) gets its text back with `word`.
const quoted = [];
const code = unfenced.replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, (s) => `\u0000${quoted.push(s.slice(1, -1)) - 1}\u0000`);
const word = (s) => s.replace(/\u0000(\d+)\u0000/g, (_, i) => quoted[i]);

// One segment per command of a chain (`a && b`, `a; b`, a pipe or a new line).
const segments = code.split(/&&|\|\||[;|\n]/);

// For git, the subcommand is the first word after git's own options (`-C <dir>`, `-c <key=value>`,
// `--no-pager`). A `-C` changes the repository the command acts on, so its branch is the one that
// counts.
const gitCalls = segments
  .map((segment) => segment.match(/\bgit((?:\s+-[Cc]\s+\S+|\s+--?[\w-]+(?:=\S+)?)*)\s+(commit|push)\b(.*)/))
  .filter(Boolean)
  .map(([, options, verb, args]) => {
    const dirs = [...options.matchAll(/-C\s+(\S+)/g)].map((m) => word(m[1]));
    const dir = dirs.reduce((d, next) => path.resolve(d, next), input.cwd ?? process.cwd());
    return { verb, args: args.trim().split(/\s+/).filter(Boolean).map(word), dir };
  });

/** Where a bare `git push` goes from dir: its push upstream, such as `origin/main` ('' if none). */
function pushUpstream(dir) {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{push}'], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

// A push targets main when a refspec's destination is main (`main`, `HEAD:main`,
// `+x:refs/heads/main`), when it pushes every branch (`--all`, `--mirror`), or when it names no
// refspec and the branch's push upstream is main.
function pushesMain(args, dir) {
  if (args.some((a) => a === '--all' || a === '--mirror')) return true;
  const [, ...refspecs] = args.filter((a) => !a.startsWith('-'));
  if (!refspecs.length) return /(^|\/)main$/.test(pushUpstream(dir));
  return refspecs.some((r) => /^(refs\/heads\/)?main$/.test(r.replace(/^\+/, '').split(':').pop()));
}

const reasons = new Set();
for (const { verb, args, dir } of gitCalls) {
  if (currentBranch(dir) === 'main') reasons.add(`git ${verb} while the current branch is main`);
  if (verb === 'push' && pushesMain(args, dir)) reasons.add('a push that targets main');
}
if (segments.some((s) => /(^|[\s&|;(])gh(\.exe)?\s+pr\s+merge\b/.test(s))) reasons.add('gh pr merge');

if (reasons.size) {
  console.error(`Blocked: ${[...reasons].join(' and ')}. Changes reach main only through a pull request from a branch, and the user merges it on GitHub (CLAUDE.md, "Pull requests").`);
  process.exit(2);
}
