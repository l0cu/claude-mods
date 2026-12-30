# claude-mods

A Claude Code plugin marketplace (`.claude-plugin/marketplace.json`) with three plugins, each in
its own folder: `usage/`, `e2e-progress/` and `pr-status/`. What they do, and how a version is
released, is in [README.md](README.md).

Talk to the user in Catalan, and write issues, epics and their plans in Catalan. Code, commits,
pull requests and the English docs stay in English; [README.ca.md](README.ca.md) is the Catalan
translation of README.md and says the same.

## Order of work

1. **An issue** under its epic ([*Issues and epics*](#issues-and-epics)), its draft approved
   before it is created. A one-line fix still gets one: it is what the pull request closes.
2. **A branch** `<issue>-<type>-<slug>` from an up-to-date `main`, before touching any file.
3. **A plan before code**: the files and what changes in each, as a list of tasks in
   `plans/<issue>-<type>-<slug>.md` ([plans/README.md](plans/README.md)), opened in VS Code
   (`code <file>`) so the user can follow it. Wait for the user's explicit approval.
4. **Every task, one after another.** Once the plan is approved, implement, verify and commit
   each task (one commit per task, without asking; the task ticked in the plan with its
   commit), without stopping between them. A commit's subject is `<plugin or area>: <summary>`
   (`pr-status: …`, `Harness: …`), and its last lines are `Refs #<issue>` and then the
   `Co-Authored-By` trailer.
   - **Stop and say so** when something found on the way would change the approach or a task.
     Never adjust a task quietly. A task the user adds or changes goes into the plan before it
     is done, and into the issue's body (what changes and its acceptance criteria) when it
     changes what the pull request delivers.
   - **The issue's body says what the pull request delivers**, as a user of the plugin sees
     it (what it shows and does, not its functions or files), the new version included. An
     issue on the harness, CI or docs speaks for whoever works in this repository, and gives a
     version only when a plugin's folder changes. Behaviour found on the way that the body does
     not describe goes into the plan's paragraph in the commit that makes it, and into the
     issue's body before the pull request. Documentation, the CHANGELOG and install-prompt
     steps (even one that checks a new tool) stay in the plan alone, unless they are what the
     issue is for.
   - **Stop and ask** at any doubt the plan does not settle. Never guess what the user wants.
5. **A summary, then the pull request**, which says `Closes #<issue>`. Show the commits, what
   changed, what was found and what was not verified, and ask for an explicit ok. Only then push
   and open the pull request; with the ok, chain the steps of *Pull requests* without asking
   again.

## Issues and epics

- Every development is an **epic** (label `epic`): a deliverable that can be closed, never a
  theme. Its work is split into **sub-issues**, one per pull request, titled
  `<type>(<scope>): <description>` with one `type: …` label (`feat`, `fix`, `refactor`,
  `perf`, `docs`, `chore`, `ci`, `test`, `research`); the scope is a plugin's name, or
  `harness`, `ci` or `docs`. A `type: fix` may stand alone.
- In Catalan, from `.github/ISSUE_TEMPLATE/`, and so is every new comment on one, an older
  issue's too. An issue's title keeps its `<type>(<scope>)` prefix, an epic's its
  `<plugin or area>:` as in a commit's subject (`pr-status:`, `Harness:`); the labels and the
  branch's `<slug>` stay in English. An issue made before #23 keeps its English title and body,
  and what is added to its body is in English too.
  No milestones, no priorities. Assigned to `l0cu` and on the **claude-mods** board (Status
  Todo / In Progress / Done). A dependency is written `Bloquejada per #<n>` in the body.
- The [`new-issue`](.claude/skills/new-issue/SKILL.md) skill drafts it, waits for the user's
  approval, creates it, sets it In Progress and makes its branch.
- An epic is closed when all its sub-issues are closed and its acceptance criteria hold
  ([`post-merge`](.claude/skills/post-merge/SKILL.md) checks it).

## Code

- **An invisible non-ASCII character in source code, tests and JSON is written as a `\u`
  escape** (a zero-width character, a variation selector, a special space), never as the
  character itself: it cannot be read or reviewed, and the Edit tool once turned such escapes
  into raw characters. Prose Markdown is not covered.

## Pull requests

- `main` is protected: every change reaches it through a pull request whose `check` job
  passes.
- A change in a plugin's folder raises `version` in `<plugin>/.claude-plugin/plugin.json` and
  adds a `## <plugin> <version>` section to `CHANGELOG.md`; CI fails the pull request otherwise.
  The issue's type sets the number: the middle one for a `type: feat`, the last one for any
  other (a fix that needs a new command or trigger to work stays a fix). A new plugin is listed
  in `marketplace.json` and needs only its CHANGELOG section.
- **A plugin's section in `README.md` and `README.ca.md` is a summary**: it says nothing false,
  and names every command the plugin runs and every place it shows. When, how often and the
  edge cases go in the plugin's own `README.md`.
- This repository commits as GitHub's noreply address (`user.email` in `.git/config`); never
  change it, nor the global git configuration. A commit Claude writes ends with its
  `Co-Authored-By` trailer.
- **Before opening one**, whatever it touches: `node scripts/check-docs.mjs` green,
  `claude plugin test <plugin>` green for each plugin whose folder changed, and the branch's
  diff through the [`harness-reviewer`](.claude/agents/harness-reviewer.md) subagent. Fix its
  groups 1 and 2 in the branch; take groups 3 and 4 to the user.
- **Before the first push**: `git fetch origin main` and `git log --oneline HEAD..origin/main`.
  If main moved, rebase onto it (`--force-with-lease` if the branch was pushed); on a conflict,
  abort and let the user decide. Never merge `main` into a branch. If the rebase changes the
  plugin's next version, correct `plugin.json`, the CHANGELOG and the issue's **Versió** line.
- Open it with `gh pr create`, following
  [`.github/pull_request_template.md`](.github/pull_request_template.md).
- **Watch each pull request once it is open**, without being asked:
  `node scripts/pr-watch.mjs <n>`, started right after `gh pr create` and followed as an event
  stream (Claude Code: the `Monitor` tool, started again with the same command each time it
  expires; it keeps its state in `.git` and repeats no event). One line per event:
  - `CHECKS PASS` / `CHECKS FAIL` (with links), once per pushed commit: tell the user; fix a
    failure on the branch.
  - `NO CHECKS` after 15 min: say so.
  - `PR #<n> MERGED`: run the [`post-merge`](.claude/skills/post-merge/SKILL.md) skill straight
    away. `PR #<n> CLOSED`: say so. Either way it stops.
  - `ERROR` (5 `gh` errors in a row) or `TIMEOUT` (12 h): say so; start it again after an
    `ERROR` once its cause is fixed, never after `MERGED`, `CLOSED` or `TIMEOUT`.
- The user merges on GitHub. Never merge a pull request yourself.

## CI

- `.github/workflows/plugin.yml` checks the Markdown, then validates and tests every plugin.
  **Never weaken a check to make it pass**: a step turned off or a rule relaxed is the user's
  decision.
- **Every action is pinned to a full commit SHA**, its version in a comment
  (`uses: actions/checkout@<sha> # v5.1.0`): a tag can be moved to other code. To update one,
  read the release notes, get the tag's commit both with `gh api repos/<owner>/<action>/commits/<tag> -q .sha`
  and with `git ls-remote --tags https://github.com/<owner>/<action> "refs/tags/<tag>^{}"`
  (they must agree), and change every `uses:` of that action in one commit.

## Harness

Claude Code hooks in `.claude/settings.json`, each script in `scripts/` with what it does in
its header:

- `claude-guard.mjs` refuses `git commit` and `git push` on `main`, a push to `main` (a
  refspec to it, `--all`, `--mirror`, or a bare push whose upstream is `main`), and
  `gh pr merge`. Text in quotes, a heredoc or a here-string is not read as a command.
- `claude-post-edit.mjs` runs `check-docs.mjs` after each edit of a Markdown file.
- `claude-session-start.mjs` (startup and `/clear`) writes where the last session left off.
  **Your first reply** in a new session begins with a few lines in Catalan from it: the branch,
  its task list and uncommitted changes, the issues In Progress, the open pull requests and
  their checks, the unread notifications, one to three issues to start next with why, and any
  plugin whose installed version is not the one on main. Then answer the user's message.
- `claude-after-compact.mjs` writes this file, the branch's task list and git's state back
  after a compaction.

## Sessions

- **At a natural break**, say it is a good moment to open a new session: right after a
  `post-merge`, after a plan is approved and before its first task, before unrelated work, or
  when the context is large. Not mid-task with uncommitted changes. Before saying so, make sure
  the next session needs nothing from this one (the plan in `plans/` committed and up to date,
  what the repository does not hold in memory), and give the sentence to start it with.
- **When the user corrects how you work**, propose the rule for this file and show the diff
  before applying it.
