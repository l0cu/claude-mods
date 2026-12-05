# plans/ — the task list of each issue

Every issue gets an approved, ordered task list before any code:
`<issue>-<type>-<slug>.md`, named like its branch ([CLAUDE.md](../CLAUDE.md#order-of-work)). It is
written in Catalan, like its issue; a plan made before #23 stays in English.

```markdown
# #<issue> · <títol de la issue>

**Branca** `<issue>-<type>-<slug>` · **Èpica** #<èpica>

**Progrés** <fetes> / <total>

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · <tasca> | `<fitxer>` | `<hash>` |
| 🔄 | **T2** · <tasca> | [`<doc>.md`](<camí relatiu>) | |
| ⬜ | **T3** · <tasca> | `<fitxer>` | |

✅ feta · 🔄 en curs · ⬜ per fer
```

- A table, not a `- [ ]` checklist: it reads well in the editor's preview and on GitHub alike.
- **Files**: a Markdown document of the repository is a relative link, its name in backticks as
  the text; every other file stays a name in backticks. File names only (no paths) unless two
  would be ambiguous.
- Written and approved before the first code commit, committed with it, and given its line in
  the [index](#index) below (`node scripts/check-docs.mjs` fails on a plan the index does not
  link).
- Each task is marked done, with its commit hash, in the commit that completes it (or right
  after), and **Progrés** is updated. A commit cannot hold its own hash: the task's row says
  "aquest" until the next commit fills it in.
- A rebase rewrites the hashes: refresh them in the same session
  (`git log --format='%h %s' origin/main..HEAD` lists the new ones by subject).
- Kept after the merge as the record of how the issue was done.

## Index

One line per plan, by issue number:

- [#17](17-chore-epics-and-issues.md) · chore(harness): epics, issues, a board and plans
- [#21](21-docs-install-prompts-from-github.md) · docs(docs): every plugin's install prompt reinstalls it from GitHub
- [#23](23-chore-issues-in-catalan.md) · chore(harness): les issues, les èpiques i els plans, en català
- [#25](25-feat-pr-status-title.md) · feat(pr-status): el badge mostra el títol de la pull request
