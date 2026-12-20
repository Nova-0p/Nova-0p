// FIG. 01 — ResearchPilot. The diagram is the real research graph:
// guard → plan → (you approve) → one worker per section → synthesize → assemble
// → (you ask for a change) → only the affected sections run again.
import { Sheet } from '../lib/type.mjs'
import { svg, line, arrow, box, rect, cropMarks, registration, r } from '../lib/draw.mjs'
import { DISPLAY, ITALIC, dims, labeller } from '../lib/style.mjs'
import { researchPilot as P } from '../content.mjs'
import { wrap } from './hero.mjs'

const STEPS = ['SEARCH', 'READ', 'WRITE', 'VERIFY']

export function plateHead(s, t, compact, fig, kind) {
  const { W, M } = dims(compact)
  const label = labeller(s, t, compact)
  const y = compact ? 52 : 60
  const out = [label(fig, M, y, { strong: true, fill: t.ink }).svg, label(kind, M + (compact ? 106 : 94), y).svg]
  out.push(registration(W - M - 9, y - 5, 5.5, t.mute), line(M, y + 18, W - M, y + 18, t.ink, 1.5))
  return { svg: out.join(''), bottom: y + 18 }
}

// A node of the graph: a square-cornered box with its name inside.
function node(s, t, label, x, y, w, h, name, o = {}) {
  const size = o.size
  return (
    (o.solid ? rect(x, y, w, h, t.ink) : box(x + 0.5, y + 0.5, w - 1, h - 1, t.ink)) +
    label(name, x + w / 2, y + h / 2 + size * 0.36, { anchor: 'middle', fill: o.solid ? t.paper : t.ink, size, strong: o.solid })
      .svg
  )
}

// The points where the graph stops and waits for a person.
const diamond = (cx, cy, half, fill) => `<path d="M${r(cx)} ${r(cy - half)}l${half} ${half}l${-half} ${half}l${-half} ${-half}z" fill="${fill}"/>`

function workers(s, t, label, x, y, cellW, rowH, gap, size) {
  const out = []
  const rows = []
  for (let i = 0; i < 3; i++) {
    const ry = y + i * (rowH + gap)
    rows.push(ry + rowH / 2)
    out.push(box(x + 0.5, ry + 0.5, cellW * 4 - 1, rowH - 1, t.ink))
    STEPS.forEach((step, k) => {
      if (k) out.push(line(x + k * cellW + 0.5, ry + 1, x + k * cellW + 0.5, ry + rowH - 1, t.rule))
      const last = k === STEPS.length - 1
      out.push(label(step, x + k * cellW + cellW / 2, ry + rowH / 2 + size * 0.36, { anchor: 'middle', size, fill: last ? t.ink : t.mute, strong: last }).svg)
    })
    // The bar under a row shows which step that worker is on; the rows are out of step
    // with each other because the sections really do run in parallel.
    out.push(`<rect class="run r${i}" x="${r(x)}" y="${r(ry + rowH - 3)}" width="${r(cellW)}" height="3" fill="${t.ink}"/>`)
  }
  return { svg: out.join(''), rows, right: x + cellW * 4, bottom: y + 3 * rowH + 2 * gap }
}

function metrics(s, t, label, x, y, w, compact) {
  const out = []
  const pitch = compact ? 34 : 29
  out.push(label(P.metricsNote, x, y).svg)
  y += compact ? 16 : 14
  out.push(line(x, y, x + w, y, t.rule))
  P.metrics.forEach((m) => {
    y += pitch
    out.push(label(m.label, x, y - (compact ? 10 : 9)).svg)
    const to = label(m.to, x + w, y - (compact ? 10 : 9), { anchor: 'end', strong: true, fill: t.ink })
    const ax = to.left - (compact ? 40 : 36)
    out.push(to.svg, arrow(ax, y - 14.5, to.left - 10, y - 14.5, t.mute, 1, 4))
    out.push(label(m.from, ax - 10, y - (compact ? 10 : 9), { anchor: 'end' }).svg)
    out.push(line(x, y, x + w, y, t.rule))
  })
  return { svg: out.join(''), bottom: y }
}

function wide(t) {
  const s = new Sheet()
  const { W, M } = dims(false)
  const label = labeller(s, t, false)
  const out = []
  const head = plateHead(s, t, false, P.fig, P.kind)
  out.push(head.svg)

  // Left: title, line, figures.
  const leftW = 396
  const words = ['Research', 'Pilot']
  const size = s.fit(words[0], leftW, DISPLAY)
  const cap = s.metrics({ ...DISPLAY, size }).cap
  let y = head.bottom + 44 + cap
  out.push(s.text(words[0], { ...DISPLAY, x: M, y, size, fill: t.ink }).svg)
  y += cap + 16
  out.push(s.text(words[1], { ...DISPLAY, x: M, y, size, fill: t.ink }).svg)
  y += 50
  out.push(s.text(P.line, { ...ITALIC, x: M, y, size: 27, fill: t.ink }).svg)

  // Right: the graph.
  const gx = 508
  const gy = head.bottom + 50
  const g = []
  const sz = 12.5
  const nw = 104
  const nh = 34
  const ax = gx + nw / 2
  g.push(label('TOPIC', ax, gy + 4, { anchor: 'middle', size: sz }).svg)
  g.push(arrow(ax, gy + 13, ax, gy + 31, t.ink))
  g.push(node(s, t, label, gx, gy + 32, nw, nh, 'GUARD', { size: sz }))
  g.push(arrow(ax, gy + 66, ax, gy + 95, t.ink))
  g.push(node(s, t, label, gx, gy + 96, nw, nh, 'PLAN', { size: sz }))

  const cellW = 88
  const rowH = 36
  const wx = gx + 148
  const wk = workers(s, t, label, wx, gy + 108, cellW, rowH, 14, sz)
  const mid = wk.rows[1]
  g.push(arrow(ax, gy + 130, ax, mid - 16, t.ink), diamond(ax, mid, 14, t.accent))
  g.push(label('YOU APPROVE', ax, mid + 36, { anchor: 'middle', strong: true, fill: t.accent, size: sz }).svg)
  g.push(label('ONE WORKER PER SECTION, IN PARALLEL', wx, gy + 94, { size: sz }).svg)
  // Fan out from the approval to the three workers.
  const busL = wx - 22
  g.push(line(ax + 14, mid, busL, mid, t.ink), line(busL, wk.rows[0], busL, wk.rows[2], t.ink))
  wk.rows.forEach((ry) => g.push(arrow(busL, ry, wx - 1, ry, t.ink, 1, 4)))
  g.push(wk.svg)
  const rule = label('NO CITATION, NO CLAIM', wk.right, wk.bottom + 21, { anchor: 'end', size: sz })
  g.push(`<path d="M${r(rule.left - 17)} ${wk.bottom + 13}l7 7m0 -7l-7 7" stroke="${t.accent}" stroke-width="1.5" fill="none"/>`, rule.svg)
  // Fan in, then the tail of the graph.
  const busR = wk.right + 22
  const cx = busR + 20
  const cw = 112
  const cmid = cx + cw / 2
  wk.rows.forEach((ry) => g.push(line(wk.right, ry, busR, ry, t.ink)))
  g.push(line(busR, wk.rows[0], busR, wk.rows[2], t.ink), arrow(busR, wk.rows[0], cx - 1, wk.rows[0], t.ink, 1, 4))
  g.push(node(s, t, label, cx, wk.rows[0] - nh / 2, cw, nh, 'SYNTHESIZE', { size: sz }))
  g.push(arrow(cmid, wk.rows[0] + nh / 2, cmid, wk.rows[1] - nh / 2 - 1, t.ink, 1, 4))
  g.push(node(s, t, label, cx, wk.rows[1] - nh / 2, cw, nh, 'ASSEMBLE', { size: sz }))
  g.push(arrow(cmid, wk.rows[1] + nh / 2, cmid, wk.rows[2] - nh / 2 - 1, t.ink, 1, 4))
  g.push(node(s, t, label, cx, wk.rows[2] - nh / 2, cw, nh, 'REPORT', { size: sz, solid: true }))
  const dy = wk.rows[2] + 74
  g.push(arrow(cmid, wk.rows[2] + nh / 2, cmid, dy - 16, t.ink, 1, 4), diamond(cmid, dy, 14, t.accent))
  g.push(label('YOU ASK FOR A CHANGE', cmid - 26, dy + 5, { anchor: 'end', strong: true, fill: t.accent, size: sz }).svg)
  g.push(label('ONLY THE AFFECTED SECTIONS RUN AGAIN', cmid - 26, dy + 27, { anchor: 'end', size: sz }).svg)
  // The way back: dashed, in the accent, into one worker only.
  const backX = wx + cellW * 0.5
  const backY = dy + 48
  g.push(
    `<path class="back" d="M${cmid} ${dy + 14}V${backY}H${backX}V${wk.bottom + 7}" fill="none" stroke="${t.accent}" stroke-width="1.5" stroke-dasharray="5 5"/>`,
    `<path d="M${backX - 5} ${wk.bottom + 8}l5 -7l5 7" fill="none" stroke="${t.accent}" stroke-width="1.5"/>`,
  )
  out.push(g.join(''))
  const table = metrics(s, t, label, M, backY - 3 * 29 - 14, leftW, false)
  out.push(table.svg)

  const bottom = Math.max(table.bottom, backY) + 40
  out.push(line(M, bottom - 2, W - M, bottom - 2, t.ink, 1.5))
  const H = Math.round(bottom + 28)
  out.unshift(cropMarks(W, H, t.mute))
  return svg({ W, H, theme: t, sheet: s, body: out.join(''), style: motion(cellW), title: describe() })
}

function narrow(t) {
  const s = new Sheet()
  const { W, M } = dims(true)
  const inner = W - 2 * M
  const label = labeller(s, t, true)
  const out = []
  const head = plateHead(s, t, true, P.fig, P.kindShort)
  out.push(head.svg)

  const words = ['Research', 'Pilot']
  const size = s.fit(words[0], inner - 60, DISPLAY)
  const cap = s.metrics({ ...DISPLAY, size }).cap
  let y = head.bottom + 34 + cap
  out.push(s.text(words[0], { ...DISPLAY, x: M, y, size, fill: t.ink }).svg)
  y += cap + 18
  out.push(s.text(words[1], { ...DISPLAY, x: M, y, size, fill: t.ink }).svg)
  const italic = { ...ITALIC, size: 31 }
  y += 14
  for (const ln of wrap(s, P.line, inner, italic)) {
    y += 38
    out.push(s.text(ln, { ...italic, x: M, y, fill: t.ink }).svg)
  }

  // The graph, top to bottom.
  const sz = 16.5
  const nh = 42
  y += 44
  out.push(line(M, y, W - M, y, t.rule))
  y += 34
  const g = []
  g.push(node(s, t, label, M, y, 104, nh, 'GUARD', { size: sz }))
  g.push(arrow(M + 104, y + nh / 2, M + 131, y + nh / 2, t.ink, 1, 5))
  g.push(node(s, t, label, M + 132, y, 92, nh, 'PLAN', { size: sz }))
  const d1 = M + 272
  g.push(arrow(M + 224, y + nh / 2, d1 - 18, y + nh / 2, t.ink, 1, 5), diamond(d1, y + nh / 2, 16, t.accent))
  g.push(label('YOU APPROVE', d1 + 28, y + nh / 2 + 6, { strong: true, fill: t.accent, size: sz }).svg)

  const cellW = 126
  const rowH = 46
  const wx = M + 22
  const top = y + nh + 62
  g.push(label('ONE WORKER PER SECTION, IN PARALLEL', wx, top - 16, { size: sz }).svg)
  const wk = workers(s, t, label, wx, top, cellW, rowH, 14, sz)
  // Fan out down the left edge.
  g.push(`<path d="M${d1} ${y + nh / 2 + 16}V${y + nh + 16}H${M + 0.5}V${wk.rows[2]}" fill="none" stroke="${t.ink}"/>`)
  wk.rows.forEach((ry) => g.push(arrow(M, ry, wx - 1, ry, t.ink, 1, 4)))
  g.push(wk.svg)
  g.push(
    `<path d="M${wx} ${wk.bottom + 16}l8 8m0 -8l-8 8" stroke="${t.accent}" stroke-width="1.6" fill="none"/>`,
    label('NO CITATION, NO CLAIM', wx + 20, wk.bottom + 26, { size: sz - 1.5 }).svg,
  )
  // The tail.
  const ty = wk.bottom + 66
  const mid = wx + cellW * 2
  g.push(arrow(mid, wk.bottom + 1, mid, ty - 1, t.ink, 1, 5))
  const sx = mid - 150
  g.push(node(s, t, label, sx, ty, 138, nh, 'SYNTHESIZE', { size: sz }))
  g.push(arrow(sx + 138, ty + nh / 2, sx + 161, ty + nh / 2, t.ink, 1, 5))
  g.push(node(s, t, label, sx + 162, ty, 118, nh, 'ASSEMBLE', { size: sz }))
  g.push(arrow(sx + 280, ty + nh / 2, sx + 303, ty + nh / 2, t.ink, 1, 5))
  g.push(node(s, t, label, sx + 304, ty, 100, nh, 'REPORT', { size: sz, solid: true }))
  const d2x = sx + 354
  const d2y = ty + nh + 44
  g.push(arrow(d2x, ty + nh, d2x, d2y - 18, t.ink, 1, 5), diamond(d2x, d2y, 16, t.accent))
  g.push(label('YOU ASK FOR A CHANGE', d2x - 30, d2y + 6, { anchor: 'end', strong: true, fill: t.accent, size: sz }).svg)
  // The way back up the right edge, into one worker.
  const edge = W - M - 0.5
  g.push(
    `<path class="back" d="M${d2x + 16} ${d2y}H${edge}V${wk.rows[1]}H${wk.right + 8}" fill="none" stroke="${t.accent}" stroke-width="1.5" stroke-dasharray="5 5"/>`,
    `<path d="M${wk.right + 9} ${wk.rows[1] - 5}l-7 5l7 5" fill="none" stroke="${t.accent}" stroke-width="1.5"/>`,
  )
  g.push(label('ONLY THE AFFECTED SECTIONS RUN AGAIN', W - M, d2y + 44, { anchor: 'end', size: sz }).svg)
  out.push(g.join(''))

  const table = metrics(s, t, label, M, d2y + 110, inner, true)
  out.push(table.svg)
  const bottom = table.bottom + 34
  const H = Math.round(bottom)
  out.unshift(cropMarks(W, H, t.mute, 12, 7))
  return svg({ W, H, theme: t, sheet: s, body: out.join(''), style: motion(cellW), title: describe() })
}

// Without animation each bar rests under VERIFY.
const motion = (cellW) => `
  .run{transform:translateX(${cellW * 3}px);animation:run 6s steps(4,end) infinite}
  .r1{animation-delay:-2s}.r2{animation-delay:-4.5s}
  .back{animation:march 1.4s linear infinite}
  @keyframes run{from{transform:translateX(0)}to{transform:translateX(${cellW * 4}px)}}
  @keyframes march{to{stroke-dashoffset:-10}}
  @media (prefers-reduced-motion:reduce){.run,.back{animation:none}}`

const describe = () =>
  `${P.fig}: ${P.name}. ${P.line} Diagram of the research graph: guard, plan, you approve the outline, one worker per section ` +
  `(search, read, write, verify) in parallel, synthesize, assemble, report; when you ask for a change only the affected sections run again. ` +
  P.metrics.map((m) => `${m.label.toLowerCase()} ${m.from} to ${m.to}`).join('; ') +
  '.'

export default { 'fig-researchpilot': (theme, compact) => (compact ? narrow(theme) : wide(theme)) }
