## What changes

<!-- For someone who does not read the code: what a user of the plugin, or of this repository, sees. -->

Closes #

## Plugins

<!-- Each plugin whose folder changes: `<plugin> <old> → <new>`, and its CHANGELOG section. Or "none". -->

## How it was checked

<!-- What was run and what it showed; what was not checked. -->

- [ ] `node scripts/check-docs.mjs` green
- [ ] `claude plugin test <plugin>` green for each plugin whose folder changed (or none changed)
- [ ] `harness-reviewer` run on the branch's diff (and what was left, and why)
- [ ] The plugin's `README.md`, and its section in `README.md` and `README.ca.md`, still true
