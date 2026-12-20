// Three ways out, side by side, and the prompt the page ends on.
import { Sheet } from '../lib/type.mjs'
import { C, CW, CH, MOTION, origin, grid, rect, svg, chase } from '../lib/kit.mjs'
import { me, links } from '../content.mjs'

function link(l, i, compact) {
  const s = new Sheet()
  const W = compact ? 200 : 400
  const H = CH * 5
  const g = grid(s, { cw: CW, ch: CH, ox: origin(compact, W * i) })
  const cols = Math.floor((W - g.x(0)) / CW)
  const pad = compact ? 1 : 2
  const body = [rect(0, 0, W, H, C.panel), rect(0, 0, W, 1, C.line)]
  if (i) body.push(rect(0, 0, 1, H, C.line))
  body.push(g.put('%', pad, 1, C.violet, { face: 'monoMedium' }), g.put('open', pad + 2, 1, C.mute), chase(g, cols - pad - 3, 1))
  const face = { face: 'display', axes: { wght: 900, wdth: 100 }, tracking: 0.01 }
  // The longest name sets the size, so the three cells match and none touches its edge.
  const size = Math.min(compact ? 26 : 30, ...links.map((each) => s.fit(each.label.toUpperCase(), W - g.x(pad) - pad * CW - 6, face)))
  body.push(s.text(l.label.toUpperCase(), { ...face, size, x: g.x(pad), y: g.y(4) - 6, fill: C.ink }).svg)
  return svg({ W, H, sheet: s, body: body.join(''), style: MOTION, title: `Open ${l.label}` })
}

// 6e 6f 76 61 2d 30 70 is the handle, in hex.
function end(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const H = CH * 3
  const g = grid(s, { cw: CW, ch: CH, ox: origin(compact) })
  const cols = compact ? 46 : 92
  const pad = compact ? 1 : 2
  const ps = `${me.handle} ~ %`
  const hex = [...me.handle].map((c) => c.charCodeAt(0).toString(16)).join(' ')
  const body = [rect(0, 0, W, 1, C.line), g.put(ps, pad, 1, C.violet, { face: 'monoMedium' })]
  body.push(rect(g.x(pad + ps.length + 1), g.y(1) + 3, CW - 2, CH - 6, C.coral, 'class="blink"'), g.put(hex, cols - pad - hex.length, 1, C.line))
  return svg({ W, H, sheet: s, body: body.join(''), style: MOTION, title: `${ps} (waiting for the next command)` })
}

const pieces = { end }
links.forEach((l, i) => (pieces[`link-${l.id}`] = (compact) => link(l, i, compact)))
export default pieces
