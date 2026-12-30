# PR Status

The pull request (GitHub) or merge request (GitLab) of the session's branch,
as GitHub's icon for its state and a link to it, and after it your other open
and draft pull or merge requests in the same repository:

| Icon | State |
| --- | --- |
| `git-pull-request`, green | open |
| `git-pull-request-draft`, grey | draft |
| `git-merge`, purple | merged |
| `git-pull-request-closed`, red | closed |

The number beside the icon (`#97` on GitHub, `!12` on GitLab) and the pull
request's title after it open it. GitHub is read with `gh`, GitLab with
`glab`; where `glab` cannot answer, a GitLab merge request shows its number
alone.

Your other pull or merge requests are those `gh pr list --author @me` (on
GitLab, `glab mr list --author @me`) lists open for the session's folder,
without the branch's own. Each has its icon and its own link; with no pull
request on the branch, they show alone. At most five are drawn, then `+N` for
the rest.

## Where it shows

- **Terminal:** at the right of the prompt's footer, after the session's
  modes. The terminal draws no icon: there the number takes the state's
  colour. The branch's title is cut to 40 columns (a wide letter or an emoji
  takes two), an ellipsis last, so the modes keep their place; your other
  ones follow as their number alone (`#97 <title>  #98  #99`).
- **Claude Code Desktop and VS Code:** the band above the prompt, a row for
  each pull or merge request, the branch's first, each with its icon and its
  title cut at the row's end. VS Code does not give plugins the place at the
  right of the prompt's footer, and Desktop's keeps only a short text of what a
  plugin draws there, without the icon or the link.

A session followed from the Claude mobile app shows them on the computer
alone: [Claude Code's docs](https://code.claude.com/docs/en/plugins/mods/overview#where-mods-run)
do not list the app among the places that draw what a plugin shows, and on
Android it drew none.

## How it finds it

- **When one is made:** after a Bash or PowerShell command that runs
  `gh pr create`, `glab mr create` or `git push`, the plugin takes the last
  pull or merge request link in its output. GitLab prints the merge request's
  link on a `git push -o merge_request.create`, or when the branch has one.
- **The branch's own:** at session start, and when the branch changes, it
  asks
  `gh pr view --json number,url,state,isDraft,title`; where `gh` cannot answer
  (a project not on GitHub, no `gh`), it asks
  `glab mr view <branch> -F json`. A merge request GitLab is merging
  (`locked`) shows as open.
- **Its state and title:** an open or draft pull or merge request is asked
  again by its link every two minutes, and at once after a `gh pr` or
  `glab mr` command (`gh pr merge`, `glab mr close`), until it is merged or
  closed. The link a command prints is asked the same way.
- **Seeing the branch change:** after a `git`, `gh`, `glab` or folder change
  command, the branch is read before the command's result is handed back;
  after any other command (a script such as `node scripts/post-merge.mjs` may
  switch it), it is read once the command is done, without making it wait.
- **Leaving its branch:** a merged or closed pull or merge request stays two
  seconds after the branch changes, so the state it ended in is seen; then the
  new branch's badge, or none, takes its place. One the badge still shows as
  open or a draft is asked again by its link first, so one merged on the
  website a moment before (seen by a watcher, then `post-merge`) stays too. A
  badge made in those two seconds shows at once.
- **Your other pull or merge requests:** listed with
  `gh pr list --author @me --state open --json number,url,state,isDraft,title,headRefName`,
  or where `gh` cannot answer with `glab mr list --author @me -F json`, at
  session start, when the branch changes, every two minutes and after a
  `gh pr` or `glab mr` command, so one merged or closed on the website leaves
  the list within two minutes. When neither can answer (offline, signed out),
  the list stays as it was; outside a git repository it is empty.

Where neither `gh` nor `glab` can answer, a pull or merge request is found
only in a command's output, and keeps the state it was made in. Another
branch clears one; coming back to it does not find it again.

## What it reads and runs

- **Commands:** `git branch --show-current` after each Bash or PowerShell
  command, `gh pr view` and `gh pr list`, and on GitLab `glab mr view` and
  `glab mr list`, as above, in the session's folder. `gh` uses the account
  you are signed in to (`gh auth login`); `glab` the one of `glab auth login`,
  or a `GITLAB_TOKEN` in the environment. Without them, pull and merge
  requests are found only when made from the session, and stay as made; your
  other ones are not shown.
- **Network:** none of its own; `gh` asks GitHub, `glab` GitLab.
- **Data kept:** the pull or merge request of the branch (its number, link,
  state, title and branch) and your other ones (the same for each),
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
