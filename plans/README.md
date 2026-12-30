# plans/ — the task list of each issue

Every issue gets an approved, ordered task list before any code:
`<issue>-<type>-<slug>.md`, named like its branch ([CLAUDE.md](../CLAUDE.md#order-of-work)). It is
written in Catalan, like its issue; a plan made before #23 stays in English.

```markdown
# #<issue> · <títol de la issue>

**Branca** `<issue>-<type>-<slug>` · **Èpica** #<èpica>

<Què canvia. Què es va decidir amb l'usuari. Les tasques afegides o canviades després de
l'aprovació, i per què. El comportament trobat pel camí.>

**Progrés** <fetes> / <total>

| | Tasca | Fitxers | Commit |
|:-:|---|---|---|
| ✅ | **T1** · <tasca> | `<fitxer>` | `<hash>` |
| 🔄 | **T2** · <tasca> | [`<doc>.md`](<camí relatiu>) | |
| ⬜ | **T3** · <tasca> | `<fitxer>` | |

✅ feta · 🔄 en curs · ⬜ per fer
```

- **The paragraph** between **Branca** and **Progrés** says what changes, what was decided with
  the user, which tasks were added or changed after the approval and why, and the behaviour
  found on the way. It is updated in the same commit as such a task or behaviour, so the plan
  alone explains the issue's outcome. A task added or changed is always here, and in the
  issue's body only when it changes what the pull request delivers; behaviour found on the way
  goes into the issue's body too ([CLAUDE.md](../CLAUDE.md#order-of-work)).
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
- [#27](27-chore-plan-decisions-and-escapes.md) · chore(harness): el paràgraf de decisions als plans i els escapaments `\u` al codi
- [#29](29-fix-pr-status-merged-linger.md) · fix(pr-status): el badge en estat merged o closed es queda uns segons quan la branca canvia
- [#32](32-feat-pr-status-my-open-prs.md) · feat(pr-status): les meves altres pull requests obertes, al costat de la de la branca
- [#33](33-feat-pr-status-gitlab-glab.md) · feat(pr-status): les merge requests de GitLab amb glab, com les de GitHub
- [#36](36-chore-issue-body-delivers.md) · chore(harness): el cos de la issue diu el que lliura la pull request
- [#37](37-fix-pr-status-merged-on-switch.md) · fix(pr-status): la pull request fusionada es queda dos segons encara que el plugin no sabés que s'havia fusionat
- [#40](40-chore-rule-gaps.md) · chore(harness): les regles d'issues, plans i versions, sense els forats que van trobar les revisions
- [#41](41-fix-pr-status-desktop-band.md) · fix(pr-status): a Claude Code Desktop, la pull request es veu a la banda de sobre del quadre de text
- [#42](42-feat-pr-status-mobile-band.md) · feat(pr-status): la pull request també es veu a l'app del mòbil
- [#45](45-fix-pr-status-desktop-align.md) · fix(pr-status): a Claude Code Desktop, el número de la pull request queda més avall que el títol
- [#48](48-fix-pr-status-docs-no-mobile.md) · fix(pr-status): la documentació diu que les pull requests surten a l'app mòbil, i no hi surten
