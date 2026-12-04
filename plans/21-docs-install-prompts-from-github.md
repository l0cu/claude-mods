# #21 · docs(docs): every plugin's install prompt reinstalls it from GitHub

**Branch** `21-docs-install-prompts-from-github` · **Epic** #20

The three install prompts follow one sequence, built on usage's: list every
`<plugin>@<marketplace>` and its marketplace's source; ask before removing a `claude-mods`
marketplace that does not point to GitHub; uninstall the entries that do not; install the plugin
if missing, update it if older; check the version and `enabled`; then the plugin's own checks
(e2e-progress: its environment variables after `/reload-plugins`; pr-status: `gh`). Usage's
prompt updates an older version instead of stopping. Its separate update prompt stays. Decided
with the user: T1 goes in this branch, after the text around the issue's drafts came out in
English.

**Progress** 3 / 3

| | Task | Files | Commit |
|:-:|---|---|---|
| ✅ | **T1** · `new-issue`: only the drafts are in English; the lines around them are in Catalan | [`new-issue/SKILL.md`](../.claude/skills/new-issue/SKILL.md) | `6687fe9` |
| ✅ | **T2** · The three install prompts in one sequence; e2e-progress's and pr-status's headings become *Install … from GitHub by asking Claude*, their introductions say they reinstall a plugin from elsewhere, and the links to them (the index at the top, *Quick start*) follow | [`README.md`](../README.md) | `f6624ab` |
| ✅ | **T3** · The same in Catalan | [`README.ca.md`](../README.ca.md) | `c02f7c9` |

✅ done · 🔄 in progress · ⬜ to do
