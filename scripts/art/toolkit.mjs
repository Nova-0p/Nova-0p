// The toolkit, set as a specimen table: one row per group, every mark in one ink.
// Icons are Simple Icons (CC0). A tool without an icon gets a plain ring.
import * as icons from 'simple-icons'
import { Sheet } from '../lib/type.mjs'
import { svg, line, cropMarks, r } from '../lib/draw.mjs'
import { NAME_TEXT, dims, labeller } from '../lib/style.mjs'
import { toolkit as groups } from '../content.mjs'

function mark(t, iconName, x, y, size) {
  const icon = iconName && icons[`si${iconName}`]
  if (iconName && !icon) throw new Error(`No Simple Icons entry called "${iconName}"`)
  if (!icon) return `<circle cx="${r(x + size / 2)}" cy="${r(y + size / 2)}" r="${r(size * 0.3)}" fill="none" stroke="${t.ink}" stroke-width="1.6"/>`
  return `<path transform="translate(${r(x)} ${r(y)}) scale(${r(size / 24)})" d="${icon.path}" fill="${t.ink}"/>`
}

function toolkit(theme, compact) {
  const t = theme
  const s = new Sheet()
  const { W, M } = dims(compact)
  const label = labeller(s, t, compact)
  const out = []
  const name = { ...NAME_TEXT, size: compact ? 21 : 18.5 }
  const icon = compact ? 24 : 21
  let y = 0

  if (compact) {
    const colW = (W - 2 * M) / 3
    y = 16
    groups.forEach((g, gi) => {
      y += 34
      out.push(label(g.group, M, y).svg)
      y += 12
      g.items.forEach(([text, iconName], i) => {
        const cx = M + (i % 3) * colW
        const cy = y + Math.floor(i / 3) * 46
        out.push(mark(t, iconName, cx, cy + 11, icon), s.text(text, { ...name, x: cx + icon + 11, y: cy + 30, fill: t.ink }).svg)
      })
      y += Math.ceil(g.items.length / 3) * 46 + 14
      if (gi < groups.length - 1) out.push(line(M, y, W - M, y, t.rule))
    })
    y += 20
    out.unshift(cropMarks(W, y, t.mute, 12, 7))
  } else {
    const rowH = 58
    const first = 212
    const colW = (W - first) / 6
    groups.forEach((g, gi) => {
      out.push(label(g.group, 0, y + 35).svg)
      g.items.forEach(([text, iconName], i) => {
        const cx = first + i * colW
        out.push(mark(t, iconName, cx, y + 18, icon), s.text(text, { ...name, x: cx + icon + 11, y: y + 36, fill: t.ink }).svg)
      })
      y += rowH
      if (gi < groups.length - 1) out.push(line(0, y, W, y, t.rule))
    })
  }

  const title = 'Toolkit. ' + groups.map((g) => `${g.group.toLowerCase()}: ${g.items.map((i) => i[0]).join(', ')}`).join('. ') + '.'
  return svg({ W, H: Math.round(y), theme: t, sheet: s, body: out.join(''), title, solid: compact })
}

export default { toolkit }
