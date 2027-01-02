import { preference } from './theme.js'

export function shell({ $, el, button, icon }, catalog, activate, chooseWorkspace) {
  const root = document.documentElement
  const sidebar = preference(
    'primary-sidebar',
    ['shown', 'hidden'],
    (value) => (root.dataset.sidebar = value),
  )
  $('collapse').onclick = () => sidebar('hidden')
  $('expand').onclick = () => sidebar('shown')
  $('session').onclick = () => $('roots').click()

  function toggle(id, active) {
    root.classList.toggle(id, active)
    $(id).setAttribute('aria-pressed', active)
  }
  $('zen').onclick = () => toggle('zen', !root.classList.contains('zen'))
  $('inspector').onclick = () => toggle('inspector', !root.classList.contains('inspector'))
  toggle('inspector', true)

  let panel
  let entries = { problems: [], logs: [] }
  function display(id) {
    panel = id
    $('drawer').hidden = !id
    for (const key of Object.keys(entries)) $(key).setAttribute('aria-expanded', key === id)
    if (!id) return
    const title = id === 'problems' ? 'Problems' : 'Diagnostics'
    $('drawerTitle').textContent = title + ' · ' + $('projectName').textContent
    const rows = entries[id].map((line) => el('pre', line))
    $('drawerContent').replaceChildren(
      ...(rows.length ? rows : [el('p', 'No ' + title.toLowerCase() + ' for the current query.')]),
    )
  }
  function updatePanel(problems, logs) {
    entries = { problems, logs }
    for (const [key, items] of Object.entries(entries))
      $(key).querySelector('span').textContent = items.length || ''
    display(panel)
  }
  for (const key of Object.keys(entries)) $(key).onclick = () => display(panel === key ? null : key)
  $('closeDrawer').onclick = () => display(null)

  let page = 'knowledge'
  function show(next) {
    if (page !== next) toggle('zen', false)
    page = next
    root.dataset.page = page
    for (const id of ['home', 'knowledge', 'settings']) {
      if (id === page) $(id).setAttribute('aria-current', 'page')
      else $(id).removeAttribute('aria-current')
    }
    $('preferences').hidden = $('settingsNav').hidden = page !== 'settings'
    $('startPage').hidden = page !== 'home'
    $('workbench').hidden = page !== 'knowledge'
    const heading =
      page === 'knowledge'
        ? $('workbench').querySelector('h1').textContent
        : $(page === 'home' ? 'startPage' : 'preferences').querySelector('h1').textContent
    document.title = heading + ' · Mission Control Blood'
  }
  for (const id of ['home', 'knowledge', 'settings']) $(id).onclick = () => show(id)
  $('return').onclick = $('mobileReturn').onclick = () => show('knowledge')

  // History stays in memory. Never put a query, path or session credential in a URL.
  const history = []
  let cursor = -1
  const controls = ['workspace', 'left', 'right', 'start', 'policy']
  function remember() {
    const current = history[cursor]
    current.values = controls.map((id) => $(id).value)
  }
  $('query').addEventListener('input', remember)
  $('query').addEventListener('submit', remember)
  function visit(tool, project) {
    show('knowledge')
    $('projectName').textContent = project.name
    $('crumb').textContent = project.name
    $('crumb').hidden = !document.querySelector('.workspace').hidden
    for (const item of $('projects').children) item.setAttribute('aria-pressed', item.value === project.name)
    if (history[cursor]?.tool !== tool || history[cursor]?.project !== project) {
      history.splice(++cursor, Infinity, { tool, project })
    }
    remember()
    $('back').disabled = cursor === 0
    $('forward').disabled = cursor === history.length - 1
  }
  function go(step) {
    const previous = history[cursor + step]
    if (!previous) return
    cursor += step
    $('terms').replaceChildren()
    controls.forEach((id, i) => ($(id).value = previous.values[i]))
    activate(previous.tool, previous.project.impact ? undefined : previous.project)
  }
  $('back').onclick = () => go(-1)
  $('forward').onclick = () => go(1)

  const projects = []
  const tools = []
  function entry(title, detail, glyph, action) {
    const link = button('', action, 'entry')
    const text = el('span', title)
    text.append(el('small', detail))
    link.append(icon(glyph), text)
    return link
  }
  for (const project of catalog.workspaces) {
    const action = () => {
      if (!project.impact) {
        const hasYaml = project.policies.some((p) => p.endsWith('.yaml') || p.endsWith('.yml'))
        const targetId = hasYaml ? 'policy.assess' : 'policy.check'
        const targetTool = catalog.tools.find((d) => d.tool.id === targetId)?.tool
        if (targetTool) return activate(targetTool, project)
        return $('policies').click()
      }
      $('workspace').value = project.name
      chooseWorkspace()
    }
    const count = project.roots.length
    const hasYaml = project.policies.some((p) => p.endsWith('.yaml') || p.endsWith('.yml'))
    const args = [
      project.name,
      count + (count === 1 ? ' folder' : ' folders') + ' · ' + (project.impact ? 'Impact' : hasYaml ? 'Assessments' : 'Policies'),
      'folder',
      action,
    ]
    $('projects').append(entry(...args))
    $('projects').lastChild.value = project.name
    $('homeProjects').append(entry(...args))
    projects.push({ title: project.name, detail: args[1], glyph: 'folder', run: action })
  }
  for (const { tool } of catalog.tools) {
    const open = () => activate(tool)
    tools.push({
      category: 'Workspace',
      title: tool.ui_action,
      detail: tool.id,
      glyph: 'terminal',
      run: open,
    })
    $('homeTools').append(entry(tool.ui_action, tool.description, 'terminal', open))
  }
  // Reuse the same controls as the visible shell, including their availability.
  function commands() {
    const items = []
    function control(category, title, glyph, id, shortcut, keywords) {
      const target = $(id)
      if (target.disabled) return
      items.push({ category, title, glyph, shortcut, keywords, run: () => target.click() })
    }
    control('Navigation', 'Home', 'home', 'home', '1')
    control('Navigation', 'Knowledge', 'book', 'knowledge', '5')
    control('Navigation', 'Go Back', 'back', 'back')
    control('Navigation', 'Go Forward', 'forward', 'forward')
    control('View', 'Impact', 'graph', 'impact')
    control('View', 'Policies', 'shield', 'policies')
    items.push(...tools)
    control('Workspace', 'Tool registry', 'grid', 'tools')
    control('Workspace', 'Selected folders', 'folder', 'roots')
    control('Preferences', 'Open Settings', 'settings', 'settings', '', 'appearance layout theme contrast')
    control('Preferences', 'Cycle Appearance', 'monitor', 'appearance', '', 'light dark system')
    for (const [group, label] of [
      ['schemes', 'Color Scheme'],
      ['modes', 'Appearance'],
      ['contrast', 'Contrast'],
    ]) {
      for (const option of $(group).children) {
        items.push({
          category: 'Preferences',
          title: label + ' · ' + option.textContent,
          glyph: 'settings',
          run: () => option.click(),
        })
      }
    }
    if (!$('workbench').hidden) {
      control('View', 'Toggle Zen Mode', 'fit', 'zen')
      if (!root.classList.contains('zen')) {
        control('View', 'Toggle Inspector', 'inspector', 'inspector')
        if (matchMedia('(min-width:1101px)').matches)
          control(
            'View',
            'Toggle Primary Sidebar',
            'panel',
            root.dataset.sidebar === 'hidden' ? 'expand' : 'collapse',
          )
        if (matchMedia('(min-width:761px)').matches) {
          control('Diagnostics', 'Toggle Problems', 'alert', 'problems')
          control('Diagnostics', 'Toggle Diagnostics', 'pulse', 'logs')
        }
      }
      if (!$('result').hidden) {
        control('View', 'Show Graph', 'graph', 'graph')
        control('View', 'Show List', 'list', 'list')
      }
      if (!$('json').hidden) {
        control('Workspace', 'View JSON', 'code', 'json')
        control('Workspace', 'Copy CLI', 'terminal', 'copy')
      }
    }
    return items
  }

  const palette = commandPalette({ $, el, icon }, projects, commands, () => show('knowledge'))
  document.addEventListener('keydown', (event) => {
    if (event.isComposing || document.querySelector('dialog[open]')) return
    const shortcut = event.key.toLowerCase() === (event.shiftKey ? 'p' : 'k')
    if ((event.ctrlKey || event.metaKey) && !event.altKey && shortcut) {
      event.preventDefault()
      if (!event.repeat) palette.open()
      return
    }
    if (event.key === 'Escape') {
      if (page === 'settings') show('knowledge')
      else if (root.classList.contains('zen')) toggle('zen', false)
      else display(null)
    }
    if (event.target.matches('input,select,textarea') || event.altKey || event.ctrlKey || event.metaKey)
      return
    if (event.key === '1') show('home')
    if (event.key === '5') show('knowledge')
  })
  return { visit, updatePanel, setTargets: palette.setTargets }
}

// Keep DOM focus in the combobox. Only the active descendant moves through the results.
function commandPalette({ $, el, icon }, projects, commands, revealWorkspace) {
  const dialog = $('palette')
  const field = $('paletteField')
  const list = $('paletteList')
  const modes = $('paletteModes')
  const mac = navigator.platform.includes('Mac')
  const modifier = mac ? 'Meta' : 'Control'
  $('find').querySelector('kbd').textContent = mac ? '⌘K' : 'Ctrl K'
  for (const trigger of [$('find'), $('quickFind')]) {
    trigger.title = 'Command palette (' + (mac ? '⌘K or ⌘⇧P' : 'Ctrl+K or Ctrl+Shift+P') + ')'
    trigger.setAttribute('aria-keyshortcuts', modifier + '+k ' + modifier + '+Shift+p')
    trigger.onclick = open
  }
  $('dismissPalette').onclick = () => dialog.close()
  dialog.onclose = () => {
    if (dialog.open) return
    field.value = ''
    list.replaceChildren()
    options = []
  }
  let targets = []
  let scope
  let options
  let active

  function open() {
    field.value = ''
    dialog.showModal()
    field.focus()
    search()
  }
  function setTargets(items, prefix = '#') {
    targets = items
    scope = prefix
    if (dialog.open) search()
  }
  function select(index, scroll = true) {
    if (!options.length) return
    options[active]?.row.setAttribute('aria-selected', 'false')
    active = (index + options.length) % options.length
    const { row } = options[active]
    row.setAttribute('aria-selected', 'true')
    field.setAttribute('aria-activedescendant', row.id)
    if (scroll) row.scrollIntoView({ block: 'nearest' })
  }
  function choose(index) {
    if (!options[index]) return
    const { run, target } = options[index]
    dialog.close()
    if (target) revealWorkspace()
    run()
  }
  function search() {
    const query = field.value.trim().toLowerCase()
    const prefix = query.match(/^[>@#]/)?.[0]
    let term = prefix ? query.slice(1).trim() : query
    let mode = prefix
    const scoped = prefix === '@' || prefix === '#'
    let actions = commands()
    if (!scoped) {
      const head = term.split(':', 1)[0].trim()
      const aliases = { pref: 'preferences', nav: 'navigation', diag: 'diagnostics', project: 'workspace' }
      const category = aliases[head] ?? head
      if (term.includes(':') && actions.some((item) => item.category.toLowerCase() === category)) {
        mode = category + ':'
        term = term.slice(term.indexOf(':') + 1).trim()
        actions = actions.filter((item) => item.category.toLowerCase() === category)
      }
    }
    for (const chip of modes.children) chip.setAttribute('aria-pressed', chip.value.toLowerCase() === mode)
    const words = term.split(/\s+/)
    list.replaceChildren()
    field.removeAttribute('aria-activedescendant')
    options = []
    active = -1
    function group(name, items) {
      const section = el('div', '', items === projects ? 'paletteProjects' : '')
      section.setAttribute('role', 'group')
      section.setAttribute('aria-label', name)
      section.append(el('div', name, 'paletteHeading'))
      for (const item of items) {
        const { title, detail, glyph, category, keywords, shortcut, run } = item
        const text = [category, title, detail, keywords].join(' ').toLowerCase()
        if (!words.every((word) => text.includes(word))) continue
        const index = options.length
        const row = el('div', '', 'paletteOption')
        row.id = 'paletteOption-' + index
        row.setAttribute('role', 'option')
        row.setAttribute('aria-selected', 'false')
        row.append(icon(glyph))
        const label = el('span')
        if (category) label.append(el('strong', category + ':'), ' ')
        label.append(title)
        if (detail) label.append(el('small', detail))
        row.append(label)
        if (shortcut) row.append(el('kbd', shortcut))
        row.onmousemove = (event) => {
          if (event.movementX || event.movementY) select(index, false)
        }
        row.onclick = () => choose(index)
        options.push({ row, run, target: scoped })
        section.append(row)
      }
      if (section.children.length > 1) list.append(section)
    }
    if (!mode) group('Projects', projects)
    if (!scoped) group('Commands', actions)
    else if (mode === scope) group(mode === '@' ? 'Symbols & Concepts' : 'Documents', targets)
    $('paletteEmpty').textContent = options.length
      ? ''
      : mode === '@'
        ? 'No symbols found. Search terms in an Impact result.'
        : mode === '#'
          ? 'No documents found. Search documents in policy findings.'
          : 'No command found.'
    list.scrollTop = 0
    select(0)
  }
  field.oninput = search
  field.onkeydown = (event) => {
    if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) choose(active)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      select(active + (event.key === 'ArrowDown' ? 1 : -1))
    }
  }
  list.onmousedown = (event) => event.preventDefault()
  for (const chip of modes.children) {
    chip.onclick = () => {
      field.value = chip.getAttribute('aria-pressed') === 'true' ? '' : chip.value + ' '
      field.focus()
      search()
    }
  }
  return { open, setTargets }
}
