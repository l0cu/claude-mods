import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On, ProcessRunResult } from 'claude-code'

// The title of the last pull or merge request the plugin stored, as the
// engine hears it written.
function stored(on: On) {
  let title: string | null | undefined
  on('state.set', { plugin: 'pr-status', key: 'pr' }, (_, e, next) => {
    title = e.value?.value?.title
    return next(e)
  })

  return () => title
}

const BAND = {
  plugin: 'pr-status',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

// The first badge the desktop draws in the band above the prompt: what its
// icon says, its number and where it links; null when it draws none.
async function badge($: Engine) {
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const link = await ui.find({ type: 'Link' })
  const icon = await ui.find({ type: 'Svg' })
  await ui.unmount()

  if (!link) {
    return null
  }

  // The test's text of a link opens with its address.
  const href = String(link.props.href)
  const label = link.text.replace(href, '').match(/^[#!]\d+/)?.[0]

  return { alt: String(icon?.props.alt), label, href }
}

const PR = 'https://github.com/l0cu/claude-mods/pull/97'
const MR = 'https://gitlab.com/group/sub.group/repo/-/merge_requests/12'

const ok = (stdout: string): ProcessRunResult => ({
  exitCode: 0,
  stdout,
  stderr: '',
  isStdoutTruncated: false,
  isStderrTruncated: false,
})
const failed = (stderr: string): ProcessRunResult => ({ ...ok(''), exitCode: 1, stderr })

const TITLE = 'pr-status: the badge shows the title'
const ghPr = (state: string, isDraft = false, number = 97, title = TITLE) =>
  ok(JSON.stringify({ number, url: `https://github.com/l0cu/claude-mods/pull/${number}`, state, isDraft, title }))
// What `gh pr list --author @me --state open` answers: each pull request by
// its number and branch, open unless it is a draft.
const ghListed = (...prs: { number: number; branch: string; isDraft?: boolean }[]) =>
  ok(
    JSON.stringify(
      prs.map(({ number, branch, isDraft = false }) => ({
        headRefName: branch,
        isDraft,
        number,
        state: 'OPEN',
        title: `pull request ${number}`,
        url: `https://github.com/l0cu/claude-mods/pull/${number}`,
      })),
    ),
  )

// The user's other pull requests the plugin last stored, each as its number,
// state and branch, as the engine hears them written; undefined before any.
function others(on: On) {
  let list: string[] | undefined
  on('state.set', { plugin: 'pr-status', key: 'others' }, (_, e, next) => {
    list = e.value?.value?.map(pr => `#${pr.number} ${pr.state} ${pr.branch}`)
    return next(e)
  })

  return () => list
}

const NO_PR = failed('no pull requests found for branch "main"')
const NOT_GITHUB = failed('none of the git remotes configured for this repository point to a known GitHub host')

// What `glab mr view -F json` answers for merge request !12 of branch
// `feature` (GitLab's API: `opened`, `merged`, `closed`), as glab 1.135.0 does.
const MR_TITLE = 'pr-status: merge requests read with glab'
const glabMr = (state: string, draft = false, iid = 12, branch = 'feature') =>
  ok(
    JSON.stringify({
      iid,
      state,
      draft,
      title: MR_TITLE,
      source_branch: branch,
      web_url: `https://gitlab.com/group/sub.group/repo/-/merge_requests/${iid}`,
    }),
  )
const NO_MR = failed('no open merge request available for "feature"')
// The shell's answer where glab is not installed.
const NO_GLAB = failed('glab: command not found')
// What `glab mr list --author @me -F json` answers: each merge request by its
// number and branch, open unless it is a draft.
const glabListed = (...mrs: { iid: number; branch: string; draft?: boolean }[]) =>
  ok(
    JSON.stringify(
      mrs.map(({ iid, branch, draft = false }) => ({
        iid,
        state: 'opened',
        draft,
        title: `merge request ${iid}`,
        source_branch: branch,
        web_url: `https://gitlab.com/group/sub.group/repo/-/merge_requests/${iid}`,
      })),
    ),
  )

// The world beneath the plugin: the folder's branch (none outside a git
// repository), what `gh pr view` answers (for the branch, or for one pull
// request by its link), what `gh pr list` answers, what `glab mr view` answers
// (for a branch by its name, or by a link), and the commands run.
type World = {
  branch: string
  isRepo: boolean
  forBranch: ProcessRunResult
  forLink: ProcessRunResult
  list: ProcessRunResult
  mrForBranch: ProcessRunResult
  mrForLink: ProcessRunResult
  mrList: ProcessRunResult
  ran: string[][]
}

function world(on: On, initial: Partial<World> = {}): World {
  const w: World = {
    branch: 'feature',
    isRepo: true,
    forBranch: NO_PR,
    forLink: NO_PR,
    list: ok('[]'),
    mrForBranch: NO_GLAB,
    mrForLink: NO_GLAB,
    mrList: NO_GLAB,
    ran: [],
    ...initial,
  }

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', (_, e) => {
    w.ran.push([...e.argv])
    const [cmd, sub, verb, target] = e.argv

    if (cmd === 'git' && sub === 'branch') {
      return { value: w.isRepo ? ok(`${w.branch}\n`) : failed('fatal: not a git repository') }
    }

    if (cmd === 'gh' && verb === 'list') {
      return { value: w.list }
    }

    if (cmd === 'gh') {
      return { value: target?.startsWith('https://') ? w.forLink : w.forBranch }
    }

    if (cmd === 'glab' && sub === 'mr' && verb === 'list') {
      return { value: w.mrList }
    }

    if (cmd === 'glab' && sub === 'mr' && verb === 'view') {
      return { value: target?.startsWith('https://') ? w.mrForLink : w.mrForBranch }
    }

    return { value: failed('unknown command') }
  })

  return w
}

// A Bash command beneath the plugin, answering with the given output.
function shell(on: On, output: () => string) {
  on('tool.call', () => ({ result: {}, text: output() }))
}

test('at the start, the branch\'s pull request is shown with its state', async ($, on) => {
  const clock = mock.clock(on)
  world(on, { forBranch: ghPr('OPEN', true) })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  expect(await badge($)).toEqual({ alt: 'Pull request, draft', label: '#97', href: PR })
})

test('a branch with no pull request, or a folder outside git, shows none', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on)
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  expect(await badge($)).toBeNull()
  expect(w.ran).toContainEqual(['gh', 'pr', 'view', '--json', 'number,url,state,isDraft,title'])
})

test('gh pr create shows the pull request it made, asked for its state', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forLink: ghPr('OPEN') })
  shell(on, () => `Creating pull request for feature into main\n\n${PR}\n`)
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  await $.tool.call({ tool: 'Bash', command: 'gh pr create --fill' })
  expect(await badge($)).toEqual({ alt: 'Pull request, open', label: '#97', href: PR })
  expect(w.ran).toContainEqual(['gh', 'pr', 'view', PR, '--json', 'number,url,state,isDraft,title'])
})

test('a merge request made by git push on GitLab is shown as open', async ($, on) => {
  const clock = mock.clock(on)
  world(on, { forBranch: NOT_GITHUB, forLink: NOT_GITHUB })
  shell(on, () => `remote:\nremote: View merge request for feature:\nremote:   ${MR}\nremote:\n`)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await badge($)).toBeNull()

  await $.tool.call({ tool: 'PowerShell', command: 'git push -o merge_request.create -u origin feature' })
  expect(await badge($)).toEqual({ alt: 'Merge request, open', label: '!12', href: MR })

  // gh cannot see GitLab: another command on the same branch keeps it.
  await $.tool.call({ tool: 'Bash', command: 'git status' })
  expect((await badge($))?.label).toBe('!12')
})

test('a link in the output of a command that makes none is not taken', async ($, on) => {
  const clock = mock.clock(on)
  world(on)
  shell(on, () => `#97 ${PR}`)
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  await $.tool.call({ tool: 'Bash', command: 'gh pr list' })
  expect(await badge($)).toBeNull()
})

test('another branch shows its own pull request, or none', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  expect((await badge($))?.label).toBe('#97')

  w.branch = 'main'
  w.forBranch = NO_PR
  await $.tool.call({ tool: 'Bash', command: 'git switch main' })
  expect(await badge($)).toBeNull()

  w.branch = 'other'
  w.forBranch = ghPr('MERGED', false, 90)
  await $.tool.call({ tool: 'Bash', command: 'git checkout other' })
  expect(await badge($)).toMatchObject({ alt: 'Pull request, merged', label: '#90' })

  // A command that names no git, gh or folder change asks nothing before it
  // is done; then only the branch, which has not changed.
  const asked = w.ran.length
  await $.tool.call({ tool: 'Bash', command: 'ls -la' })
  expect(w.ran.length).toBe(asked)

  await clock.settle()
  expect(w.ran.slice(asked)).toEqual([['git', 'branch', '--show-current']])
})

for (const ended of ['MERGED', 'CLOSED'] as const) {
  test(`a ${ended.toLowerCase()} pull request stays two seconds once its branch is left`, async ($, on) => {
    const clock = mock.clock(on)
    const w = world(on, { forBranch: ghPr(ended) })
    shell(on, () => '')
    await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
    await clock.settle()

    w.branch = 'main'
    w.forBranch = NO_PR
    await $.tool.call({ tool: 'Bash', command: 'git switch main' })
    expect((await badge($))?.alt).toBe(`Pull request, ${ended.toLowerCase()}`)

    await clock.advance(1_999)
    expect((await badge($))?.label).toBe('#97')

    await clock.advance(1)
    expect(await badge($)).toBeNull()
  })
}

test('a gh pr command during the wait does not keep the merged pull request', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('MERGED'), forLink: ghPr('MERGED') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.branch = 'main'
  w.forBranch = NO_PR
  await $.tool.call({ tool: 'Bash', command: 'git switch main' })
  await $.tool.call({ tool: 'Bash', command: 'gh pr list' })
  expect((await badge($))?.label).toBe('#97')

  await clock.advance(2_000)
  expect(await badge($)).toBeNull()
})

test('an open pull request gives way at once to the next branch\'s', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.branch = 'other'
  w.forBranch = ghPr('OPEN', false, 90)
  await $.tool.call({ tool: 'Bash', command: 'git checkout other' })
  expect((await badge($))?.label).toBe('#90')
})

test('a pull request made while a merged one stays is shown at once, and stays', async ($, on) => {
  const clock = mock.clock(on)
  let output = ''
  const w = world(on, { forBranch: ghPr('MERGED'), forLink: ghPr('OPEN', false, 98) })
  shell(on, () => output)
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.branch = 'next'
  w.forBranch = NO_PR
  await $.tool.call({ tool: 'Bash', command: 'git switch -c next' })
  expect((await badge($))?.label).toBe('#97')

  output = 'https://github.com/l0cu/claude-mods/pull/98\n'
  await $.tool.call({ tool: 'Bash', command: 'gh pr create --fill' })
  expect(await badge($)).toMatchObject({ alt: 'Pull request, open', label: '#98' })

  await clock.advance(2_000)
  expect((await badge($))?.label).toBe('#98')
})

test('an open pull request is asked again every two minutes, until it is merged', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN') })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  const linkAsks = () => w.ran.filter(argv => argv[3] === PR).length

  await clock.advance(2 * 60_000)
  expect(linkAsks()).toBe(1)
  expect((await badge($))?.alt).toBe('Pull request, open')

  w.forLink = ghPr('MERGED')
  await clock.advance(2 * 60_000)
  expect((await badge($))?.alt).toBe('Pull request, merged')

  await clock.advance(10 * 60_000)
  expect(linkAsks()).toBe(2)
})

test('gh pr merge on the same branch asks the state again at once', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN') })
  shell(on, () => '✓ Merged pull request #97')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.forLink = ghPr('MERGED')
  await $.tool.call({ tool: 'Bash', command: 'gh pr merge 97 --squash' })
  expect((await badge($))?.alt).toBe('Pull request, merged')
})

test('the title comes with the state, and follows it when it changes', async ($, on) => {
  const clock = mock.clock(on)
  const title = stored(on)
  const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN') })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  expect(title()).toBe(TITLE)

  w.forLink = ghPr('OPEN', false, 97, 'pr-status: a new title')
  await clock.advance(2 * 60_000)
  expect(title()).toBe('pr-status: a new title')
})

test('a pull request gh answers with no title, and a merge request, have none', async ($, on) => {
  const clock = mock.clock(on)
  const title = stored(on)
  const w = world(on, { forBranch: ghPr('OPEN', false, 97, '  ') })
  shell(on, () => `remote:   ${MR}
`)
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  expect(title()).toBeNull()

  w.forBranch = NOT_GITHUB
  w.forLink = NOT_GITHUB
  await $.tool.call({ tool: 'Bash', command: 'git push -u origin feature' })
  expect((await badge($))?.label).toBe('!12')
  expect(title()).toBeNull()
})

const LIST = ['gh', 'pr', 'list', '--author', '@me', '--state', 'open', '--json', 'number,url,state,isDraft,title,headRefName']
const listAsks = (w: World) => w.ran.filter(argv => argv[0] === 'gh' && argv[2] === 'list').length

test('at the start, the user\'s other pull requests are listed, without the branch\'s', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, {
    forBranch: ghPr('OPEN'),
    list: ghListed({ number: 97, branch: 'feature' }, { number: 98, branch: 'other' }, { number: 99, branch: 'wip', isDraft: true }),
  })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  expect(w.ran).toContainEqual(LIST)
  expect(list()).toEqual(['#98 open other', '#99 draft wip'])
})

test('one merged or closed on the website leaves the list at the next refresh', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, { list: ghListed({ number: 98, branch: 'other' }, { number: 99, branch: 'wip' }) })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  expect(list()).toEqual(['#98 open other', '#99 open wip'])

  w.list = ghListed({ number: 99, branch: 'wip' })
  await clock.advance(2 * 60_000)
  expect(list()).toEqual(['#99 open wip'])
})

test('a gh that fails leaves the list as it was, but for the new branch\'s', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, { list: ghListed({ number: 98, branch: 'other' }, { number: 99, branch: 'wip' }) })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.list = failed('error connecting to api.github.com')
  await clock.advance(2 * 60_000)
  expect(list()).toEqual(['#98 open other', '#99 open wip'])

  w.branch = 'other'
  await $.tool.call({ tool: 'Bash', command: 'git switch other' })
  expect(list()).toEqual(['#99 open wip'])
})

test('a gh pr command reads the list again', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, { list: ghListed({ number: 98, branch: 'other' }) })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.list = ghListed({ number: 98, branch: 'other' }, { number: 100, branch: 'next', isDraft: true })
  await $.tool.call({ tool: 'Bash', command: 'git status' })
  expect(list()).toEqual(['#98 open other'])

  await $.tool.call({ tool: 'Bash', command: 'gh pr create --draft --head next --fill' })
  expect(list()).toEqual(['#98 open other', '#100 draft next'])
})

test('a repository on GitLab, with no glab, lists none', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, { forBranch: NOT_GITHUB, forLink: NOT_GITHUB, list: NOT_GITHUB })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  expect(listAsks(w)).toBe(1)
  expect(list() ?? []).toEqual([])
})

test('outside a git repository the list empties, and gh is not asked for it', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, { list: ghListed({ number: 98, branch: 'other' }) })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  expect(list()).toEqual(['#98 open other'])

  w.isRepo = false
  await $.tool.call({ tool: 'PowerShell', command: 'Set-Location ..' })
  expect(list()).toEqual([])

  const asked = listAsks(w)
  await clock.advance(2 * 60_000)
  expect(listAsks(w)).toBe(asked)
})

const MR_VIEW = (target: string) => ['glab', 'mr', 'view', target, '-F', 'json']
const glabAsks = (w: World) => w.ran.filter(argv => argv[0] === 'glab').length

test('in a GitLab project, the branch\'s merge request is read with glab, with its title', async ($, on) => {
  const clock = mock.clock(on)
  const title = stored(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: glabMr('opened') })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  expect(w.ran).toContainEqual(MR_VIEW('feature'))
  expect(await badge($)).toEqual({ alt: 'Merge request, open', label: '!12', href: MR })
  expect(title()).toBe(MR_TITLE)
})

test('a draft merge request is a draft; one GitLab is merging (locked) is open', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: glabMr('opened', true) })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect((await badge($))?.alt).toBe('Merge request, draft')

  w.branch = 'other'
  w.mrForBranch = glabMr('locked', false, 13, 'other')
  await $.tool.call({ tool: 'Bash', command: 'git switch other' })
  expect(await badge($)).toMatchObject({ alt: 'Merge request, open', label: '!13' })
})

test('on GitHub, glab is never asked', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN'), mrForBranch: glabMr('opened') })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  await clock.advance(2 * 60_000)

  expect((await badge($))?.label).toBe('#97')
  expect(glabAsks(w)).toBe(0)
})

test('an open merge request is asked again every two minutes, until it is merged', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: glabMr('opened'), mrForLink: glabMr('opened') })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  const linkAsks = () => w.ran.filter(argv => argv[0] === 'glab' && argv[3] === MR).length

  await clock.advance(2 * 60_000)
  expect(linkAsks()).toBe(1)

  w.mrForLink = glabMr('merged')
  await clock.advance(2 * 60_000)
  expect((await badge($))?.alt).toBe('Merge request, merged')

  await clock.advance(10 * 60_000)
  expect(linkAsks()).toBe(2)
})

test('a glab mr command on the same branch asks the state again at once', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: glabMr('opened'), mrForLink: glabMr('opened') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  w.mrForLink = glabMr('closed')
  await $.tool.call({ tool: 'Bash', command: 'glab mr close 12' })
  expect((await badge($))?.alt).toBe('Merge request, closed')
})

test('the link git push prints is asked of glab for its state and title', async ($, on) => {
  const clock = mock.clock(on)
  const title = stored(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: NO_MR, mrForLink: glabMr('opened', true) })
  shell(on, () => `remote:\nremote: View merge request for feature:\nremote:   ${MR}\nremote:\n`)
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(await badge($)).toBeNull()

  await $.tool.call({ tool: 'PowerShell', command: 'git push -o merge_request.create -u origin feature' })
  expect(w.ran).toContainEqual(MR_VIEW(MR))
  expect((await badge($))?.alt).toBe('Merge request, draft')
  expect(title()).toBe(MR_TITLE)
})

test('a GitLab branch with no merge request shows none, and so does one left for it', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: glabMr('opened') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect((await badge($))?.label).toBe('!12')

  w.branch = 'main'
  w.mrForBranch = failed('no open merge request available for "main"')
  await $.tool.call({ tool: 'Bash', command: 'git switch main' })
  expect(await badge($)).toBeNull()
})

const MR_LIST = ['glab', 'mr', 'list', '--author', '@me', '-F', 'json']

test('in a GitLab project, the list is read with glab, without the branch\'s', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, {
    forBranch: NOT_GITHUB,
    list: NOT_GITHUB,
    mrForBranch: glabMr('opened'),
    mrList: glabListed({ iid: 12, branch: 'feature' }, { iid: 13, branch: 'other' }, { iid: 14, branch: 'wip', draft: true }),
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  expect(w.ran).toContainEqual(MR_LIST)
  expect(list()).toEqual(['#13 open other', '#14 draft wip'])
})

test('a merge request merged on GitLab leaves the list at the next refresh; glab failing keeps it', async ($, on) => {
  const clock = mock.clock(on)
  const list = others(on)
  const w = world(on, {
    forBranch: NOT_GITHUB,
    list: NOT_GITHUB,
    mrList: glabListed({ iid: 13, branch: 'other' }, { iid: 14, branch: 'wip' }),
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()
  expect(list()).toEqual(['#13 open other', '#14 open wip'])

  w.mrList = glabListed({ iid: 14, branch: 'wip' })
  await clock.advance(2 * 60_000)
  expect(list()).toEqual(['#14 open wip'])

  w.mrList = failed('dial tcp: lookup gitlab.com: no such host')
  await clock.advance(2 * 60_000)
  expect(list()).toEqual(['#14 open wip'])
})

test('on GitHub, glab is not asked for the list', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { mrList: glabListed({ iid: 13, branch: 'other' }) })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
  await clock.advance(2 * 60_000)

  expect(w.ran).not.toContainEqual(MR_LIST)
})

test('a branch named with digits alone does not take the merge request of that number', async ($, on) => {
  const clock = mock.clock(on)
  // glab reads `123` as merge request !123, of another branch.
  world(on, { branch: '123', forBranch: NOT_GITHUB, mrForBranch: glabMr('opened', false, 123, 'feature') })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  expect(await badge($)).toBeNull()
})

// A watcher outside the plugin (a node script) sees the merge, and the branch
// is left before the two-minute refresh: the badge still says open.
for (const ended of ['MERGED', 'CLOSED'] as const) {
  test(`a pull request ${ended.toLowerCase()} on GitHub while its badge said open stays two seconds once its branch is left`, async ($, on) => {
    const clock = mock.clock(on)
    const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN') })
    shell(on, () => '')
    await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
    await clock.settle()

    w.forLink = ghPr(ended)
    await clock.advance(60_000)
    expect((await badge($))?.alt).toBe('Pull request, open')

    w.branch = 'main'
    w.forBranch = NO_PR
    await $.tool.call({ tool: 'Bash', command: 'git switch main' })
    expect(await badge($)).toMatchObject({ alt: `Pull request, ${ended.toLowerCase()}`, label: '#97' })

    await clock.advance(1_999)
    expect((await badge($))?.label).toBe('#97')

    await clock.advance(1)
    expect(await badge($)).toBeNull()
  })
}

test('a pull request still open, or one gh cannot answer for, gives way at once', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.branch = 'other'
  w.forBranch = ghPr('OPEN', false, 90)
  await $.tool.call({ tool: 'Bash', command: 'git checkout other' })
  expect(w.ran).toContainEqual(['gh', 'pr', 'view', PR, '--json', 'number,url,state,isDraft,title'])
  expect((await badge($))?.label).toBe('#90')

  w.branch = 'main'
  w.forBranch = NO_PR
  w.forLink = failed('error connecting to api.github.com')
  await $.tool.call({ tool: 'Bash', command: 'git switch main' })
  expect(await badge($)).toBeNull()
})

test('a merge request merged on GitLab while its badge said open stays two seconds too', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: NOT_GITHUB, mrForBranch: glabMr('opened'), mrForLink: glabMr('opened') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  w.mrForLink = glabMr('merged')
  w.branch = 'main'
  w.mrForBranch = failed('no open merge request available for "main"')
  await $.tool.call({ tool: 'Bash', command: 'git switch main' })
  expect(await badge($)).toMatchObject({ alt: 'Merge request, merged', label: '!12' })

  await clock.advance(2_000)
  expect(await badge($)).toBeNull()
})

test('a script that switches the branch (post-merge) is seen once it is done, the merged badge staying two seconds', async ($, on) => {
  const clock = mock.clock(on)
  const w = world(on, { forBranch: ghPr('OPEN'), forLink: ghPr('OPEN') })
  shell(on, () => '')
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()

  w.forLink = ghPr('MERGED')
  w.branch = 'main'
  w.forBranch = NO_PR
  await $.tool.call({ tool: 'Bash', command: 'node scripts/post-merge.mjs 106-fix-site-footer' })
  expect((await badge($))?.alt).toBe('Pull request, open')

  await clock.settle()
  expect(await badge($)).toMatchObject({ alt: 'Pull request, merged', label: '#97' })

  await clock.advance(2_000)
  expect(await badge($)).toBeNull()
})
