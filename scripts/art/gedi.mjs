// FIG. 02 — Gedi. A city seen from above, the way the app's own cover art is drawn.
// The ring is your radius: blocks inside it fill in and the plans inside it light up,
// which is what the landing page does as you scroll.
import { Sheet } from '../lib/type.mjs'
import { svg, line, rect, cropMarks, r } from '../lib/draw.mjs'
import { DISPLAY, ITALIC, dims, labeller } from '../lib/style.mjs'
import { gedi as P } from '../content.mjs'
import { plateHead } from './researchpilot.mjs'

// A fixed seed, so the city is the same every time the artwork is rebuilt.
function seeded(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

function cityBlocks(w, h) {
  const rand = seeded(42)
  const cuts = (total, min, spread, avenueAt) => {
    const list = []
    let pos = 0
    while (pos < total) {
      const size = Math.round(min + rand() * spread)
      list.push([pos, Math.min(size, total - pos)])
      pos += size + (list.length === avenueAt ? 15 : 7)
    }
    return list
  }
  const cols = cuts(w, 26, 30, 9)
  const rows = cuts(h, 22, 24, 4)
  const blocks = []
  for (const [x, bw] of cols)
    for (const [y, bh] of rows) {
      const roll = rand()
      if (roll < 0.07 || bw < 8 || bh < 8) continue // an empty lot
      if (roll < 0.25 && bw > 34) {
        const a = Math.round(bw * (0.35 + rand() * 0.3))
        blocks.push([x, y, a - 2, bh], [x + a + 2, y, bw - a - 2, bh])
      } else if (roll < 0.4 && bh > 30) {
        const a = Math.round(bh * (0.35 + rand() * 0.3))
        blocks.push([x, y, bw, a - 2], [x, y + a + 2, bw, bh - a - 2])
      } else blocks.push([x, y, bw, bh])
    }
  return blocks
}

const TIMING = 'dur="12s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"'

// Draws the map into a w×h window whose top-left corner is (x, y).
function map(s, t, label, id, x, y, w, h, compact) {
  const you = [w * (compact ? 0.3 : 0.34), h * 0.5]
  const [rMin, rMax] = compact ? [64, 150] : [70, 150]
  const grow = (attr, a, b) => `<animate attributeName="${attr}" values="${a};${b};${a}" ${TIMING}/>`
  const blocks = cityBlocks(w, h)
  const path = (list) => list.map(([bx, by, bw, bh]) => `M${bx} ${by}h${bw}v${bh}h${-bw}z`).join('')
  const k = compact ? 0.9 : 1
  const pins = [
    { at: [you[0] + 62 * k, you[1] - 58 * k], name: P.pins[0] },
    { at: [you[0] + 112 * k, you[1] + 30 * k], name: P.pins[1] },
    { at: [you[0] - 18 * k, you[1] + 104 * k], name: P.pins[2] },
    { at: [w - (compact ? 150 : 132), 34], name: P.pins[3], far: true },
  ]
  const size = compact ? 16 : 12.5
  const out = []
  out.push(`<clipPath id="${id}w"><rect width="${w}" height="${h}"/></clipPath>`)
  out.push(`<clipPath id="${id}r"><circle cx="${r(you[0])}" cy="${r(you[1])}" r="${(rMin + rMax) / 2}">${grow('r', rMin, rMax)}</circle></clipPath>`)
  out.push(`<g transform="translate(${x} ${y})"><g clip-path="url(#${id}w)">`)
  out.push(`<path d="${path(blocks)}" fill="${t.soft}"/>`)
  out.push(`<g clip-path="url(#${id}r)"><path d="${path(blocks)}" fill="${t.ink}"/></g>`)
  out.push(
    `<circle cx="${r(you[0])}" cy="${r(you[1])}" r="${(rMin + rMax) / 2}" fill="none" stroke="${t.accent}" stroke-width="1.75">${grow('r', rMin, rMax)}</circle>`,
  )
  // Pins: an empty square until the radius reaches it.
  const square = (p, fill, stroke) => `<rect x="${r(p[0] - 6)}" y="${r(p[1] - 6)}" width="12" height="12" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`
  out.push(pins.map((p) => square(p.at, t.paper, t.ink)).join(''))
  out.push(`<g clip-path="url(#${id}r)">${pins.map((p) => square(p.at, t.accent, t.paper)).join('')}</g>`)
  out.push(`<circle cx="${r(you[0])}" cy="${r(you[1])}" r="6.5" fill="${t.ink}" stroke="${t.paper}" stroke-width="3"/>`)
  // Name tags sit on a patch of paper so the city does not run through the letters.
  const tag = (str, px, py, o = {}) => {
    const width = s.measure(str, { face: 'mono', size, tracking: 0.07 })
    const tx = o.left ? px - 14 - width : px + 14
    return (
      rect(tx - 6, py - size * 0.95, width + 12, size * 1.75, t.paper) +
      label(str, tx, py + size * 0.36, { size, fill: o.far ? t.mute : t.ink, strong: !o.far }).svg
    )
  }
  out.push(pins.map((p) => tag(p.name, p.at[0], p.at[1], p)).join(''), tag('YOU', you[0], you[1] + 1, { left: true }))
  out.push('</g>')
  // The radius slider under the map.
  const ry = h + (compact ? 34 : 30)
  const a = label('1 KM', 0, ry + 5, { size })
  const b = label('50 KM', w, ry + 5, { size, anchor: 'end' })
  const x0 = a.right + 16
  const x1 = b.left - 16
  const knob = (frac) => r(x0 + (x1 - x0) * frac - 2.5)
  out.push(a.svg, b.svg, line(x0, ry, x1, ry, t.mute))
  out.push(`<rect x="${knob(0.45)}" y="${ry - 9}" width="5" height="18" fill="${t.accent}">${grow('x', knob(0.12), knob(0.78))}</rect>`)
  out.push('</g>')
  return { svg: out.join(''), bottom: y + ry + 12 }
}

function spec(s, t, label, x, y, w, compact) {
  const out = [line(x, y, x + w, y, t.rule)]
  const pitch = compact ? 34 : 29
  for (const [key, value] of P.spec) {
    y += pitch
    out.push(label(key, x, y - (compact ? 10 : 9)).svg, label(value, x + (compact ? 106 : 92), y - (compact ? 10 : 9), { fill: t.ink }).svg)
    out.push(line(x, y, x + w, y, t.rule))
  }
  return { svg: out.join(''), bottom: y }
}

function wide(t) {
  const s = new Sheet()
  const { W, M } = dims(false)
  const label = labeller(s, t, false)
  const out = []
  const head = plateHead(s, t, false, P.fig, P.kind)
  out.push(head.svg)

  const city = map(s, t, label, 'c', M, head.bottom + 40, 640, 316, false)
  out.push(city.svg)

  const x = 762
  const w = W - M - x
  const size = s.fit(P.name, 300, DISPLAY)
  const cap = s.metrics({ ...DISPLAY, size }).cap
  let y = head.bottom + 44 + cap
  out.push(s.text(P.name, { ...DISPLAY, x: x - 4, y, size, fill: t.ink }).svg)
  y += 52
  out.push(s.text(P.line, { ...ITALIC, x, y, size: 27, fill: t.ink }).svg)
  const table = spec(s, t, label, x, city.bottom - 5 * 29 - 2, w, false)
  out.push(table.svg)

  const bottom = city.bottom + 36
  out.push(line(M, bottom - 2, W - M, bottom - 2, t.ink, 1.5))
  const H = Math.round(bottom + 28)
  out.unshift(cropMarks(W, H, t.mute))
  return svg({ W, H, theme: t, sheet: s, body: out.join(''), title: describe() })
}

function narrow(t) {
  const s = new Sheet()
  const { W, M } = dims(true)
  const inner = W - 2 * M
  const label = labeller(s, t, true)
  const out = []
  const head = plateHead(s, t, true, P.fig, P.kindShort)
  out.push(head.svg)

  const size = s.fit(P.name, 290, DISPLAY)
  const cap = s.metrics({ ...DISPLAY, size }).cap
  let y = head.bottom + 34 + cap
  out.push(s.text(P.name, { ...DISPLAY, x: M - 4, y, size, fill: t.ink }).svg)
  y += 52
  out.push(s.text(P.line, { ...ITALIC, x: M, y, size: 31, fill: t.ink }).svg)

  const city = map(s, t, label, 'c', M, y + 40, inner, 330, true)
  out.push(city.svg)
  const table = spec(s, t, label, M, city.bottom + 22, inner, true)
  out.push(table.svg)
  const H = Math.round(table.bottom + 34)
  out.unshift(cropMarks(W, H, t.mute, 12, 7))
  return svg({ W, H, theme: t, sheet: s, body: out.join(''), title: describe() })
}

const describe = () =>
  `${P.fig}: ${P.name}. ${P.line} A city seen from above with a radius ring around you; plans inside the ring light up. ` +
  P.spec.map(([k, v]) => `${k.toLowerCase()}: ${v.toLowerCase()}`).join('; ') +
  '.'

export default { 'fig-gedi': (theme, compact) => (compact ? narrow(theme) : wide(theme)) }
