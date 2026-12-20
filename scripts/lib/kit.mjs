// Palette, the character grid, and small helpers shared by every piece.
import { face } from './type.mjs'

export const C = {
  bg: '#07081C', // midnight
  panel: '#0C0E2A', // solid areas that sit over the rain
  line: '#23265E',
  shade: '#15173F', // the silhouette behind the big letters
  violet: '#8468FF',
  deep: '#4B3FC4', // violet, further back
  cyan: '#45E6F2',
  coral: '#FF6A4D',
  ink: '#F3EFE6',
  mute: '#8E90BC',
}

export const r = (n) => Math.round(n * 100) / 100
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const rect = (x, y, w, h, fill, extra = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`
export const hair = (x1, y1, x2, y2, c = C.line) => `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}" stroke="${c}"/>`

// A fixed seed, so the artwork is identical every time it is rebuilt.
export function seeded(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

// A terminal grid: every character sits in a cell `cw` wide and `ch` tall.
// JetBrains Mono is 0.6 em wide, so the type size follows from the cell width.
export function grid(sheet, { cw, ch, ox = 0, oy = 0 }) {
  const size = cw / 0.6
  const base = ch * 0.5 + size * 0.36
  const g = {
    cw,
    ch,
    size,
    x: (col) => ox + col * cw,
    y: (row) => oy + row * ch,
    base: (row) => oy + row * ch + base,
    // A run of text starting at (col, row).
    put: (str, col, row, fill, o = {}) => sheet.text(str, { face: o.face || 'mono', size, x: g.x(col), y: g.base(row), fill, attrs: o.attrs || '' }).svg,
    // Loose characters: list of [char, col, row].
    field: (list, fill, o = {}) => sheet.cells(list.map(([c, col, row]) => [c, g.x(col), g.base(row)]), { size, face: o.face || 'mono', fill, attrs: o.attrs || '' }),
    box: (col, row, cols, rows, fill) => rect(g.x(col), g.y(row), cols * cw, rows * ch, fill),
  }
  return g
}

// ASCII frame drawn with + - | so it stays a true text box.
export function frame(g, col, row, cols, rows, fill, title = '') {
  const top = '+-' + (title ? ` ${title} ` : '') + '-'.repeat(Math.max(0, cols - 3 - (title ? title.length + 2 : 0))) + '+'
  const out = [g.put(top, col, row, fill), g.put('+' + '-'.repeat(cols - 2) + '+', col, row + rows - 1, fill)]
  const sides = []
  for (let i = 1; i < rows - 1; i++) sides.push(['|', col, row + i], ['|', col + cols - 1, row + i])
  out.push(g.field(sides, fill))
  return out.join('')
}

// How much of each grid cell a line of heavy type covers (0..1), so big letters
// can be built out of characters. Samples a few points per cell against the outlines.
export function coverage(str, { faceName = 'display', axes, size, x, y, tracking = 0 }, g, cols, rows) {
  const { font } = face(faceName, axes)
  const k = size / font.unitsPerEm
  const run = font.layout(str)
  const edges = []
  let pen = 0
  run.glyphs.forEach((glyph, i) => {
    let start = null
    let prev = null
    const to = (px, py) => {
      const p = [x + (pen + px) * k, y - py * k]
      if (prev) edges.push([prev, p])
      prev = p
    }
    for (const { command, args } of glyph.path.commands) {
      if (command === 'moveTo') {
        prev = null
        to(args[0], args[1])
        start = prev
      } else if (command === 'lineTo') to(args[0], args[1])
      else if (command === 'quadraticCurveTo') {
        const [x0, y0] = [(prev[0] - x) / k - pen, (y - prev[1]) / k]
        for (let t = 1; t <= 8; t++) {
          const u = t / 8
          to((1 - u) ** 2 * x0 + 2 * (1 - u) * u * args[0] + u * u * args[2], (1 - u) ** 2 * y0 + 2 * (1 - u) * u * args[1] + u * u * args[3])
        }
      } else if (command === 'bezierCurveTo') {
        const [x0, y0] = [(prev[0] - x) / k - pen, (y - prev[1]) / k]
        for (let t = 1; t <= 10; t++) {
          const u = t / 10
          const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3
          to(a * x0 + b * args[0] + c * args[2] + d * args[4], a * y0 + b * args[1] + c * args[3] + d * args[5])
        }
      } else if (command === 'closePath' && start && prev) {
        edges.push([prev, start])
        prev = start
      }
    }
    pen += run.positions[i].xAdvance + tracking * font.unitsPerEm
  })
  // Non-zero winding: variable fonts overlap their contours.
  const inside = (px, py) => {
    let wind = 0
    for (const [[x1, y1], [x2, y2]] of edges) {
      if (y1 <= py ? y2 > py && (x2 - x1) * (py - y1) - (px - x1) * (y2 - y1) > 0 : y2 <= py && (x2 - x1) * (py - y1) - (px - x1) * (y2 - y1) < 0) wind += y1 <= py ? 1 : -1
    }
    return wind !== 0
  }
  const out = []
  const SX = 3, SY = 5
  for (let row = 0; row < rows; row++) {
    out.push([])
    for (let col = 0; col < cols; col++) {
      let hit = 0
      for (let i = 0; i < SX; i++) for (let j = 0; j < SY; j++) if (inside(g.x(col) + ((i + 0.5) / SX) * g.cw, g.y(row) + ((j + 0.5) / SY) * g.ch)) hit++
      out[row].push(hit / (SX * SY))
    }
  }
  return { cells: out, width: pen * k }
}

export function svg({ W, H, sheet, body, style = '', title, defs = '' }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title>` +
    (style ? `<style>${style.replace(/\s+/g, ' ').trim()}</style>` : '') +
    `<defs>${sheet.defs()}${defs}</defs><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</svg>\n`
  )
}

// Every piece sits on the hero's grid: 13 x 22 cells, 92 across on desktop, 46 on a phone.
export const CW = 13
export const CH = 22
// Left edge of the first cell for a piece that starts `left` units into the row.
export const origin = (compact, left = 0) => ((((compact ? 1 : 2) - left) % CW) + CW) % CW

export const MOTION = `
  .pulse{animation:pulse 1.6s steps(2,jump-none) infinite}
  @keyframes pulse{50%{opacity:.25}}
  .blink{animation:blink 1.06s steps(1) infinite}
  @keyframes blink{50%{opacity:0}}
  .ch{opacity:.22;animation:chase 1.2s steps(1) infinite}
  @keyframes chase{0%{opacity:1}34%{opacity:.22}}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}`

// ">>>" with the light running through it.
export const chase = (g, col, row, fill = C.cyan) =>
  [0, 1, 2].map((i) => g.put('>', col + i, row, fill, { face: 'monoBold', attrs: `class="ch" style="animation-delay:${r(i * 0.4)}s"` })).join('')

export const dot = (g, col, row, fill, radius = 3.5) => `<circle class="pulse" cx="${r(g.x(col) + g.cw / 2)}" cy="${r(g.y(row) + g.ch / 2)}" r="${radius}" fill="${fill}"/>`

export function wrap(text, width) {
  const lines = ['']
  for (const w of text.split(' ')) {
    if ((lines[lines.length - 1] + ' ' + w).trim().length > width) lines.push('')
    lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim()
  }
  return lines
}
