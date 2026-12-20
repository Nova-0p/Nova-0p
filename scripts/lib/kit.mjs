// Palette, type styles and small drawing helpers shared by every piece.
export const C = {
  bg: '#101311',
  ink: '#E5E9E1',
  lime: '#C7F36B',
  mute: '#879187',
  line: '#262D27', // hairlines between modules
  t1: '#161B17', // three quiet tones for the rings
  t2: '#1D241F',
  t3: '#2A332C',
}

export const r = (n) => Math.round(n * 100) / 100
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Type: a tight grotesque, one italic serif, one mono.
export const NAME = { face: 'display', axes: { wght: 640, wdth: 100 }, tracking: -0.035 }
export const TITLE = { face: 'display', axes: { wght: 620, wdth: 100 }, tracking: -0.025 }
export const TEXT = { face: 'display', axes: { wght: 400, wdth: 100 }, tracking: 0.002 }
export const SERIF = { face: 'serif', tracking: -0.008 }
export const ITALIC = { face: 'serifItalic', tracking: -0.004 }
export const MONO = { face: 'mono', tracking: 0.08 }

export const hair = (x1, y1, x2, y2, c = C.line) => `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}" stroke="${c}"/>`
export const rect = (x, y, w, h, fill) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}"/>`

// A north-east arrow: "this goes somewhere".
export const out = (x, y, s, c = C.lime, w = 1.6) =>
  `<path d="M${r(x)} ${r(y + s)}L${r(x + s)} ${r(y)}M${r(x + s * 0.25)} ${r(y)}H${r(x + s)}V${r(y + s * 0.75)}" fill="none" stroke="${c}" stroke-width="${w}"/>`

// An arc of a ring, drawn as a thick stroke. Angles in degrees, clockwise from east.
export function arc(cx, cy, radius, width, start, sweep, colour) {
  const p = (deg) => [cx + radius * Math.cos((deg * Math.PI) / 180), cy + radius * Math.sin((deg * Math.PI) / 180)]
  if (sweep >= 360) return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(radius)}" fill="none" stroke="${colour}" stroke-width="${r(width)}"/>`
  const [x1, y1] = p(start)
  const [x2, y2] = p(start + sweep)
  return `<path d="M${r(x1)} ${r(y1)}A${r(radius)} ${r(radius)} 0 ${sweep > 180 ? 1 : 0} 1 ${r(x2)} ${r(y2)}" fill="none" stroke="${colour}" stroke-width="${r(width)}"/>`
}

// Small plus marks on a grid: the quiet scaffolding behind the header.
export function gridMarks(W, H, step, colour, size = 3) {
  let d = ''
  for (let x = step; x < W; x += step) for (let y = step; y < H; y += step) d += `M${x - size} ${y}h${size * 2}M${x} ${y - size}v${size * 2}`
  return `<path d="${d}" stroke="${colour}" fill="none"/>`
}

// Lays out runs of words in lines no wider than `width`. Each run keeps its own colour.
export function flow(sheet, runs, { x, y, width, leading, ...style }) {
  const space = sheet.measure('a a', style) - sheet.measure('aa', style)
  const lines = [[]]
  let used = 0
  for (const run of runs)
    for (const word of run.text.split(' ')) {
      const w = sheet.measure(word, style)
      if (used && used + space + w > width) {
        lines.push([])
        used = 0
      }
      lines[lines.length - 1].push({ word, w, fill: run.fill, at: used ? used + space : 0 })
      used = (used ? used + space : 0) + w
    }
  const svg = lines.map((line, i) => line.map((t) => sheet.text(t.word, { ...style, x: x + t.at, y: y + i * leading, fill: t.fill }).svg).join('')).join('')
  return { svg, bottom: y + (lines.length - 1) * leading, lines: lines.length }
}

export function svg({ W, H, sheet, body, style = '', title }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title>` +
    (style ? `<style>${style.replace(/\s+/g, ' ').trim()}</style>` : '') +
    `<defs>${sheet.defs()}</defs><rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</svg>\n`
  )
}
