# #23 · chore(harness): les issues i les èpiques, en català

**Branch** `23-chore-issues-in-catalan` · **Epic** #15

Issues and epics are written in Catalan from now on: their title keeps the `<type>(<scope>)`
prefix, and the labels stay as they are. Pull requests, commits, code and the English docs stay
in English; existing issues are left as they are. Decided with the user: a dependency is
written `Bloquejada per #<n>`, and the session's summary still reads the old `Blocked by #<n>`.

**Progress** 5 / 5

| | Task | Files | Commit |
|:-:|---|---|---|
| ✅ | **T1** · The language line says issues and epics are in Catalan; *Issues and epics* says "In Catalan", that the title's `<type>(<scope>)` and the labels stay, and that a dependency is written `Bloquejada per #<n>` | [`CLAUDE.md`](../CLAUDE.md) | `ddc6766` |
| ✅ | **T2** · `new-issue` drafts in Catalan, and the sentence on the drafts alone being in English goes | [`new-issue/SKILL.md`](../.claude/skills/new-issue/SKILL.md) | `955c149` |
| ✅ | **T3** · The three templates in Catalan: `name`, `about`, `title`, headings and comments; labels unchanged | [`issue.md`](../.github/ISSUE_TEMPLATE/issue.md), [`epic.md`](../.github/ISSUE_TEMPLATE/epic.md), [`bug.md`](../.github/ISSUE_TEMPLATE/bug.md) | `56253fe` |
| ✅ | **T4** · Blockers read from `Bloquejada per #<n>` and `Blocked by #<n>`; the header says so | `claude-session-start.mjs` | `7534561` |
| ✅ | **T5** · The reviewer flags an issue or an epic not in Catalan | [`harness-reviewer.md`](../.claude/agents/harness-reviewer.md) | `e5c24d8` |

✅ done · 🔄 in progress · ⬜ to do
