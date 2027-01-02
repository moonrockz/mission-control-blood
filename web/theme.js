// Palette values adapted from moonrockz/mission-control d04fa601,
// apps/web/theme/palette.mbt (Apache-2.0). Only UI and preview colors are included.
// Rows are light, dark, high contrast light, high contrast dark.
const schemes = {
  moonrockz: {
    label: 'Moonrockz',
    colors: [
      'f8faff 0c172e ffffff 4a5c7d e7eef9 c41e6f ffffff 0c172e 4a5c7d c41e6f',
      '081124 eef3ff 0d1830 93a5cb 192a4f f25ca2 140611 eef3ff 93a5cb f25ca2',
      'fcfdff 000000 ffffff 333f56 eeeeee 951754 ffffff 000000 333f56 951754',
      '040810 ffffff 091021 b6c2dc 19202f f688bb 000000 ffffff b6c2dc f688bb',
    ],
  },
  minimal: {
    label: 'Minimal',
    colors: [
      'fafafa 18181b ffffff 52525b ececef 18181b ffffff 18181b 52525b 18181b',
      '101012 f4f4f5 161619 a1a1aa 25252b e4e4e7 09090b f4f4f5 a1a1aa e4e4e7',
      'fdfdfd 000000 ffffff 3f3f46 eeeeee 18181b ffffff 000000 3f3f46 18181b',
      '070708 ffffff 0f0f11 c0c0c6 1f1f20 e4e4e7 000000 ffffff c0c0c6 e4e4e7',
    ],
  },
  halloween: {
    label: 'Halloween',
    colors: [
      'f6f5f9 110e16 ffffff 575160 ffead6 ac3600 ffffff 6631ac 9f4000 7d3500',
      '000000 fffbf5 0b0a0e bcb7c4 311800 ff7900 080400 bf93ff ffac35 ffb04d',
      'fbfbfc 000000 ffffff 413d48 eeeeee 8f2d00 ffffff 6430a9 863600 7d3500',
      '000000 ffffff 07070a bcb7c4 17171a ff800d 000000 bf93ff ffac35 ffb04d',
    ],
  },
  cobalt: {
    label: 'Cobalt',
    colors: [
      'fcfcfc 27272a ffffff 6d6d77 f4f4f5 1b4ed8 ffffff 27272a 6d6d77 1b4ed8',
      '000000 f5f5f5 111111 8e8e93 1a1a1d 346bf1 ffffff f5f5f5 8e8e93 346bf1',
      'fefefe 000000 ffffff 3f3f45 eeeeee 1743ba ffffff 000000 3f3f45 1743ba',
      '000000 ffffff 0c0c0c bdbdc0 1c1c1c 97b9ff 000000 ffffff bdbdc0 97b9ff',
    ],
  },
  emerald: {
    label: 'Emerald',
    colors: [
      'ebf6f0 102f28 fafffc 42665b d9f1e6 006b4c ffffff 146678 926009 006b4c',
      '071c19 edfdf6 0d2924 a2c6b9 1c4339 47e6ab 06251c 75dadd f8c572 47e6ab',
      'f6fbf8 000000 fcfffd 2c443d eceeed 005a40 ffffff 115564 6b4607 005a40',
      '030d0b ffffff 091c18 b3d0c6 192b27 47e6ab 000000 75dadd f8c572 47e6ab',
    ],
  },
  monokai: {
    label: 'Monokai',
    colors: [
      'f3f1e6 282820 fffef8 656355 ecebdc b01355 ffffff 006b80 974600 4c6800',
      '1d1d1b f8f8f2 272822 c1bfae 414039 ff649b 230b17 66d9ef fd971f a6e22e',
      'faf9f4 000000 fffefa 413f36 eeedea 971049 ffffff 005666 7d3a00 3e5500',
      '0d0d0c ffffff 1b1b17 cfcdc0 2a2a26 ff97bc 000000 66d9ef fda238 a6e22e',
    ],
  },
  github: {
    label: 'GitHub',
    colors: [
      'f6f8fa 1f2328 ffffff 59636e eaeff4 075fbf ffffff 1a7f37 953800 6639ba',
      '0d1117 f0f6fc 151b23 99a6b4 212830 58a6ff 0d1117 3fb950 ffa657 d2a8ff',
      'fbfcfd 000000 ffffff 3a4048 eeeeee 064d9b ffffff 125a27 883300 5d34a9',
      '06080a ffffff 0e1218 bbc3cd 1e2127 6ab0ff 000000 58c267 ffa657 d2a8ff',
    ],
  },
  'vs-code': {
    label: 'VS Code',
    colors: [
      'f3f3f3 242424 ffffff 555555 e5ebf1 005fb8 ffffff 26746d 001080 795e26',
      '181818 dcdcdc 1f1f1f a6a6a6 30343b 60b4ff 111820 4ec9b0 9cdcfe dcdcaa',
      'fafafa 000000 ffffff 3f3f3f eeeeee 004e97 ffffff 1d5752 001080 614b1e',
      '0b0b0b ffffff 151515 c6c6c6 242424 63b6ff 000000 4ec9b0 9cdcfe dcdcaa',
    ],
  },
  'claude-code': {
    label: 'Claude Code',
    colors: [
      'f4f1e9 282622 fffdf7 68635e efe7dc a14122 ffffff 5553a2 8b531f 2a6a5b',
      '1f1e1d f3efe7 292825 bcb6ac 3d3934 ed906c 27160c b6b4ff f1bf78 8dd1b9',
      'faf9f5 000000 fffefa 423e3b eeedea 84351c ffffff 474688 714319 22564a',
      '0e0e0d ffffff 1c1b19 d1cdc6 2b2a28 f0a588 000000 b6b4ff f1bf78 8dd1b9',
    ],
  },
}

const root = document.documentElement
const dark = matchMedia('(prefers-color-scheme: dark)')
const high = matchMedia('(prefers-contrast: more)')
const tokens = ['bg', 'fg', 'card', 'muted', 'selection', 'primary', 'on-primary', 'cool', 'warm', 'lime']

// The first choice is also the fallback for unknown or inaccessible browser storage.
export function preference(key, choices, update) {
  const storageKey = 'mission-control-' + key
  let value = choices[0]
  try {
    let stored = localStorage.getItem(storageKey)
    if (key === 'color-scheme' && stored === 'warm-editorial') stored = 'claude-code'
    if (choices.includes(stored)) value = stored
  } catch {
    /* Browser storage is optional. */
  }
  update(value)
  return (next = choices[(choices.indexOf(value) + 1) % choices.length]) => {
    value = next
    update(value)
    try {
      localStorage.setItem(storageKey, value)
    } catch {
      /* Keep the in-memory selection. */
    }
  }
}

// Follow MoonBit's SchemeTokens::of. Keep primary fills unchanged and deepen
// small text until it is legible on both a card and the selected surface.
function ink(color, foreground, surfaces) {
  const channels = (hex) => hex.match(/../g).map((pair) => parseInt(pair, 16))
  function luminance(rgb) {
    const [r, g, b] = rgb.map((value) => {
      const v = value / 255
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05
  }
  const backgrounds = surfaces.map((hex) => luminance(channels(hex)))
  const fg = channels(foreground)
  let rgb = channels(color)
  for (let i = 0; i < 10; i++) {
    const l = luminance(rgb)
    if (backgrounds.every((b) => Math.max(l, b) / Math.min(l, b) >= 5.6)) break
    rgb = rgb.map((c, j) => Math.round(fg[j] * 0.15 + c * 0.85))
  }
  return 'rgb(' + rgb.join(',') + ')'
}

function paint() {
  const { scheme, appearance, contrast } = root.dataset
  const night = appearance === 'dark' || (appearance === 'system' && dark.matches)
  const more = contrast === 'high' || (contrast === 'system' && high.matches)
  const variant = Number(night) + 2 * Number(more)
  root.style.colorScheme = night ? 'dark' : 'light'
  root.dataset.high = more
  root.dataset.dark = night
  function colors(node, name) {
    const values = schemes[name].colors[variant].split(' ')
    tokens.forEach((token, i) => node.style.setProperty('--' + token, '#' + values[i]))
  }
  colors(root, scheme)
  const [, fg, card, , selection, primary, , cool] = schemes[scheme].colors[variant].split(' ')
  const readable = (color) => ink(color, fg, [card, selection])
  root.style.setProperty('--brand', readable(primary))
  root.style.setProperty('--blue', scheme === 'monokai' ? '#' + cool : readable(night ? '73aaff' : '2962cc'))
  root.style.setProperty('--warning', readable(night ? 'f6b83b' : 'b87400'))
  root.style.setProperty('--error', readable(night ? 'ff6b81' : 'b91c3a'))
  for (const preview of document.querySelectorAll('#schemes button')) colors(preview, preview.value)
}

export function theme({ $, button, icon, el }) {
  const data = root.dataset
  function group(id, key, labels, update) {
    const entries = Object.entries(labels)
    for (const [value, label] of entries) {
      const option = button(label, () => change(value))
      option.value = value
      if (id === 'schemes') {
        const dots = el('span')
        dots.append(el('b'), el('b'), el('b'))
        option.prepend(dots)
        option.append(icon('check'))
      }
      if (id === 'presentation') {
        option.setAttribute('aria-label', label)
        const preview = el('span', '', 'mini')
        const strip = el('span', value === 'icons-only' ? '' : 'Home')
        strip.prepend(icon('home'))
        preview.append(strip, el('span'))
        option.append(preview, icon('check'))
      }
      $(id).append(option)
    }
    const change = preference(key, Object.keys(labels), (value) => {
      for (const option of $(id).children) option.setAttribute('aria-pressed', option.value === value)
      update(value, labels[value])
      if (data.scheme && data.appearance && data.contrast) paint()
    })
    return change
  }
  group(
    'presentation',
    'sidebar-presentation',
    { 'icons-and-names': 'Icons and names', 'icons-only': 'Icons only' },
    (v) => (data.sidebarPresentation = v),
  )
  group(
    'schemes',
    'color-scheme',
    Object.fromEntries(Object.entries(schemes).map(([k, s]) => [k, s.label])),
    (v, label) => {
      data.scheme = v
      $('schemeLabel').textContent = label
    },
  )
  const cycle = group(
    'modes',
    'appearance',
    { system: 'System', light: 'Light', dark: 'Dark' },
    (v, label) => {
      data.appearance = v
      $('appearance').replaceChildren(icon({ system: 'monitor', light: 'sun', dark: 'moon' }[v]))
      $('appearance').title = 'Cycle appearance (current: ' + label + ')'
      $('appearance').setAttribute('aria-label', $('appearance').title)
    },
  )
  $('appearance').onclick = () => cycle()
  group(
    'contrast',
    'contrast',
    { system: 'System', standard: 'Standard', high: 'High' },
    (v) => (data.contrast = v),
  )
  group('wrap', 'word-wrap', { off: 'Off', on: 'Wrap' }, (v) => (data.wordWrap = v))
  dark.addEventListener('change', paint)
  high.addEventListener('change', paint)
}
