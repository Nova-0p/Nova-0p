// The stack: four groups, every mark in the same quiet ink. Icons: Simple Icons (CC0).
import * as icons from 'simple-icons'
import { Sheet } from '../lib/type.mjs'
import { C, TEXT, MONO, hair, svg, r } from '../lib/kit.mjs'
import { stack as groups } from '../content.mjs'

function mark(id, x, y, size) {
  const icon = icons[`si${id}`]
  if (!icon) throw new Error(`No Simple Icons entry called "${id}"`)
  return `<path transform="translate(${r(x)} ${r(y)}) scale(${r(size / 24)})" d="${icon.path}" fill="${C.mute}"/>`
}

function stack(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const mono = { ...MONO, size: compact ? 16 : 13.5 }
  const name = { ...TEXT, size: compact ? 21 : 17.5 }
  const icon = compact ? 21 : 17
  const pitch = compact ? 37 : 30
  const body = [hair(0, 0.5, W, 0.5)]
  const cols = compact ? 2 : 4
  const x0 = compact ? 28 : 110
  const colW = compact ? 286 : 262
  const blockH = (compact ? 78 : 76) + 4 * pitch
  groups.forEach((g, i) => {
    const x = x0 + (i % cols) * colW
    const y = Math.floor(i / cols) * blockH
    if (compact && i >= cols && i % cols === 0) body.push(hair(0, y + 0.5, W, y + 0.5))
    body.push(s.text(g.group, { ...mono, face: 'monoMedium', x, y: y + (compact ? 50 : 52), fill: C.lime }).svg)
    g.items.forEach(([text, id], k) => {
      const base = y + (compact ? 92 : 88) + k * pitch
      body.push(mark(id, x, base - icon + 2.5, icon), s.text(text, { ...name, x: x + icon + 12, y: base, fill: C.ink }).svg)
    })
  })
  if (!compact) body.push(s.text('STACK', { ...mono, x: 40, y: 52, fill: C.mute }).svg)
  const H = Math.ceil(groups.length / cols) * blockH
  const title = 'Stack. ' + groups.map((g) => `${g.group}: ${g.items.map((i) => i[0]).join(', ')}`).join('. ') + '.'
  return svg({ W, H, sheet: s, body: body.join(''), title })
}

export default { stack }
