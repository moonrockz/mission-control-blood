const $ = (id) => document.getElementById(id)
const icons = {
  folder: 'M3 6V4h7l2 3h9v13H3V6Zm0 4h18',
  down: 'm6 9 6 6 6-6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  graph: 'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3V6h3M12 12v6h3',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  swap: 'M3 8h18l-4-4M21 16H3l4 4',
  compare: 'M3 6h4c6 0 4 12 10 12h4m-4-4 4 4-4 4M3 18h4l2-2m6-9 2-1h4l-4-4m4 4-4 4',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  terminal: 'm4 5 7 7-7 7m9 0h8',
  code: 'm7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  play: 'M6 4v16l13-8z',
  fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  copy: 'M9 9h12v12H9zM15 6V3H3v12h3',
  file: 'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6M9 17h4',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  x: 'm6 6 12 12M18 6 6 18',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
}
const el = (tag, text = '', cls = '') => {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = text
  return node
}
function icon(name) {
  const node = el('i')
  node.setAttribute('aria-hidden', 'true')
  // Only the static icon vocabulary is markup. All knowledge and tool data is text.
  node.innerHTML = `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
  return node
}
for (const i of document.querySelectorAll('[data-icon]')) i.replaceWith(icon(i.dataset.icon))

function button(text, click, cls = '') {
  const b = el('button', text, cls)
  b.onclick = click
  return b
}
function modal(title, ...children) {
  $('dialogTitle').textContent = title
  $('content').replaceChildren(...children)
  document.querySelector('dialog').showModal()
}
$('close').onclick = () => document.querySelector('dialog').close()
const pretty = (data) => el('pre', JSON.stringify(data, null, 2))
function fold(title, data) {
  const details = el('details')
  details.append(el('summary', title), pretty(data))
  return details
}
let timer
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    clearTimeout(timer)
    $('toast').textContent = 'Copied to clipboard'
    $('toast').hidden = false
    timer = setTimeout(() => ($('toast').hidden = true), 1800)
  } catch {
    modal('Copy text', el('pre', text))
  }
}

const token = location.hash.slice(1)
async function api(path, payload) {
  const headers = { Authorization: 'Bearer ' + token }
  if (payload) headers['Content-Type'] = 'application/json'
  const response = await fetch('/api/' + path, {
    method: payload ? 'POST' : 'GET',
    headers,
    body: JSON.stringify(payload),
  })
  if (response.status === 403)
    throw Error('Access denied. Open the full session URL printed by mission_control ui.')
  if (!response.ok) {
    const problem = await response.json()
    throw Error(problem.code + ' · ' + problem.message)
  }
  return response.json()
}

let catalog,
  workspace,
  tool,
  result,
  revision = 0
const compare = () => tool.id === 'impact.compare'
const inputs = ['left', 'right', 'start']
const payload = () => ({
  roots: workspace.roots,
  ...(compare() ? { left: $('left').value, right: $('right').value } : { start: $('start').value }),
})
function command() {
  const q = payload()
  const terms = compare() ? [q.left, q.right] : [q.start]
  // A tool call also covers literal labels that look like reserved flags.
  const quote = (s) => "'" + s.replaceAll("'", "'\\''") + "'"
  if ([...q.roots, ...terms].some((a) => a === '--json' || a === '--with')) {
    return `./mission_control tool call ${tool.id} --json-arg ${quote(JSON.stringify(q))}`
  }
  const roots = q.roots.map(quote).join(' --with ')
  return ['./mission_control', tool.cli, roots, ...terms.map(quote), '--json'].join(' ')
}

function showRegistry() {
  modal(
    'Tool registry',
    ...catalog.tools.map((desc) => {
      const t = desc.tool
      const section = el('section')
      section.append(
        el('h3', t.ui_action),
        el('code', t.id + '  v' + t.version),
        el('p', t.description),
        el('p', desc.validation),
        el('p', [t.effect, t.scope, t.exposure].join(' · ')),
        fold('Contract and schemas', desc),
        button(
          'Open ' + t.ui_action,
          () => {
            document.querySelector('dialog').close()
            activate(t)
          },
          'primary',
        ),
      )
      return section
    }),
  )
}

function chooseWorkspace() {
  workspace = catalog.workspaces[$('workspace').selectedIndex]
  $('rootCount').textContent = workspace.roots.length === 1 ? '1 folder' : workspace.roots.length + ' folders'
  $('terms').replaceChildren()
  for (const id of inputs) $(id).value = workspace[id]
  activate(tool)
}
function activate(next) {
  tool = next
  for (const b of $('actions').children) b.setAttribute('aria-pressed', b.dataset.tool === tool.id)
  for (const id of inputs) {
    $(id).disabled = (id === 'start') === compare()
    $(id).parentElement.hidden = $(id).disabled
  }
  $('swap').hidden = !compare()
  $('run').querySelector('span').textContent = compare() ? 'Compare' : 'Explain'
  $('mapTitle').textContent = compare() ? 'Impact map' : 'Dependency map'
  if ($('query').checkValidity()) run()
  else clear('Enter ' + (compare() ? 'two terms' : 'a term') + ' from the selected folders to begin.')
}
function clear(message, error = false) {
  revision++
  $('run').disabled = false
  $('message').textContent = message
  $('message').className = error ? 'error' : ''
  $('message').hidden = false
  $('result').hidden = $('json').hidden = true
  $('summary').textContent = ''
}
async function run() {
  clear('Reading selected folders…')
  const current = revision
  $('run').disabled = true
  try {
    const data = await api('call/' + tool.id, payload())
    if (revision !== current) return
    result = data
    $('result').hidden = $('json').hidden = false
    $('message').hidden = true
    render()
    $('run').disabled = false
  } catch (error) {
    if (revision === current) clear(error.message, true)
  }
}

// Keep every reported path for the inspector, even when the map merges nodes by IRI.
function model(data) {
  const nodes = new Map(),
    edges = new Map()
  function add(term, depth, side) {
    if (!nodes.has(term.iri)) nodes.set(term.iri, { term, depth, side, paths: [] })
    return nodes.get(term.iri)
  }
  function connect(from, to, side) {
    const key = JSON.stringify([from.term.iri, to.term.iri])
    if (edges.has(key) && edges.get(key).side !== side) side = 'both'
    edges.set(key, { from, to, side })
  }
  if (compare()) {
    const sameRoot = data[0].root.iri === data[1].root.iri
    for (const [index, report] of data.entries()) {
      const side = index ? 'b' : 'a'
      const root = add(report.root, 0, side)
      // A selected term may already have an incoming path from the other root.
      root.side = sameRoot ? 'both' : side
      root.root = true
      root.depth = 0
      for (const effect of report.effects) {
        const path = effect.path
        const node = add(path.at(-1).subject, path.length, effect.shared ? 'both' : side)
        node.paths.push({ side, root, path })
        if (!node.root) node.depth = Math.max(node.depth, path.length)
        connect(path.length === 1 ? root : nodes.get(path.at(-2).subject.iri), node, side)
      }
    }
  } else {
    const depths = new Map([[data[0].term.iri, 0]])
    for (const entry of data) {
      const node = add(entry.term, depths.get(entry.term.iri), 'both')
      node.entry = entry
      node.root = node.depth === 0
      for (const dep of entry.dependencies) {
        if (!depths.has(dep.value)) depths.set(dep.value, node.depth + 1)
      }
    }
    for (const node of nodes.values()) {
      for (const dep of node.entry.dependencies) connect(node, nodes.get(dep.value), 'both')
    }
  }
  return { nodes, edges: [...edges.values()] }
}
let nodes,
  edges,
  selected,
  scale = 1
const label = (node) => {
  if (!compare()) return node.root ? 'Selected term' : 'Prerequisite'
  if (node.root) return node.side === 'both' ? 'Both terms' : 'Term ' + node.side.toUpperCase()
  return node.side === 'both' ? 'Shared' : node.side.toUpperCase() + ' only'
}
function render() {
  ;({ nodes, edges } = model(result))
  const values = [...nodes.values()]
  selected = (compare() && values.find((n) => n.side === 'both' && !n.root)) || values[0]
  // Use the IRI as the value when a label could name multiple resources.
  const labels = new Set()
  const repeated = new Set()
  for (const { term } of values) {
    if (labels.has(term.label)) repeated.add(term.label)
    labels.add(term.label)
  }
  $('terms').replaceChildren(
    ...values.map(({ term }) =>
      repeated.has(term.label) ? new Option(term.label, term.iri) : new Option(term.iri, term.label),
    ),
  )
  $('summary').textContent = [
    tool.id + ' v' + tool.version,
    values.length + (values.length === 1 ? ' term' : ' terms'),
    tool.effect,
  ].join('  ·  ')
  $('legend').replaceChildren(
    ...(compare()
      ? ['A only', 'B only', 'Shared'].map((s, i) => el('span', s, ['a', 'b', 'both'][i]))
      : [el('span', 'Arrows point to prerequisites', 'both')]),
  )
  $('rows').replaceChildren(
    ...values.map((node) => {
      const row = button(node.term.label, () => inspect(node), 'item ' + node.side)
      row.title = node.term.iri
      row.append(el('span', label(node)))
      node.row = row
      return row
    }),
  )
  scale = 1
  setView(values.length <= 50 && window.innerWidth > 720)
  select(selected)
}

function setView(graph) {
  $('canvas').hidden = $('zoom').hidden = !graph
  $('rows').hidden = graph
  $('graph').setAttribute('aria-pressed', graph)
  $('list').setAttribute('aria-pressed', !graph)
  if (graph) draw()
  else $('rows').scrollTop = 0
}
let drawnWidth, drawnHeight
function draw() {
  const canvas = $('canvas')
  if (!nodes || !canvas.clientWidth) return
  drawnWidth = canvas.clientWidth
  drawnHeight = canvas.clientHeight
  const stage = el('div')
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'wires')
  stage.append(svg)
  canvas.replaceChildren(stage)
  const layers = []
  for (const node of nodes.values()) {
    const b = button(node.term.label, () => inspect(node), 'node ' + node.side)
    b.title = node.term.iri
    b.setAttribute('aria-pressed', node === selected)
    const tag = el('small', label(node))
    tag.prepend(icon(node.root ? 'graph' : node.side === 'both' ? 'layers' : 'file'))
    b.prepend(tag)
    stage.append(b)
    node.card = b
    ;(layers[node.depth] ??= []).push(node)
  }
  // A term can be both a starting point and a dependent. Its old layer may now be empty.
  const columns = layers.filter(Boolean)
  const gap = 67,
    pad = 32
  const width = Math.min(220, Math.max(182, (canvas.clientWidth - 2 * pad + gap) / columns.length - gap))
  for (const n of nodes.values()) n.card.style.width = width + 'px'
  const heights = columns.map((col) => col.reduce((sum, n) => sum + n.card.offsetHeight + 48, 0) - 48)
  const w = columns.length * (width + gap) - gap + 2 * pad
  const h = Math.max(...heights) + 2 * pad
  const fit = Math.min(1, Math.max(0.72, Math.min(canvas.clientWidth / w, canvas.clientHeight / h)))
  const size = fit * scale
  const fullWidth = Math.max(canvas.clientWidth / size, w)
  const fullHeight = Math.max(canvas.clientHeight / size, h)
  stage.style.width = fullWidth + 'px'
  stage.style.height = fullHeight + 'px'
  stage.style.zoom = size
  svg.setAttribute('width', fullWidth)
  svg.setAttribute('height', fullHeight)
  columns.forEach((col, i) => {
    const order = { a: 0, both: 1, b: 2 }
    col.sort((a, b) => order[a.side] - order[b.side])
    const spacing = (fullHeight - heights[i]) / (col.length + 1)
    const paired = col.length === 2 && col.every((n) => n.card.offsetHeight <= fullHeight * 0.4)
    let top = spacing
    for (const node of col) {
      const x = (fullWidth - w) / 2 + pad + i * (width + gap)
      node.card.style.left = x + 'px'
      node.x = x
      node.y = top + node.card.offsetHeight / 2
      if (paired) {
        node.y = fullHeight * (node === col[0] ? 0.26 : 0.74)
      }
      node.card.style.top = node.y - node.card.offsetHeight / 2 + 'px'
      top += node.card.offsetHeight + 48 + spacing
    }
  })
  const incoming = new Map()
  for (const { to } of edges) incoming.set(to, (incoming.get(to) || 0) + 1)
  for (const { from, to, side } of edges) {
    const x = from.x + width,
      y = from.y,
      u = to.x - 5
    const v = to.y + (incoming.get(to) > 1 ? Math.sign(y - to.y) * 13 : 0)
    const bend = (u - x) * 0.54
    // Same-column and returning links (including cycles) need a detour around cards.
    const route =
      x < u
        ? `C${x + bend} ${y} ${u - bend} ${v} ${u} ${v}`
        : `h16 V${from.card.offsetTop - 14} H${u - 16} V${v} H${u}`
    const path = document.createElementNS(svg.namespaceURI, 'path')
    path.setAttribute('class', side)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', 'var(--wire)')
    path.setAttribute('stroke-width', '2')
    path.setAttribute('stroke-linecap', 'round')
    path.setAttribute('d', `M${x} ${y} ${route} m-6 -5 6 5-6 5`)
    svg.append(path)
  }
}
new ResizeObserver(([{target}]) => {
  if (target.clientWidth !== drawnWidth || target.clientHeight !== drawnHeight) draw()
}).observe($('canvas'))

function source(fact) {
  const file = (fact.root || workspace.roots[0]) + '/' + fact.source
  const code = el('code', file.split('/').at(-1) + ':' + fact.line)
  code.title = file + ':' + fact.line
  return code
}
function inspect(node) {
  select(node)
  if (window.innerWidth <= 1020) $('details').scrollIntoView({ block: 'nearest' })
}
function select(node) {
  selected = node
  for (const n of nodes.values()) {
    n.card?.setAttribute('aria-pressed', n === node)
    n.row.setAttribute('aria-pressed', n === node)
  }
  const aside = $('details')
  const heading = el('h2', 'Evidence')
  heading.prepend(icon('file'))
  const id = el('div', '', 'iri')
  const copyId = button('', () => copy(node.term.iri))
  copyId.setAttribute('aria-label', 'Copy IRI')
  copyId.append(icon('copy'))
  id.append(el('code', node.term.iri), copyId)
  aside.replaceChildren(heading, el('span', label(node), 'badge ' + node.side), el('h3', node.term.label), id)
  if (compare()) {
    if (node.paths.length) aside.append(el('h4', 'Reached from'))
    for (const { side, root, path } of node.paths) {
      const group = el('div', '', 'path ' + side)
      const title = el('strong', root.term.label)
      title.prepend(el('b', side.toUpperCase()))
      group.append(title)
      for (const step of path) {
        const line = el('div', step.subject.label, 'step')
        line.append(source(step))
        group.append(line)
      }
      aside.append(group)
    }
    if (!node.paths.length) {
      const count = result.find((r) => r.root.iri === node.term.iri).effects.length
      aside.append(
        el('h4', 'Reachable dependents'),
        el('p', count ? String(count) : 'No declared dependents.'),
      )
    }
    const explain = button(
      'Explain dependencies',
      () => {
        $('start').value = node.term.iri
        activate(catalog.tools.find((d) => d.tool.id === 'impact.explain').tool)
      },
      'jump',
    )
    explain.append(icon('arrow'))
    id.after(explain)
  } else {
    const entry = node.entry
    aside.append(el('h4', 'Definition'))
    if (!entry.definitions.length) aside.append(el('p', 'No definition in the selected folders.'))
    for (const def of entry.definitions) {
      const p = el('p', def.value)
      p.append(source(def))
      aside.append(p)
    }
    if (entry.dependencies.length) aside.append(el('h4', 'Depends on'))
    for (const dep of entry.dependencies) {
      const next = nodes.get(dep.value)
      const link = button(next.term.label, () => select(next), 'item')
      link.append(source(dep))
      aside.append(link)
    }
    if (entry.annotations.length) aside.append(fold('Annotations', entry.annotations))
  }
  const sources = node.entry
    ? [...node.entry.definitions, ...node.entry.dependencies]
    : node.paths.flatMap((p) => p.path)
  if (sources.length)
    aside.append(fold('Source locations', [...new Set(sources.map((s) => source(s).title))]))
  aside.scrollTop = 0
}

async function init() {
  catalog = await api('catalog')
  for (const { name } of catalog.workspaces) $('workspace').add(new Option(name))
  for (const { tool: t } of catalog.tools) {
    const action = button(t.ui_action, () => activate(t))
    action.dataset.tool = t.id
    action.prepend(icon(t.id === 'impact.compare' ? 'compare' : 'graph'))
    $('actions').append(action)
  }
  tool = catalog.tools.find((d) => d.tool.id === 'impact.compare').tool
  $('workspace').onchange = chooseWorkspace
  $('roots').onclick = () =>
    modal(
      'Selected folders',
      el('p', 'Read in order for ' + workspace.name + '.'),
      ...workspace.roots.map((r) => el('pre', r)),
      el('p', 'To use other folders, start a new local session from the repository root.'),
      el('pre', './mission_control ui ROOT [--with ROOT]…'),
    )
  $('tools').onclick = showRegistry
  $('query').onsubmit = (event) => {
    event.preventDefault()
    run()
  }
  $('query').oninput = () => clear('Run the query to see updated results.')
  $('swap').onclick = () => {
    const left = $('left').value
    $('left').value = $('right').value
    $('right').value = left
    $('query').requestSubmit()
  }
  $('copy').onclick = () => copy(command())
  $('json').onclick = () => modal('Query result', el('pre', command()), pretty(result))
  $('list').onclick = () => setView(false)
  $('graph').onclick = () => setView(true)
  $('fit').onclick = () => {
    scale = 1
    draw()
    $('canvas').scrollTo(0, 0)
  }
  $('in').onclick = () => {
    scale = Math.min(2, scale + 0.15)
    draw()
  }
  $('out').onclick = () => {
    scale = Math.max(0.4, scale - 0.15)
    draw()
  }
  chooseWorkspace()
}
init().catch((e) => {
  clear(e.message, true)
  for (const control of document.querySelectorAll('button,select,input')) control.disabled = true
})
