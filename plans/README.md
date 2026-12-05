# plans/ — the task list of each issue

Every issue gets an approved, ordered task list before any code:
`<issue>-<type>-<slug>.md`, named like its branch ([CLAUDE.md](../CLAUDE.md#order-of-work)).

```markdown
# #<issue> · <issue title>

**Branch** `<issue>-<type>-<slug>` · **Epic** #<epic>

**Progress** <done> / <total>

| | Task | Files | Commit |
|:-:|---|---|---|
| ✅ | **T1** · <task> | `<file>` | `<hash>` |
| 🔄 | **T2** · <task> | [`<doc>.md`](<relative path>) | |
| ⬜ | **T3** · <task> | `<file>` | |

✅ done · 🔄 in progress · ⬜ to do
```

- A table, not a `- [ ]` checklist: it reads well in the editor's preview and on GitHub alike.
- **Files**: a Markdown document of the repository is a relative link, its name in backticks as
  the text; every other file stays a name in backticks. File names only (no paths) unless two
  would be ambiguous.
- Written and approved before the first code commit, committed with it, and given its line in
  the [index](#index) below (`node scripts/check-docs.mjs` fails on a plan the index does not
  link).
- Each task is marked done, with its commit hash, in the commit that completes it (or right
  after), and **Progress** is updated. A commit cannot hold its own hash: the task's row says
  "this one" until the next commit fills it in.
- A rebase rewrites the hashes: refresh them in the same session
  (`git log --format='%h %s' origin/main..HEAD` lists the new ones by subject).
- Kept after the merge as the record of how the issue was done.

## Index

One line per plan, by issue number:

- [#17](17-chore-epics-and-issues.md) · chore(harness): epics, issues, a board and plans
- [#21](21-docs-install-prompts-from-github.md) · docs(docs): every plugin's install prompt reinstalls it from GitHub
- [#23](23-chore-issues-in-catalan.md) · chore(harness): les issues i les èpiques, en català
