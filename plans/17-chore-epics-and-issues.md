# #17 · chore(harness): epics, issues, a board and plans

**Branch** `17-chore-epics-and-issues` · **Epic** #15

Ported from batusaki-website and trito: their issue lifecycle, which the port in #13 left out.
Decided with the user: a board (`claude-mods`, Status Todo / In Progress / Done), issues in
English, no milestones nor priorities, a task list per issue in `plans/`. Commit subjects keep
this repository's `<plugin or area>: <summary>`, with `Refs #<issue>` in the body. The labels
(`epic`, `type: …`) and the board were made on GitHub before this branch.

**Progress** 8 / 8

| | Task | Files | Commit |
|:-:|---|---|---|
| ✅ | **T1** · `plans/`: its README with the format and the index, this plan, and `check-docs` failing on a plan the index does not link | [`plans/README.md`](README.md) `check-docs.mjs` | `fa219e8` |
| ✅ | **T2** · Issue templates (epic, issue, bug), in English; `Closes #` in the pull request template | [`epic.md`](../.github/ISSUE_TEMPLATE/epic.md) [`issue.md`](../.github/ISSUE_TEMPLATE/issue.md) [`bug.md`](../.github/ISSUE_TEMPLATE/bug.md) [`pull_request_template.md`](../.github/pull_request_template.md) | `140eb0f` |
| ✅ | **T3** · The `new-issue` skill: draft, approval, create under its epic, board In Progress, branch; the `gh` commands | [`new-issue/SKILL.md`](../.claude/skills/new-issue/SKILL.md) | `5304e58` |
| ✅ | **T4** · `post-merge`: the issue's state and Status, its epic's open sub-issues and, when none is left, the unticked boxes of its body; the skill closes the epic when its criteria hold | `post-merge.mjs` [`post-merge/SKILL.md`](../.claude/skills/post-merge/SKILL.md) | `6adfc81` |
| ✅ | **T5** · Session start: issues In Progress, the repository's notifications, one to three issues to start; after a compaction, the branch's plan | `claude-session-start.mjs` `claude-after-compact.mjs` `session-context.mjs` | `8529f81` |
| ✅ | **T6** · `harness-reviewer`: the issue, the plan, `Refs` and `Closes`; the three plugins listed | [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `81b2947` |
| ✅ | **T7** · The rules: *Order of work* and *Issues and epics* in `CLAUDE.md`, the maintainers' steps in both READMEs | [`CLAUDE.md`](../CLAUDE.md) [`README.md`](../README.md) [`README.ca.md`](../README.ca.md) [`new-issue/SKILL.md`](../.claude/skills/new-issue/SKILL.md) | `046eea9` |
| ✅ | **T8** · `.vscode/` ignored, and a local `.vscode/settings.json` that opens Markdown in the preview, as trito's, so a plan opens formatted (added with the user during T4) | `.gitignore` | `4cfd307` |

✅ done · 🔄 in progress · ⬜ to do
