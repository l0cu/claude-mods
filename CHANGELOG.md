# Changelog

Versions of the plugins in this marketplace, each under `## <plugin>
<version>`. Each release is tagged `<plugin>--v<version>` (`usage-v<version>`
up to usage 0.6.4).

## pr-status 0.5.2

- The docs no longer say that the Claude mobile app shows the pull and merge
  requests, as 0.5.0 did: on Android it drew none, and Claude Code's docs do not
  list the app among the places that draw what a plugin shows. A session
  followed from it shows them on the computer alone. The terminal, Claude Code
  Desktop and VS Code are unchanged.

## pr-status 0.5.1

- Claude Code Desktop sets the icon, the number and the title of a pull or
  merge request on one line, where the number stood a few pixels below the
  title. There and in VS Code, a title too long for the row is cut at its end,
  where it moved to a second line. The terminal is unchanged.

## pr-status 0.5.0

- The Claude mobile app shows the pull and merge requests of a session it
  follows, where it showed none: in the band above the prompt, with the rows
  Claude Code Desktop and VS Code have, the branch's first, each with its icon,
  number, title and link. The other surfaces are unchanged.

## pr-status 0.4.2

- Claude Code Desktop draws the pull and merge requests in the band above the
  prompt, as VS Code does: a row for each, the branch's first, with its icon,
  number, title and link. Its footer, where they went before, keeps only a
  short text of what a plugin draws, without the icon or the link; it now shows
  the session's modes alone. The terminal and VS Code are unchanged.

## pr-status 0.4.1

- A pull or merge request merged or closed on the website while its badge
  still said open (a watcher saw the merge, then `post-merge` left the
  branch before the two-minute refresh) now stays two seconds once its
  branch is left, as 0.2.1 meant: when the branch changes, a badge still open
  or a draft is asked again by its link first. One still open gives way at
  once, as before.
- The branch is also read after any other Bash or PowerShell command, once
  the command is done and without making it wait, so a script that switches
  it (`node scripts/post-merge.mjs`) is seen at once.

## pr-status 0.4.0

- GitLab is read with `glab`, as GitHub with `gh`: where `gh` cannot answer,
  the branch's merge request is asked with `glab mr view <branch> -F json`,
  with its title and state (`locked`, while GitLab merges it, shows as open),
  asked again every two minutes and after a `glab mr` command, and the link a
  command prints is asked the same way. A merged or closed one stays two
  seconds once its branch is left, as a pull request does. Your other open
  and draft merge requests are listed with `glab mr list --author @me -F json`
  and drawn as the other pull requests are, `!number` with its icon. `glab`
  needs to be signed in (`glab auth login`) or to find a `GITLAB_TOKEN`;
  without it, GitLab is shown as before.

## pr-status 0.3.0

- Your other open and draft pull requests in the repository, after the
  branch's: listed with `gh pr list --author @me --state open` at session
  start, when the branch changes, every two minutes and after a `gh pr`
  command, so one merged or closed on GitHub's website leaves within two
  minutes. In the terminal's and the desktop's footer each goes as its icon
  and number, its own link; in VS Code's band each has a row with its title.
  With no pull request on the branch they show alone; at most five, then
  `+N`. When `gh` cannot answer the list stays as it was; outside a git
  repository it is empty. They are kept in a new value, `pr-status.others`;
  the branch's pull request is kept as in 0.2.1.

## pr-status 0.2.1

- A merged or closed pull request stays two seconds once its branch is left
  (after a merge, a switch to `main`), so the state it ended in is seen; then
  the new branch's badge, or none, takes its place. A badge made in those two
  seconds shows at once, and an open or draft one gives way at once as before.

## pr-status 0.2.0

- The pull request's title after its number (`#97 <title>`), read with its
  state from `gh pr view` and asked again with it. In the terminal's and the
  desktop's footer it is cut to 40 columns (a wide letter or an emoji takes
  two), an ellipsis last, so the session's modes keep their place; in VS
  Code's band it takes the row and is cut at its end. A GitLab merge request
  shows its number alone. The value stored by 0.1.0 is dropped on reload, and
  the badge is worked out again.

## pr-status 0.1.0

- First version: the pull request (GitHub) or merge request (GitLab) of the
  session's branch, as GitHub's Octicon for its state (open, draft, merged,
  closed) beside its number, which links to it. At the right of the prompt's
  footer in the terminal and Claude Code Desktop, after the session's modes;
  in VS Code, which gives plugins no place in the footer, a row of the band
  above the prompt. The terminal draws no icon: the number takes the state's
  colour.
- Found in the output of `gh pr create`, `glab mr create` and `git push`,
  and with `gh pr view` at session start and when the branch changes. An open
  or draft pull request on GitHub is asked again every two minutes, and at once
  after a `gh pr` command, until it is merged or closed; a GitLab merge
  request keeps the state it was made in.

## e2e-progress 0.1.2

- The share done, as a whole number rounded down (`25%`), left of the time,
  as `usage` writes its meters: 100% only once every test is done.

## e2e-progress 0.1.1

- The test running is on a line of its own under the bar, and wraps: a long
  name was cut at the band's edge, since an SVG cannot measure its text.

## e2e-progress 0.1.0

- First version: a yellow band above the prompt with the progress of a
  Playwright run started from the session (tests done of the total, failures,
  flaky and skipped tests, the time and the test running), drawn as an SVG in
  VS Code and Claude Code Desktop and as text with a bar in the terminal. It
  stays a minute after the run ends, and turns grey as "stalled?" when the run
  has written nothing for two minutes.
- Its own Playwright reporter is added to the run through `PW_TEST_REPORTER`,
  which the plugin sets with `E2E_PROGRESS_FILE` for the whole session at its
  start; no project file and no command is changed.

## usage 0.6.8

- The plugin folder has its own `README.md`, so the installed plugin's page in
  Claude Code Desktop shows it instead of only the one-line description. No
  change to the band.

## usage 0.6.7

- The one network request is written at the call with its fixed address, and
  `plugin.json` declares its host (`network.hosts`: `api.anthropic.com`).
  No change to the band.

## usage 0.6.6

- Display name "Usage Band". The plugin's `name` stays `usage`, so installs
  (`usage@claude-mods`) are unchanged.

## usage 0.6.5

- Manifest: homepage, repository and support links, for the plugin directory
  listing. No change to the band.
- Icon (`.claude-plugin/icon.png`): the band's 5h and 7d bars under the word
  USAGE.

## usage 0.6.4

- Terminal: each meter shows its figures above a thin bar drawn with half-block
  glyphs, matching the SVG layout of VS Code and the desktop app.

## usage 0.6.0

- Claude Code Desktop draws the band as the same SVG as VS Code, its text
  colour following the app's light or dark scheme.

## usage 0.5.0

- Fable's own weekly bar (purple) while its promotion runs.
- VS Code draws the band as one SVG.
