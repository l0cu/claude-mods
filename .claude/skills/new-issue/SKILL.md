---
name: new-issue
description: Use when work on claude-mods needs a GitHub issue before it starts - "crea una issue", "obre una issue", "new issue", a new development or change with no issue yet, or a bug found while doing something else. Drafts the epic and issue for approval, then creates the issue under its epic, puts both on the claude-mods board In Progress, and creates its branch.
---

# Create and start an issue

The rules are in [CLAUDE.md](../../../CLAUDE.md#issues-and-epics) (*Issues and epics*, and the
branch of *Order of work*). This is the order.

## 1. Draft, and wait

- Find the epic: `gh issue list -R l0cu/claude-mods --label epic --state open`. Every
  development has one; if none fits, draft a new epic too (`.github/ISSUE_TEMPLATE/epic.md`,
  title `<plugin or area>: <concrete result>`). A closed epic can be reopened instead: ask.
- Draft the issue from `.github/ISSUE_TEMPLATE/issue.md` (or `bug.md`): title
  `<type>(<scope>): <description>`, one `type: …` label, the scope a plugin's name, or
  `harness`, `ci` or `docs`. Its body speaks as the plugin's user sees it, or, on the harness,
  CI or docs, for whoever works in this repository
  ([CLAUDE.md](../../../CLAUDE.md#order-of-work)).
- Fill in its **Versió** line: the plugin's version in `<plugin>/.claude-plugin/plugin.json`
  on `main`, raised as the type says (the middle number for a `type: feat`, the last for any
  other), or `cap` when no plugin's folder changes.
- Every draft, an epic's too, is in Catalan, like the lines around it. Only an issue's
  `<type>(<scope>)` prefix, an epic's `<plugin or area>:` (as in a commit's subject:
  `pr-status:`, `Harness:`) and the labels stay as they are.
- Show each draft rendered as Markdown in the message (the title as a heading, then a line with
  its labels, epic and assignee, then the body), never inside a code block, and **wait for the
  user's approval**. Nothing is created before it.

## 2. Create

Bodies go in files in the scratchpad, never in a quoted argument.

```sh
R=l0cu/claude-mods
P=$(gh project list --owner l0cu --format json --jq '.projects[] | select(.title=="claude-mods") | .number')
# an epic, when a new one was approved
E=$(gh issue create -R $R --title "<title>" --body-file epic.md --label epic --assignee l0cu)
# the issue: --parent makes it a sub-issue of the epic (its number)
U=$(gh issue create -R $R --title "<title>" --body-file issue.md --label "type: feat" --assignee l0cu --parent <epic>)
# the board: add each, and set Status (Todo, In Progress, Done)
gh project item-add $P --owner l0cu --url "$U"
gh project item-edit $P --owner l0cu --url "$U" --field Status --value "In Progress"
# link an existing issue as a sub-issue (takes the child's id, not its number)
gh api -X POST repos/$R/issues/<epic>/sub_issues -F sub_issue_id=$(gh api repos/$R/issues/<child> --jq .id)
```

- `gh issue create` prints the URL; the number is its end. Each `--label` takes one quoted
  value.
- Status → `In Progress` for the issue, and for its epic if it was `Todo` or reopened
  (`gh issue reopen <n>` first). `item-add` may answer "already exists": harmless.
- Check: `gh project item-list $P --owner l0cu --limit 300 --format json`; without `--limit` a
  new issue may be past the first page and look missing.

## 3. Branch

```sh
git status --short                      # nothing to carry over
git fetch origin main
git switch --no-track -c <n>-<type>-<slug> origin/main
```

The `<slug>` is a few English words, even though the title is in Catalan. `--no-track`
matters: a branch made from `origin/main` would otherwise track `main`, and a bare `git push`
would aim at it.

## 4. Plan

The task list goes to `plans/<n>-<type>-<slug>.md` ([plans/README.md](../../../plans/README.md)),
in Catalan, with its line in that README's index, and is approved before any code.
