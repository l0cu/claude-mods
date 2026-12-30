import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On } from 'claude-code'

const PR = 'https://github.com/l0cu/claude-mods/pull/97'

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

const FOOTER = (modes: string[]) => ({ plugin: 'pr-status', component: 'SessionMode', props: { modes } }) as const

const TITLE = 'pr-status: the badge shows the title'

// A session on branch `feature`, whose pull request gh answers in `state`,
// with `title` (none when null).
async function start($: Engine, on: On, state: string, isDraft = false, title: string | null = TITLE) {
  const clock = mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', (_, e) => ({
    value: {
      exitCode: 0,
      stdout: e.argv[0] === 'git' ? 'feature\n' : JSON.stringify({ number: 97, url: PR, state, isDraft, title }),
      stderr: '',
      isStdoutTruncated: false,
      isStderrTruncated: false,
    },
  }))
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
}

// The surfaces that draw the pull requests in the band above the prompt.
const BAND_SURFACES = ['vscode', 'desktop', 'mobile'] as const

test('VS Code, desktop and mobile: a row of the band above the prompt, its icon beside the link', async ($, on) => {
  await start($, on, 'OPEN')

  for (const surface of BAND_SURFACES) {
    const ui = await $.ui.mount({ ...BAND, surface })
    const icon = await ui.find({ type: 'Svg' })
    expect(icon?.props.alt).toBe('Pull request, open')
    expect(String(icon?.props.source)).toContain('fill="#1f883d"')
    const link = await ui.find({ type: 'Link' })
    expect(link?.props.href).toBe(PR)
    // The title opens the pull request too, not the number alone.
    expect(link?.text).toContain(`#97 ${TITLE}`)
    // One Text for the whole row, so the number and the title share a line.
    const texts = await ui.findAll({ type: 'Text' })
    expect(texts.map(text => text.props.wrap)).toEqual(['truncate-end'])
    // The icon's row never wraps, or VS Code moves a long title below the icon.
    const boxes = await ui.findAll({ type: 'Box' })
    expect(boxes.map(box => [box.props.flexDirection, box.props.flexWrap])).toEqual([
      ['column', undefined],
      ['row', 'nowrap'],
    ])
    await ui.unmount()

    expect((await drawn($, { ...BAND, surface })).texts).toEqual([`#97 ${TITLE}`])
  }
})

test('the band is left to a survey, and on the terminal to the footer', async ($, on) => {
  await start($, on, 'OPEN')

  const draws = async (surface: 'vscode' | 'desktop' | 'mobile' | 'terminal', hasSurvey: boolean) => {
    try {
      const ui = await $.ui.mount({ ...BAND, surface, props: { ...BAND.props, hasSurvey } })
      const link = await ui.find({ type: 'Link' })
      await ui.unmount()

      return link !== undefined
    } catch {
      return false
    }
  }

  expect(await draws('vscode', false)).toBe(true)
  expect(await draws('vscode', true)).toBe(false)
  expect(await draws('desktop', false)).toBe(true)
  expect(await draws('desktop', true)).toBe(false)
  expect(await draws('mobile', false)).toBe(true)
  expect(await draws('mobile', true)).toBe(false)
  expect(await draws('terminal', false)).toBe(false)
})

test('each state has its own icon and colour', async ($, on) => {
  const states = [
    ['OPEN', true, 'draft', '#6e7781'],
    ['MERGED', false, 'merged', '#8250df'],
    ['CLOSED', false, 'closed', '#cf222e'],
  ] as const
  let at = 0
  on('process.run', (_, e) => {
    const [state, isDraft] = states[at] ?? states[0]
    return {
      value: {
        exitCode: 0,
        stdout: e.argv[0] === 'git' ? 'feature\n' : JSON.stringify({ number: 97, url: PR, state, isDraft }),
        stderr: '',
        isStdoutTruncated: false,
        isStderrTruncated: false,
      },
    }
  })
  on('tool.call', () => ({ result: {}, text: '' }))
  const clock = mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.settle()

  for (const [, , name, color] of states) {
    const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
    const icon = await ui.find({ type: 'Svg' })
    expect(icon?.props.alt).toBe(`Pull request, ${name}`)
    expect(String(icon?.props.source)).toContain(`fill="${color}"`)
    await ui.unmount()

    at += 1
    await $.tool.call({ tool: 'Bash', command: 'gh pr view' })
  }
})

test('terminal: at the right of the footer, after the modes, which stay', async ($, on) => {
  await start($, on, 'MERGED')

  const withModes = await $.ui.mount({ ...FOOTER(['focus']), surface: 'terminal' })
  expect((await withModes.find({ type: 'Text', text: '·' }))?.text).toBe('·')
  expect((await withModes.find({ type: 'Link' }))?.props.href).toBe(PR)
  await withModes.unmount()

  // The terminal draws no SVG: the number takes the state's colour.
  const terminal = await $.ui.mount({ ...FOOTER([]), surface: 'terminal' })
  expect(await terminal.find({ type: 'Svg' })).toBeUndefined()
  expect(await terminal.find({ type: 'Text', text: '·' })).toBeUndefined()
  const label = await terminal.find({ type: 'Text', text: '#97' })
  expect(label?.props.color).toBe('#8250df')
  expect((await terminal.find({ type: 'Link' }))?.props.href).toBe(PR)
  await terminal.unmount()
})

test('desktop: the footer is left as it was, with no pull request', async ($, on) => {
  // The engine's own footer, under the plugin's hook.
  on('ui.render', { component: 'SessionMode' }, ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>{e.props.modes.join(' & ')}</Text>
  })
  await startWith($, on, [98, 99])

  const footer = await drawn($, { ...FOOTER(['focus', 'memory paused']), surface: 'desktop' })
  expect(footer.links).toEqual([])
  expect(footer.icons).toEqual([])
  expect(footer.texts).toEqual(['focus & memory paused'])
})

test('the title follows the number, cut to 40 columns in the footer', async ($, on) => {
  const long = 'pr-status: a title much longer than the footer can hold beside the modes'
  await start($, on, 'OPEN', false, long)

  const ui = await $.ui.mount({ ...FOOTER(['focus']), surface: 'terminal' })
  const title = await ui.find({ type: 'Text', text: 'pr-status: a title' })
  expect(title?.text).toBe(' pr-status: a title much longer than the…')
  expect(Array.from(title?.text.trim() ?? '').length).toBe(40)
  expect((await ui.find({ type: 'Text', text: '·' }))?.text).toBe('·')
  await ui.unmount()

  // The band takes the whole title, and cuts it at the row's end.
  for (const surface of BAND_SURFACES) {
    const band = await $.ui.mount({ ...BAND, surface })
    expect((await band.find({ type: 'Text', text: long }))?.props.wrap).toBe('truncate-end')
    await band.unmount()
  }
})

test('with no title, the number alone', async ($, on) => {
  await start($, on, 'OPEN', false, null)

  for (const [surface, site] of [
    ['vscode', BAND],
    ['desktop', BAND],
    ['mobile', BAND],
    ['terminal', FOOTER([])],
  ] as const) {
    expect((await drawn($, { ...site, surface })).texts).toEqual(['#97'])
  }
})

test('the footer counts columns: a wide letter or an emoji takes two, a combining mark none', async ($, on) => {
  const titles = ['漢'.repeat(30), '🎉'.repeat(25), 'é'.normalize('NFD').repeat(39)]
  let at = 0
  on('process.run', (_, e) => ({
    value: {
      exitCode: 0,
      stdout: e.argv[0] === 'git' ? 'feature\n' : JSON.stringify({ number: 97, url: PR, state: 'OPEN', isDraft: false, title: titles[at] }),
      stderr: '',
      isStdoutTruncated: false,
      isStderrTruncated: false,
    },
  }))
  on('tool.call', () => ({ result: {}, text: '' }))
  const clock = mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.settle()

  const shown = async () => {
    const ui = await $.ui.mount({ ...FOOTER([]), surface: 'terminal' })
    const texts = await ui.findAll({ type: 'Text' })
    await ui.unmount()

    return texts[1]?.text
  }

  // Nineteen wide letters (38 columns) and the ellipsis.
  expect(await shown()).toBe(` ${'漢'.repeat(19)}…`)

  at = 1
  await $.tool.call({ tool: 'Bash', command: 'gh pr view' })
  expect(await shown()).toBe(` ${'🎉'.repeat(19)}…`)

  // 39 letters, each with its accent as a mark of its own: 39 columns, not cut.
  at = 2
  await $.tool.call({ tool: 'Bash', command: 'gh pr view' })
  expect(await shown()).toBe(` ${titles[2]}`)
})

// A session on branch `feature`, whose pull request #97 is open with its
// title (none when `hasOwn` is false), and the user's other pull requests as
// `gh pr list` lists them: open, or a draft when its number is odd.
async function startWith($: Engine, on: On, others: number[], hasOwn = true) {
  const clock = mock.clock(on)
  const answer = (exitCode: number, stdout: string, stderr = '') => ({
    value: { exitCode, stdout, stderr, isStdoutTruncated: false, isStderrTruncated: false },
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', (_, e) => {
    if (e.argv[0] === 'git') {
      return answer(0, 'feature\n')
    }

    if (e.argv[2] === 'list') {
      const listed = others.map(number => ({
        headRefName: `branch-${number}`,
        isDraft: number % 2 === 1,
        number,
        state: 'OPEN',
        title: `pull request ${number}`,
        url: `https://github.com/l0cu/claude-mods/pull/${number}`,
      }))

      return answer(0, JSON.stringify(listed))
    }

    return hasOwn
      ? answer(0, JSON.stringify({ number: 97, url: PR, state: 'OPEN', isDraft: false, title: TITLE }))
      : answer(1, '', 'no pull requests found for branch "feature"')
  })
  await $.session.start({ cwd: '/', surface: 'vscode', isInteractive: true })
  await clock.settle()
}

const pull = (number: number) => `https://github.com/l0cu/claude-mods/pull/${number}`

// What a mounted site draws: where each link goes, what each icon says, and
// each text with its colour. The test's text of a Text counts the address of a
// link inside it, which no surface draws there: it is left out.
async function drawn($: Engine, site: Parameters<Engine['ui']['mount']>[0]) {
  const ui = await $.ui.mount(site)
  const links = (await ui.findAll({ type: 'Link' })).map(link => String(link.props.href))
  const icons = (await ui.findAll({ type: 'Svg' })).map(icon => String(icon.props.alt))
  const texts = (await ui.findAll({ type: 'Text' })).map(text =>
    links.reduce((shown, href) => shown.replace(href, ''), text.text),
  )
  const colors = (await ui.findAll({ type: 'Text' })).map(text => text.props.color)
  await ui.unmount()

  return { links, icons, texts, colors }
}

test('terminal: the others\' numbers in their state\'s colour, with no icon', async ($, on) => {
  await startWith($, on, [98, 99])

  const footer = await drawn($, { ...FOOTER([]), surface: 'terminal' })
  expect(footer.icons).toEqual([])
  expect(footer.links).toEqual([PR, pull(98), pull(99)])
  expect(footer.texts).toEqual(['#97', ` ${TITLE}`, '#98', '#99'])
  expect(footer.colors).toEqual(['#1f883d', undefined, '#1f883d', '#6e7781'])

  const withModes = await drawn($, { ...FOOTER(['focus']), surface: 'terminal' })
  expect(withModes.texts).toEqual(['·', '#97', ` ${TITLE}`, '#98', '#99'])
})

test('VS Code, desktop and mobile: a row of the band for each pull request, each with its title', async ($, on) => {
  await startWith($, on, [98, 99])

  for (const surface of BAND_SURFACES) {
    const band = await drawn($, { ...BAND, surface })
    expect(band.links).toEqual([PR, pull(98), pull(99)])
    expect(band.icons).toEqual(['Pull request, open', 'Pull request, open', 'Pull request, draft'])
    expect(band.texts).toEqual([`#97 ${TITLE}`, '#98 pull request 98', '#99 pull request 99'])
  }
})

test('with no pull request on the branch, the others alone', async ($, on) => {
  await startWith($, on, [98], false)

  const footer = await drawn($, { ...FOOTER(['focus']), surface: 'terminal' })
  expect(footer.links).toEqual([pull(98)])
  expect(footer.texts).toEqual(['·', '#98'])

  for (const surface of BAND_SURFACES) {
    const band = await drawn($, { ...BAND, surface })
    expect(band.links).toEqual([pull(98)])
    expect(band.texts).toEqual(['#98 pull request 98'])
  }
})

test('at most five others, then +N for the rest', async ($, on) => {
  await startWith($, on, [90, 91, 92, 93, 94, 95, 96, 98])

  for (const [surface, site] of [
    ['desktop', BAND],
    ['mobile', BAND],
    ['terminal', FOOTER([])],
    ['vscode', BAND],
  ] as const) {
    const shown = await drawn($, { ...site, surface })
    expect(shown.links).toEqual([PR, pull(90), pull(91), pull(92), pull(93), pull(94)])
    expect(shown.texts.at(-1)).toBe('+3')
  }
})

test('GitLab: the branch\'s merge request with its title, then the others as !number', async ($, on) => {
  const clock = mock.clock(on)
  const mr = (iid: number) => `https://gitlab.com/group/repo/-/merge_requests/${iid}`
  const json = (iid: number, branch: string, draft = false) => ({
    iid,
    state: 'opened',
    draft,
    title: `merge request ${iid}`,
    source_branch: branch,
    web_url: mr(iid),
  })
  const answer = (exitCode: number, stdout: string, stderr = '') => ({
    value: { exitCode, stdout, stderr, isStdoutTruncated: false, isStderrTruncated: false },
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('process.run', (_, e) => {
    const [cmd, , verb] = e.argv

    if (cmd === 'git') {
      return answer(0, 'feature\n')
    }

    if (cmd === 'glab' && verb === 'list') {
      return answer(0, JSON.stringify([json(12, 'feature'), json(13, 'other'), json(14, 'wip', true)]))
    }

    if (cmd === 'glab') {
      return answer(0, JSON.stringify(json(12, 'feature')))
    }

    return answer(1, '', 'none of the git remotes configured for this repository point to a known GitHub host')
  })
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await clock.settle()

  const footer = await drawn($, { ...FOOTER([]), surface: 'terminal' })
  expect(footer.links).toEqual([mr(12), mr(13), mr(14)])
  expect(footer.texts).toEqual(['!12', ' merge request 12', '!13', '!14'])

  for (const surface of BAND_SURFACES) {
    const band = await drawn($, { ...BAND, surface })
    expect(band.links).toEqual([mr(12), mr(13), mr(14)])
    expect(band.icons).toEqual(['Merge request, open', 'Merge request, open', 'Merge request, draft'])
    expect(band.texts).toEqual(['!12 merge request 12', '!13 merge request 13', '!14 merge request 14'])
  }
})
