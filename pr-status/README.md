# PR Status

The pull request (GitHub) or merge request (GitLab) of the session's branch,
as GitHub's icon for its state and a link to it, and after it your other open
and draft pull requests in the same repository on GitHub:

| Icon | State |
| --- | --- |
| `git-pull-request`, green | open |
| `git-pull-request-draft`, grey | draft |
| `git-merge`, purple | merged |
| `git-pull-request-closed`, red | closed |

The number beside the icon (`#97` on GitHub, `!12` on GitLab) and the pull
request's title after it open it. A GitLab merge request shows its number
alone: its title is not read without `glab`.

Your other pull requests are those `gh pr list --author @me --state open`
lists for the session's folder, without the branch's own. Each has its icon
and its own link; with no pull request on the branch, they show alone. At most
five are drawn, then `+N` for the rest.

## Where it shows

- **Terminal and Claude Code Desktop:** at the right of the prompt's footer,
  after the session's modes. The terminal draws no icon: there the number
  takes the state's colour. The branch's title is cut to 40 columns (a wide
  letter or an emoji takes two), an ellipsis last, so the modes keep their
  place; your other pull requests follow as their icon and number alone
  (`#97 <title>  #98  #99`).
- **VS Code:** the band above the prompt, a row for each pull request, the
  branch's first, each with its title cut at the row's end. VS Code gives
  plugins no place in the prompt's footer.

## How it finds it

- **When one is made:** after a Bash or PowerShell command that runs
  `gh pr create`, `glab mr create` or `git push`, the plugin takes the last
  pull or merge request link in its output. GitLab prints the merge request's
  link on a `git push -o merge_request.create`, or when the branch has one.
- **The branch's own:** at session start, and when the branch changes after a
  `git`, `gh`, `glab` or folder change command, it asks
  `gh pr view --json number,url,state,isDraft,title`.
- **Its state and title:** an open or draft pull request on GitHub is asked
  again every two minutes, and at once after a `gh pr` command
  (`gh pr ready`, `gh pr merge`), until it is merged or closed.
- **Leaving its branch:** a merged or closed pull request stays two seconds
  after the branch changes, so the state it ended in is seen; then the new
  branch's badge, or none, takes its place. A badge made in those two seconds
  shows at once.
- **Your other pull requests:** listed with
  `gh pr list --author @me --state open --json number,url,state,isDraft,title,headRefName`
  at session start, when the branch changes, every two minutes and after a
  `gh pr` command, so one merged or closed on GitHub's website leaves the list
  within two minutes. When `gh` cannot answer (offline, signed out, a
  repository not on GitHub), the list stays as it was; outside a git
  repository it is empty.

GitLab's merge requests are found only in a command's output, and keep the
state they were made in: the plugin does not use `glab` to ask again. Another
branch clears one; coming back to it does not find it again.

## What it reads and runs

- **Commands:** `git branch --show-current` after a command that may change
  the branch, and `gh pr view` and `gh pr list` as above, in the session's
  folder, with the `gh` you are signed in to. Without `gh`, GitHub pull
  requests are found only when made from the session, and stay as made; your
  other pull requests are not shown.
- **Network:** none of its own; `gh` asks GitHub.
- **Data kept:** the pull or merge request of the branch (its number, link,
  state, title and branch) and your other pull requests (the same for each),
  in Claude Code's state for the plugin (`pr-status.pr`, `pr-status.others`).
  The plugin writes no files.
- **Code:** one readable file, `hooks/register.tsx`. `claude plugin validate`
  on this folder lists every hook and call it makes.

The icons are GitHub's [Octicons](https://github.com/primer/octicons) (MIT).

## Install

In Claude Code:

```
/plugin marketplace add l0cu/claude-mods
/plugin install pr-status@claude-mods
```

Then `/reload-plugins`, or start a new session.

## Update

```
/plugin marketplace update claude-mods
```

Then `/reload-plugins` in each open session. Enabling auto-update for the
marketplace in `/plugin` does the first step for you.

## Links

- Source: <https://github.com/l0cu/claude-mods>
- Changes: <https://github.com/l0cu/claude-mods/blob/main/CHANGELOG.md>
- Issues: <https://github.com/l0cu/claude-mods/issues>
- License: MIT
