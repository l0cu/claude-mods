import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On, ProcessRunResult } from 'claude-code'

// The badge as the desktop draws it at the right of the prompt's footer: what
// its icon says, its number and where it links; null when it draws none.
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

async function badge($: Engine) {
  const ui = await $.ui.mount({ plugin: 'pr-status', surface: 'desktop', component: 'SessionMode', props: { modes: [] } })
  const link = await ui.find({ type: 'Link' })
  const icon = await ui.find({ type: 'Svg' })
  const text = await ui.find({ type: 'Text', text: /^[#!]\d+$/ })
  await ui.unmount()

  return link ? { alt: String(icon?.props.alt), label: text?.text, href: String(link.props.href) } : null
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
const NO_PR = failed('no pull requests found for branch "main"')
const NOT_GITHUB = failed('none of the git remotes configured for this repository point to a known GitHub host')

// The world beneath the plugin: the folder's branch, what `gh pr view` answers
// (for the branch, or for one pull request by its link), and the commands run.
type World = { branch: string; forBranch: ProcessRunResult; forLink: ProcessRunResult; ran: string[][] }

function world(on: On, initial: Partial<World> = {}): World {
  const w: World = { branch: 'feature', forBranch: NO_PR, forLink: NO_PR, ran: [], ...initial }

  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', (_, e) => {
    w.ran.push([...e.argv])
    const [cmd, sub, , target] = e.argv

    if (cmd === 'git' && sub === 'branch') {
      return { value: ok(`${w.branch}\n`) }
    }

    if (cmd === 'gh') {
      return { value: target?.startsWith('https://') ? w.forLink : w.forBranch }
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

  // A command that names no git, gh or folder change asks nothing.
  const asked = w.ran.length
  await $.tool.call({ tool: 'Bash', command: 'ls -la' })
  expect(w.ran.length).toBe(asked)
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
