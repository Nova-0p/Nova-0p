// Small drawing helpers shared by every piece of artwork.
export const r = (n) => Math.round(n * 100) / 100

export const THEMES = {
  // Ink on bone paper.
  light: { name: 'light', paper: '#F0ECE2', ink: '#141412', mute: '#6F6B62', rule: '#C9C4B8', soft: '#E2DDD1', accent: '#E5431A' },
  // Bone on ink.
  dark: { name: 'dark', paper: '#0D0D0C', ink: '#ECE8DE', mute: '#8E8A81', rule: '#3B3A36', soft: '#1E1E1C', accent: '#FF5A2A' },
}

export const line = (x1, y1, x2, y2, stroke, w = 1, extra = '') =>
  `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}" stroke="${stroke}" stroke-width="${w}"${extra ? ' ' + extra : ''}/>`

export const rect = (x, y, w, h, fill, extra = '') =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}"${extra ? ' ' + extra : ''}/>`

export const box = (x, y, w, h, stroke, sw = 1, extra = '') =>
  `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="none" stroke="${stroke}" stroke-width="${sw}"${extra ? ' ' + extra : ''}/>`

// A straight arrow with an open head, drawn in the current stroke.
export function arrow(x1, y1, x2, y2, stroke, w = 1, head = 5, extra = '') {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const hx = (d) => r(x2 - head * Math.cos(a + d))
  const hy = (d) => r(y2 - head * Math.sin(a + d))
  return (
    `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}M${hx(0.5)} ${hy(0.5)}L${r(x2)} ${r(y2)}L${hx(-0.5)} ${hy(-0.5)}" ` +
    `fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="square"${extra ? ' ' + extra : ''}/>`
  )
}

// Printer's crop marks at the four corners of a sheet.
export function cropMarks(W, H, stroke, inset = 20, len = 12) {
  const m = []
  for (const [x, sx] of [[inset, -1], [W - inset, 1]])
    for (const [y, sy] of [[inset, -1], [H - inset, 1]]) {
      m.push(`M${x + sx * 4} ${y}h${sx * len}`, `M${x} ${y + sy * 4}v${sy * len}`)
    }
  return `<path d="${m.join('')}" stroke="${stroke}" stroke-width="1" fill="none"/>`
}

// Registration target: the cross-in-a-circle printers use to line up plates.
export function registration(cx, cy, radius, stroke, w = 1) {
  return (
    `<g fill="none" stroke="${stroke}" stroke-width="${w}"><circle cx="${r(cx)}" cy="${r(cy)}" r="${r(radius)}"/>` +
    `<path d="M${r(cx - radius * 1.7)} ${r(cy)}h${r(radius * 3.4)}M${r(cx)} ${r(cy - radius * 1.7)}v${r(radius * 3.4)}"/></g>`
  )
}

export function svg({ W, H, theme, sheet, body, style = '', title, solid = true }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"` +
    `${title ? ` aria-label="${escapeXml(title)}"` : ''}>` +
    (title ? `<title>${escapeXml(title)}</title>` : '') +
    (style ? `<style>${style.replace(/\s+/g, ' ').trim()}</style>` : '') +
    `<defs>${sheet.defs()}</defs>` +
    (solid ? `<rect width="${W}" height="${H}" fill="${theme.paper}"/>` : '') +
    body +
    `</svg>\n`
  )
}

// Takes artwork drawn in the light colours and makes it switch to the dark ones
// when the reader's system is dark. CSS wins over SVG colour attributes, so the
// drawing itself does not change: each light colour is simply mapped to its partner.
export function adaptive(markup) {
  const rules = Object.keys(THEMES.light)
    .filter((key) => key !== 'name')
    .map((key) => {
      const from = THEMES.light[key]
      const to = THEMES.dark[key]
      return `[fill="${from}"]{fill:${to}}[stroke="${from}"]{stroke:${to}}`
    })
    .join('')
  return markup.replace('<defs>', `<style>@media (prefers-color-scheme:dark){${rules}}</style><defs>`)
}

export const escapeXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
