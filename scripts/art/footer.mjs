// The footer: three link cells, then a closing strip that echoes the header's rings.
import { Sheet } from '../lib/type.mjs'
import { C, MONO, arc, hair, out, rect, svg } from '../lib/kit.mjs'
import { links, me } from '../content.mjs'

function link(item, index) {
  return (compact) => {
    const s = new Sheet()
    const W = compact ? 200 : 400
    const H = compact ? 104 : 84
    const body = [hair(0, 0.5, W, 0.5)]
    if (index) body.push(hair(0.5, 0, 0.5, H))
    if (compact) {
      const words = item.label.replace(' / ', ' ').split(' ')
      body.push(out(22, 26, 13))
      words.slice(-2).forEach((w, i, all) => body.push(s.text(w, { ...MONO, face: 'monoMedium', size: 14.5, x: 22, y: 84 - (all.length - 1 - i) * 20, fill: C.ink }).svg))
    } else {
      const label = s.text(item.label, { ...MONO, face: 'monoMedium', size: 13.5, x: index ? 40 : 110, y: 48, fill: C.ink })
      body.push(label.svg, out(label.right + 12, 37, 11))
    }
    return svg({ W, H, sheet: s, body: body.join(''), title: item.label })
  }
}

function end(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const H = compact ? 74 : 64
  const x = compact ? 28 : 110
  const mono = { ...MONO, size: compact ? 15 : 13 }
  const base = compact ? 44 : 38
  const body = [hair(0, 0.5, W, 0.5)]
  // The rings again, almost off the page.
  const cx = W - (compact ? 40 : 70)
  const cy = H + (compact ? 30 : 34)
  body.push(arc(cx, cy, 34, 8, 180, 180, C.t3), arc(cx, cy, 54, 13, 180, 180, C.t2), arc(cx, cy, 80, 21, 180, 180, C.t1), arc(cx, cy, 34, 8, 232, 46, C.lime))
  body.push(rect(x, base - (compact ? 11 : 10), compact ? 10 : 9, compact ? 10 : 9, C.lime))
  body.push(s.text('END', { ...mono, face: 'monoMedium', x: x + 20, y: base, fill: C.ink }).svg)
  body.push(s.text(compact ? 'GURGAON, IN' : me.place, { ...mono, x: x + (compact ? 84 : 78), y: base, fill: C.mute }).svg)
  return svg({ W, H, sheet: s, body: body.join(''), title: 'End.' })
}

export default { ...Object.fromEntries(links.map((l, i) => [`link-${l.id}`, link(l, i)])), end }
