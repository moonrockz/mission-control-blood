import { preference } from './theme.js'

export function shell({ $, el, button, icon, modal }, catalog, activate, chooseWorkspace) {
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
    activate(previous.tool)
  }
  $('back').onclick = () => go(-1)
  $('forward').onclick = () => go(1)

  const commands = []
  function entry(title, detail, glyph, action) {
    const link = button('', action, 'entry')
    const text = el('span', title)
    text.append(el('small', detail))
    link.append(icon(glyph), text)
    return link
  }
  for (const project of catalog.workspaces) {
    const action = () => {
      if (!project.impact) return $('policies').click()
      $('workspace').value = project.name
      chooseWorkspace()
    }
    const count = project.roots.length
    const args = [
      project.name,
      count + (count === 1 ? ' folder' : ' folders') + ' · ' + (project.impact ? 'Impact' : 'Policies'),
      'folder',
      action,
    ]
    $('projects').append(entry(...args))
    $('projects').lastChild.value = project.name
    $('homeProjects').append(entry(...args))
    commands.push(args)
  }
  for (const { tool } of catalog.tools) {
    const open = () => activate(tool)
    commands.push([tool.ui_action, tool.id, 'terminal', open])
    $('homeTools').append(entry(tool.ui_action, tool.description, 'terminal', open))
  }
  commands.push(
    ['Tool registry', 'Inspect command contracts', 'grid', () => $('tools').click()],
    ['Appearance & Layout', 'Settings', 'settings', () => show('settings')],
  )
  function find() {
    const input = el('input')
    input.placeholder = 'Find a project, tool or setting…'
    input.setAttribute('aria-label', 'Find')
    const results = el('div', '', 'matches')
    function search() {
      results.replaceChildren()
      for (const [title, detail, glyph, open] of commands) {
        if (!(title + ' ' + detail).toLowerCase().includes(input.value.trim().toLowerCase())) continue
        results.append(
          entry(title, detail, glyph, () => {
            $('close').click()
            open()
          }),
        )
      }
      if (!results.children.length) results.append(el('p', 'No matches.'))
    }
    input.oninput = search
    input.onkeydown = (event) => {
      const first = results.querySelector('button')
      if (event.key === 'Enter') {
        // Closing a dialog restores focus. Do not also activate the restored button.
        event.preventDefault()
        first?.click()
      }
      if (event.key === 'ArrowDown') first?.focus()
    }
    results.onkeydown = (event) => {
      if (event.key === 'ArrowDown') event.target.nextElementSibling?.focus()
      if (event.key === 'ArrowUp') (event.target.previousElementSibling ?? input).focus()
    }
    search()
    modal('Find', input, results)
    input.focus()
  }
  $('find').onclick = $('quickFind').onclick = find
  if (!navigator.platform.includes('Mac')) document.querySelector('kbd').textContent = 'Ctrl K'
  document.addEventListener('keydown', (event) => {
    if (document.querySelector('dialog').open) return
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      find()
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
  return { visit, updatePanel }
}
