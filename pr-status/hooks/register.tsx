import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { PullRequest, PullRequestState } from '../types'

// Change the tag when PullRequest's fields change: it declines what an earlier
// version stored, which outlives a reload.
const prAtom = atom({ plugin: 'pr-status', key: 'pr' } as const, null, {
  shape: 'pr-2',
})
const othersAtom = atom({ plugin: 'pr-status', key: 'others' } as const, [], {
  shape: 'others-1',
})

// An open or draft pull or merge request is asked again this often, so the
// badge turns merged or closed when that happens on the website; the list of
// the user's other pull or merge requests is read again as often, so one merged
// or closed on the website leaves it.
const REFRESH_MS = 2 * 60_000
// What gh or glab may take to answer.
const CLI_TIMEOUT_MS = 10_000
const GIT_TIMEOUT_MS = 5_000
// A merged or closed pull or merge request stays this long once its branch is
// left, so the state it ended in is seen before the new branch's badge takes
// its place.
const LINGER_MS = 2_000

const GITHUB_URL = /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/(\d+)/g
const GITLAB_URL = /https:\/\/[\w.-]+(?:\/[\w.-]+)+?\/-\/merge_requests\/(\d+)/g

// Commands whose output may hold the link of the pull or merge request they
// made: `gh pr create`, `glab mr create`, and `git push`, which GitLab answers
// with the merge request's link when it makes one (`-o merge_request.create`)
// or the branch has one.
const CREATES = /\b(?:gh\s+pr\s+create|glab\s+mr\s+create|git\s+push)\b/
// Commands after which the folder's branch may be another one, or the pull or
// merge request in another state (`gh pr ready`, `gh pr merge`, `glab mr merge`,
// `glab mr close`).
const MAY_MOVE = /\b(?:git|gh|glab|cd|Set-Location|Push-Location|Pop-Location)\b/
const CHANGES_PR = /\b(?:gh\s+pr|glab\s+mr)\b/

type Link = Pick<PullRequest, 'host' | 'number' | 'url'>

// The last pull or merge request link in a command's output.
function lastLink(text: string): Link | null {
  let found: (Link & { at: number }) | null = null

  for (const [pattern, host] of [
    [GITHUB_URL, 'github'],
    [GITLAB_URL, 'gitlab'],
  ] as const) {
    for (const match of text.matchAll(pattern)) {
      const at = match.index ?? 0

      if (found === null || at > found.at) {
        found = { host, number: Number(match[1]), url: match[0], at }
      }
    }
  }

  return found && { host: found.host, number: found.number, url: found.url }
}

type GhPr = { number: number; url: string; state: PullRequestState; title: string | null }

// One pull request as gh's JSON gives it; undefined when it lacks its number
// or link.
function fromGh(json: unknown): GhPr | undefined {
  if (json === null || typeof json !== 'object') {
    return undefined
  }

  const pr = json as { number?: unknown; url?: unknown; state?: unknown; isDraft?: unknown; title?: unknown }

  if (typeof pr.number !== 'number' || typeof pr.url !== 'string') {
    return undefined
  }

  const state: PullRequestState =
    pr.state === 'MERGED' ? 'merged' : pr.state === 'CLOSED' ? 'closed' : pr.isDraft === true ? 'draft' : 'open'

  const title = typeof pr.title === 'string' && pr.title.trim() !== '' ? pr.title.trim() : null

  return { number: pr.number, url: pr.url, state, title }
}

// `gh pr view`, for the folder's branch or for one pull request. null: gh
// answered that the branch has none. undefined: gh could not tell (not
// installed, signed out, offline, or a folder whose remote is not GitHub's).
async function ghView($: EngineInterface, target?: string): Promise<GhPr | null | undefined> {
  const argv = ['gh', 'pr', 'view', ...(target ? [target] : []), '--json', 'number,url,state,isDraft,title']
  let ran

  try {
    ran = await $.process.run(argv, { timeoutMs: CLI_TIMEOUT_MS })
  } catch {
    return undefined
  }

  if (ran.exitCode !== 0) {
    return /no pull requests? found/i.test(ran.stderr) ? null : undefined
  }

  try {
    return fromGh(JSON.parse(ran.stdout))
  } catch {
    return undefined
  }
}

// One merge request as glab's JSON gives it (GitLab's API): `opened`, and
// `locked` while GitLab merges it, are open or a draft. undefined when it lacks
// its number or link.
function fromGlab(json: unknown): GhPr | undefined {
  if (json === null || typeof json !== 'object') {
    return undefined
  }

  const mr = json as { iid?: unknown; web_url?: unknown; state?: unknown; draft?: unknown; title?: unknown }

  if (typeof mr.iid !== 'number' || typeof mr.web_url !== 'string') {
    return undefined
  }

  const state: PullRequestState =
    mr.state === 'merged' ? 'merged' : mr.state === 'closed' ? 'closed' : mr.draft === true ? 'draft' : 'open'

  const title = typeof mr.title === 'string' && mr.title.trim() !== '' ? mr.title.trim() : null

  return { number: mr.iid, url: mr.web_url, state, title }
}

// `glab mr view`, for a branch by its name or for one merge request by its
// link: with no branch named, glab finds only an open one. null: glab answered
// that the branch has none. undefined: glab could not tell (not installed,
// signed out, offline, or a folder whose remote is not GitLab's), or answered
// for another branch's (`branch` named, and a name of digits alone, which glab
// may read as a merge request's number).
async function glabView($: EngineInterface, target: string, branch?: string): Promise<GhPr | null | undefined> {
  let ran

  try {
    ran = await $.process.run(['glab', 'mr', 'view', target, '-F', 'json'], { timeoutMs: CLI_TIMEOUT_MS })
  } catch {
    return undefined
  }

  if (ran.exitCode !== 0) {
    return /no (?:open )?merge requests? (?:available|found)/i.test(ran.stderr) ? null : undefined
  }

  try {
    const json: unknown = JSON.parse(ran.stdout)
    const head = (json as { source_branch?: unknown } | null)?.source_branch

    return branch === undefined || head === branch ? fromGlab(json) : undefined
  } catch {
    return undefined
  }
}

type Found = GhPr & Pick<PullRequest, 'host'>

// The pull or merge request of the folder's branch `now`: gh is asked first,
// and glab only where gh could not tell. null: the one that answered found
// none. undefined: neither could tell.
async function viewBranch($: EngineInterface, now: string): Promise<Found | null | undefined> {
  const onGitHub = await ghView($)

  if (onGitHub !== undefined) {
    return onGitHub && { host: 'github', ...onGitHub }
  }

  const onGitLab = await glabView($, now, now)

  return onGitLab && { host: 'gitlab', ...onGitLab }
}

// One pull or merge request asked again by its link, of the tool of its host.
const viewLink = ($: EngineInterface, pr: Link) => (pr.host === 'github' ? ghView($, pr.url) : glabView($, pr.url))

// A list gh or glab prints as JSON, each item read with `toPr` and its branch
// taken from the field `head`. undefined: the tool could not tell, as for
// `ghView`.
async function listOf(
  $: EngineInterface,
  argv: string[],
  host: PullRequest['host'],
  toPr: (json: unknown) => GhPr | undefined,
  head: string,
): Promise<PullRequest[] | undefined> {
  let ran

  try {
    ran = await $.process.run(argv, { timeoutMs: CLI_TIMEOUT_MS })
  } catch {
    return undefined
  }

  if (ran.exitCode !== 0) {
    return undefined
  }

  try {
    const listed: unknown = JSON.parse(ran.stdout)

    if (!Array.isArray(listed)) {
      return undefined
    }

    return listed.flatMap((json: unknown) => {
      const pr = toPr(json)
      const branch = (json as Record<string, unknown> | null)?.[head]

      return pr ? [{ host, ...pr, branch: typeof branch === 'string' ? branch : null }] : []
    })
  } catch {
    return undefined
  }
}

// `gh pr list` of the user's open and draft pull requests in the folder's
// repository, each with its branch.
const ghList = ($: EngineInterface) =>
  listOf(
    $,
    ['gh', 'pr', 'list', '--author', '@me', '--state', 'open', '--json', 'number,url,state,isDraft,title,headRefName'],
    'github',
    fromGh,
    'headRefName',
  )

// `glab mr list` of the user's open and draft merge requests in the folder's
// project (glab lists only open ones unless asked for more), each with its
// branch.
const glabList = ($: EngineInterface) =>
  listOf($, ['glab', 'mr', 'list', '--author', '@me', '-F', 'json'], 'gitlab', fromGlab, 'source_branch')

// The user's other pull or merge requests: gh is asked first, and glab only
// where gh could not tell. undefined: neither could tell.
const listOthers = async ($: EngineInterface) => (await ghList($)) ?? (await glabList($))

// The folder's branch: null on a detached HEAD, undefined outside a git
// repository or where git did not answer.
async function branchOf($: EngineInterface): Promise<string | null | undefined> {
  try {
    const ran = await $.process.run(['git', 'branch', '--show-current'], { timeoutMs: GIT_TIMEOUT_MS })

    return ran.exitCode === 0 ? ran.stdout.trim() || null : undefined
  } catch {
    return undefined
  }
}

const isLive = (pr: PullRequest | null) => pr !== null && (pr.state === 'open' || pr.state === 'draft')

// The branch the badge was last worked out for. A reload starts it over, and
// runs session.start again, which works it out anew.
let branch: string | null | undefined

// The badge waiting to replace a merged or closed one; any newer badge
// cancels it.
let lingering: Timer | null = null

async function show($: EngineInterface, pr: PullRequest | null) {
  lingering?.cancel()
  lingering = null
  await update($, prAtom, () => pr)
}

const hasEnded = (pr: PullRequest | null) => pr !== null && (pr.state === 'merged' || pr.state === 'closed')

// Shows the badge of the branch now, after LINGER_MS when the one shown is a
// merged or closed pull or merge request of another branch. The wait is the
// clock's, so the command that changed the branch does not wait for it.
async function showFor($: EngineInterface, now: string | null | undefined, pr: PullRequest | null) {
  const shown = await read($, prAtom)

  if (!hasEnded(shown) || shown?.branch === now) {
    await show($, pr)

    return
  }

  lingering?.cancel()
  lingering = $.clock.after(LINGER_MS, () => {
    lingering = null
    void update($, prAtom, () => pr).catch(() => {})
  })
}

// The user's other pull or merge requests: those gh or glab lists, or, where
// neither could tell, those listed before; never the one of the folder's
// branch `now`, nor the one the badge shows. Outside a git repository, none.
async function keepOthers($: EngineInterface, now: string | null | undefined, listed: PullRequest[] | undefined) {
  if (now === undefined) {
    await update($, othersAtom, () => [])

    return
  }

  const shown = await read($, prAtom)
  const isShown = (pr: PullRequest) =>
    (now !== null && pr.branch === now) || (shown?.host === pr.host && shown.number === pr.number)

  await update($, othersAtom, kept => (listed ?? kept).filter(pr => !isShown(pr)))
}

// The list read again for the branch last worked out; outside a git
// repository neither gh nor glab is asked.
async function readOthers($: EngineInterface) {
  const now = branch
  await keepOthers($, now, now === undefined ? undefined : await listOthers($))
}

// The badge of the branch left, shown merged or closed when gh or glab now
// says so: a watcher outside the plugin may have seen the merge, and the
// branch been left, before the badge was asked again.
async function showIfEnded($: EngineInterface, left: PullRequest, asking: ReturnType<typeof viewLink>) {
  const found = await asking

  if (found && (found.state === 'merged' || found.state === 'closed')) {
    await show($, { ...left, state: found.state, title: found.title })
  }
}

// The pull or merge request of the folder's branch, as gh or glab knows it,
// and the user's others, asked at the same time; and, when the branch was
// left with its badge still open, that badge's state too, so a merged or
// closed one stays two seconds. One that neither can see (made in the
// session, with no gh or glab to ask) stays while its branch is the same.
async function lookUp($: EngineInterface) {
  const now = await branchOf($)
  branch = now

  const left = await read($, prAtom)
  const ending =
    left !== null && left.branch !== now && isLive(left) && lingering === null
      ? showIfEnded($, left, viewLink($, left))
      : null
  const listing = now === undefined ? undefined : listOthers($)
  let next: PullRequest | null = null

  if (now !== undefined && now !== null) {
    const found = await viewBranch($, now)

    if (found) {
      next = { ...found, branch: now }
    } else {
      const shown = await read($, prAtom)
      next = found === undefined && shown?.branch === now ? shown : null
    }
  }

  await ending
  await showFor($, now, next)
  await keepOthers($, now, await listing)
}

// The state and title of the pull or merge request shown, asked again of gh
// or glab by its link; one neither answers for stays as it was, and so does a
// merged or closed one waiting to give way.
async function refresh($: EngineInterface) {
  const shown = await read($, prAtom)

  if (shown === null || lingering !== null) {
    return
  }

  const found = await viewLink($, shown)

  if (found) {
    await show($, { ...shown, state: found.state, title: found.title })
  }
}

async function refreshIfLive($: EngineInterface) {
  if (isLive(await read($, prAtom))) {
    await refresh($)
  }
}

// The branch looked at again once a command that names no git, gh, glab or
// folder change has finished (a script may switch it: `node post-merge.mjs`),
// on the clock, so the command does not wait for it.
function lookLater($: EngineInterface) {
  $.clock.after(0, () => {
    void (async () => {
      if ((await branchOf($)) !== branch) {
        await lookUp($)
      }
    })().catch(() => {})
  })
}

// What a finished Bash or PowerShell command changes: a link in its output
// is the pull or merge request it made; otherwise the branch, or the state of
// the pull or merge request shown, may have moved. After a `gh pr` or
// `glab mr` command the list of the user's other ones is read again too.
async function follow($: EngineInterface, command: string, output: string) {
  const link = CREATES.test(command) ? lastLink(output) : null

  if (link) {
    branch = await branchOf($)
    const listing = CHANGES_PR.test(command) ? readOthers($) : null
    const found = await viewLink($, link)
    const state: PullRequestState = found?.state ?? (/--draft\b/.test(command) ? 'draft' : 'open')
    await show($, { ...link, state, title: found?.title ?? null, branch: branch ?? null })
    await listing

    return
  }

  if (!MAY_MOVE.test(command)) {
    lookLater($)

    return
  }

  if ((await branchOf($)) !== branch) {
    await lookUp($)
  } else if (CHANGES_PR.test(command)) {
    await Promise.all([refresh($), readOthers($)])
  }
}

// Waits for a command to finish, follows what it changed, and hands its result
// on untouched: whatever fails here, the call's result stands.
async function watch<R extends { deny?: string; text?: string }>(
  $: EngineInterface,
  command: string,
  running: Promise<R>,
): Promise<R> {
  const ran = await running

  if (ran.deny === undefined) {
    try {
      await follow($, command, ran.text ?? '')
    } catch {
      // The badge is a nicety: it is left as it was.
    }
  }

  return ran
}

// GitHub's own icons for a pull request's state (Octicons, 16px, MIT licence:
// https://github.com/primer/octicons), in the colours of GitHub's state labels,
// which read on a light and a dark background alike.
const ICONS: Record<PullRequestState, { color: string; path: string }> = {
  open: {
    color: '#1f883d',
    path: 'M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z',
  },
  draft: {
    color: '#6e7781',
    path: 'M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 14a2.25 2.25 0 1 1 0-4.5 2.25 2.25 0 0 1 0 4.5ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM14 7.5a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Zm0-4.25a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0Z',
  },
  merged: {
    color: '#8250df',
    path: 'M5.45 5.154A4.25 4.25 0 0 0 9.25 7.5h1.378a2.251 2.251 0 1 1 0 1.5H9.25A5.734 5.734 0 0 1 5 7.123v3.505a2.25 2.25 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.95-.218ZM4.25 13.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm8.5-4.5a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5 3.25a.75.75 0 1 0 0 .005V3.25Z',
  },
  closed: {
    color: '#cf222e',
    path: 'M3.25 1A2.25 2.25 0 0 1 4 5.372v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.251 2.251 0 0 1 3.25 1Zm9.5 5.5a.75.75 0 0 1 .75.75v3.378a2.251 2.251 0 1 1-1.5 0V7.25a.75.75 0 0 1 .75-.75Zm-2.03-5.273a.75.75 0 0 1 1.06 0l.97.97.97-.97a.748.748 0 0 1 1.265.332.75.75 0 0 1-.205.729l-.97.97.97.97a.751.751 0 0 1-.018 1.042.751.751 0 0 1-1.042.018l-.97-.97-.97.97a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734l.97-.97-.97-.97a.75.75 0 0 1 0-1.06ZM2.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0ZM3.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm9.5 0a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z',
  },
}

const ICON_SIZE = 14

const iconSvg = (state: PullRequestState) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${ICON_SIZE}" height="${ICON_SIZE}">` +
  `<path fill="${ICONS[state].color}" d="${ICONS[state].path}"/></svg>`

// GitHub numbers a pull request #97, GitLab a merge request !12.
const label = (pr: PullRequest) => `${pr.host === 'github' ? '#' : '!'}${pr.number}`

// The title in the footer is cut to this many columns, an ellipsis last, so
// the session's modes keep their place: Box takes no maximum width.
const FOOTER_TITLE_MAX = 40

// East Asian wide and fullwidth letters, and emoji, take two columns; a
// combining mark or a joiner takes none.
const WIDE =
  /[\u1100-\u115f\u2e80-\u303e\u3041-\u33ff\u3400-\u4dbf\u4e00-\u9fff\ua000-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6\u{20000}-\u{3fffd}]|\p{Extended_Pictographic}/u
const ZERO = /[\p{Mn}\p{Me}\u200b-\u200f\ufe00-\ufe0f]/u

const columns = (char: string) => (ZERO.test(char) ? 0 : WIDE.test(char) ? 2 : 1)

const cut = (text: string, max: number) => {
  const chars = Array.from(text)

  if (chars.reduce((sum, char) => sum + columns(char), 0) <= max) {
    return text
  }

  let kept = ''
  let used = 0

  for (const char of chars) {
    used += columns(char)

    if (used > max - 1) {
      break
    }

    kept += char
  }

  return `${kept.trimEnd()}…`
}

// What the icon says, for a reader that cannot see it.
const iconAlt = (pr: PullRequest) => `${pr.host === 'github' ? 'Pull request' : 'Merge request'}, ${pr.state}`

// At most this many of the user's other pull requests are drawn, then `+N`
// for the rest, so the footer and the band do not grow without end.
const OTHERS_MAX = 5

const fewOthers = (others: PullRequest[]) => ({
  drawn: others.slice(0, OTHERS_MAX),
  more: Math.max(0, others.length - OTHERS_MAX),
})

export const register: Register = on => {
  // Everywhere but the terminal the badges are rows of the band above the
  // prompt, the branch's first, each with its title: VS Code does not raise
  // SessionMode, the footer's site the terminal's badges use, and the desktop's
  // keeps only a short text of what a plugin draws there, no icon and no link.
  // The Claude mobile app does not ask for the band (seen on Android in December
  // 2026); one that did would get the same rows.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface === 'terminal' || e.props.hasSurvey) {
      return next(e)
    }

    const pr = await read($, prAtom)
    const others = await read($, othersAtom)

    if (pr === null && others.length === 0) {
      return next(e)
    }

    const { Box, Link, Svg, Text } = $.ui.resolve(e)
    const { drawn, more } = fewOthers(others)
    // The number and the title are one Text, the link inside it: the desktop
    // sets a Text that is cut on its bottom edge, so beside another in the same
    // line it stands higher. VS Code wraps a row unless told not to, and would
    // move a title too long for it below the icon instead of cutting it.
    const row = (one: PullRequest) => (
      <Box flexDirection="row" flexWrap="nowrap" alignItems="center" gap={1}>
        <Svg source={iconSvg(one.state)} width={ICON_SIZE} height={ICON_SIZE} alt={iconAlt(one)} />
        <Text wrap="truncate-end">
          <Link href={one.url}>{one.title === null ? label(one) : `${label(one)} ${one.title}`}</Link>
        </Text>
      </Box>
    )

    return (
      <Box flexDirection="column">
        {pr === null ? null : row(pr)}
        {drawn.map(row)}
        {more > 0 ? <Text dimColor>+{more}</Text> : null}
      </Box>
    )
  })

  // The terminal: at the right of the prompt's footer, after the session's
  // modes, which stay; the branch's with its title, then the others with their
  // number alone. It draws no SVG: the number takes the state's colour.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    if (e.surface !== 'terminal') {
      return next(e)
    }

    const pr = await read($, prAtom)
    const others = await read($, othersAtom)
    const modes = await next(e)

    if (pr === null && others.length === 0) {
      return modes
    }

    const { Box, Link, Text } = $.ui.resolve(e)
    const hasModes = e.props.modes.length > 0
    const number = (one: PullRequest) => <Text color={ICONS[one.state].color}>{label(one)}</Text>
    const { drawn, more } = fewOthers(others)

    return (
      <Box flexDirection="row" alignItems="center" gap={1}>
        {modes}
        {hasModes ? <Text dimColor>·</Text> : null}
        {pr === null ? null : (
          <Link href={pr.url}>
            {number(pr)}
            {pr.title === null ? null : <Text wrap="truncate-end"> {cut(pr.title, FOOTER_TITLE_MAX)}</Text>}
          </Link>
        )}
        {drawn.map(one => (
          <Link href={one.url}>{number(one)}</Link>
        ))}
        {more > 0 ? <Text dimColor>+{more}</Text> : null}
      </Box>
    )
  })

  on('session.start', async ($, e, next) => {
    const started = await next(e)

    // Worked out once the session is up, so a slow gh never holds its start.
    // A failed look leaves the badge as it was, and the next one tries again.
    $.clock.after(0, () => {
      void lookUp($).catch(() => {})
    })
    $.clock.every(REFRESH_MS, () => {
      void refreshIfLive($).catch(() => {})
      void readOthers($).catch(() => {})
    })

    return started
  })

  on('tool.call', { tool: 'Bash' }, ($, e, next) => watch($, e.command, next(e))).catch(($, e, next) => next(e))
  on('tool.call', { tool: 'PowerShell' }, ($, e, next) => watch($, e.command, next(e))).catch(($, e, next) => next(e))
}
