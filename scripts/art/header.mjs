// The header: small, exact type on the left; a broken set of rings on the right.
// A nova is a star that suddenly throws off a shell, so the rings are the mark.
import { Sheet } from '../lib/type.mjs'
import { C, NAME, ITALIC, MONO, arc, gridMarks, hair, rect, svg, r } from '../lib/kit.mjs'
import { me } from '../content.mjs'

// [inner radius, width, [start, sweep, colour, seconds per turn]...]
// Widths grow by the golden ratio. One arc is lit; the rest stay quiet.
const RINGS = [
  [24, 5, [[150, 250, C.mute, 0]]],
  [37, 8, [[10, 190, C.t3, 140]]],
  [53, 13, [[236, 128, C.ink, 0]]],
  [74, 21, [[96, 214, C.t3, -220]]],
  [103, 34, [[292, 96, C.lime, 300]]],
  [145, 55, [[40, 196, C.t2, -380]]],
  [208, 89, [[168, 150, C.t2, 0], [348, 62, C.t1, 0]]],
]

function rings(cx, cy, k) {
  const out = []
  const css = []
  RINGS.forEach(([inner, width, arcs], i) =>
    arcs.forEach(([start, sweep, colour, turn], j) => {
      const id = `a${i}${j}`
      out.push(`<g class="${id}">${arc(cx, cy, (inner + width / 2) * k, width * k, start, sweep, colour)}</g>`)
      if (turn) css.push(`.${id}{transform-origin:${r(cx)}px ${r(cy)}px;animation:turn ${Math.abs(turn)}s linear infinite${turn < 0 ? ' reverse' : ''}}`)
    }),
  )
  const style = `${css.join('')}@keyframes turn{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){g{animation:none!important}}`
  return { svg: out.join(''), style }
}

function header(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const H = compact ? 470 : 316
  const M = compact ? 28 : 40
  const mono = { ...MONO, size: compact ? 17 : 14 }
  const body = [gridMarks(W, H, compact ? 100 : 100, C.t3)]

  const ring = compact ? rings(452, 150, 0.78) : rings(934, 158, 1)
  body.push(ring.svg)

  // Top line: the handle, and what I do.
  const top = compact ? 50 : 52
  body.push(rect(M, top - (compact ? 12 : 10), compact ? 11 : 9, compact ? 11 : 9, C.lime))
  body.push(s.text(me.handle, { ...mono, face: 'monoMedium', x: M + (compact ? 22 : 19), y: top, fill: C.ink }).svg)
  if (!compact) body.push(s.text(me.role, { ...mono, x: M + 70 + 110, y: top, fill: C.mute }).svg)

  // Name and tagline sit low and left; the right is left to the rings.
  const size = compact ? 66 : 88
  const base = compact ? 330 : 210
  body.push(s.text(me.name, { ...NAME, x: M - 3, y: base, size, fill: C.ink }).svg)
  const tag = s.text(me.tagline.replace(/\.$/, ''), { ...ITALIC, x: M, y: base + (compact ? 50 : 52), size: compact ? 33 : 36, fill: C.ink })
  body.push(tag.svg, rect(tag.right + 4, base + (compact ? 43 : 45), compact ? 7 : 7, compact ? 7 : 7, C.lime))
  if (compact) body.push(s.text(me.role, { ...mono, x: M, y: H - 34, fill: C.mute }).svg)

  return svg({ W, H, sheet: s, body: body.join(''), style: ring.style, title: `${me.name} (${me.handle}). ${me.role.toLowerCase()}. ${me.tagline}` })
}

export default { header }
