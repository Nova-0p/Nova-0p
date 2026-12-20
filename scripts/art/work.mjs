// The project listing: a prompt, then one row per project. Each row has a small
// moving diagram of the one thing that project does, and a cell on the end that
// links to the running thing.
import { Sheet } from '../lib/type.mjs'
import { C, CW, CH, MOTION, origin, grid, rect, svg, r, chase, dot, wrap } from '../lib/kit.mjs'
import { me, projects } from '../content.mjs'

const STATE = { LIVE: C.cyan, EVALUATED: C.violet }
const light = (delay) => `class="fl" style="animation-delay:${r(delay)}s"`

// ResearchPilot: every claim is checked; the one without a source is cut.
function verify(g, col, row) {
  const out = []
  const verdicts = ['kept', 'kept', 'cut', 'kept']
  verdicts.forEach((v, i) => {
    const cut = v === 'cut'
    out.push(g.put(`claim ${i + 1}`, col, row + i, C.mute), g.put('.'.repeat(8), col + 8, row + i, C.line))
    out.push(g.put(v, col + 17, row + i, cut ? C.coral : C.cyan, { face: 'monoMedium', attrs: `class="v" style="animation-delay:${r(i * 0.45)}s"` }))
    if (cut) {
      const x = g.x(col), y = g.y(row + i) + g.ch / 2
      out.push(`<rect class="strike" style="animation-delay:${r(i * 0.45)}s;transform-origin:${r(x)}px ${r(y)}px" x="${r(x)}" y="${r(y - 1)}" width="${g.cw * 16}" height="2" fill="${C.coral}"/>`)
    }
  })
  const css = `
    .v{opacity:0;animation:v 6s steps(1) infinite}
    @keyframes v{0%,88%,100%{opacity:0}12%{opacity:1}}
    .strike{transform:scaleX(0);animation:strike 6s linear infinite}
    @keyframes strike{0%,12%{transform:scaleX(0)}18%,88%{transform:scaleX(1)}88.1%,100%{transform:scaleX(0)}}`
  return { svg: out.join(''), css, reduced: '.v{opacity:1}.strike{transform:none}' }
}

// RAG chat: two retrievers, one fused ranking, an answer. Or no answer.
function fuse(g, col, row) {
  const base = [
    ['dense -+', 0, 0],
    ['+-> rrf ->', 7, 1],
    ['bm25  -+', 0, 2],
  ]
  const out = base.map(([t, c, y]) => g.put(t, col + c, row + y, C.deep))
  out.push(g.put('dense', col, row, C.mute), g.put('bm25', col, row + 2, C.mute), g.put('answer', col + 18, row + 1, C.ink, { face: 'monoMedium' }))
  out.push(g.put('else', col, row + 3, C.mute), g.put('"i don\'t know"', col + 7, row + 3, C.coral))
  // The light runs along the wiring, one step at a time.
  const steps = [
    [['-', 6, 0], ['-', 6, 2]],
    [['+', 7, 0], ['+', 7, 2]],
    [['+', 7, 1]],
    [['->', 8, 1]],
    [['rrf', 11, 1]],
    [['->', 15, 1]],
    [['answer', 18, 1]],
  ]
  steps.forEach((cells, i) => cells.forEach(([t, c, y]) => out.push(g.put(t, col + c, row + y, C.cyan, { face: 'monoMedium', attrs: light(i * 0.22) }))))
  const css = `
    .fl{opacity:0;animation:fl 3.3s steps(1) infinite}
    @keyframes fl{0%{opacity:1}14%,100%{opacity:0}}`
  return { svg: out.join(''), css, reduced: '' }
}

// Gedi: you, and the plans inside your radius.
function nearby(g, col, row, clipId = 'near') {
  const out = []
  const dots = []
  const you = [10, 1]
  const plans = [[4, 0], [20, 0], [16, 1], [2, 2], [12, 3], [22, 3]]
  const taken = new Set([you, ...plans].map(([c, y]) => `${c},${y}`))
  for (let y = 0; y < 4; y++) for (let c = 0; c < 23; c += 2) if (!taken.has(`${c},${y}`)) dots.push(['.', col + c, row + y])
  out.push(g.field(dots, C.line))
  const cx = g.x(col + you[0]) + g.cw / 2, cy = g.y(row + you[1]) + g.ch / 2
  out.push(`<clipPath id="${clipId}"><rect x="${r(g.x(col) - 4)}" y="${g.y(row)}" width="${g.cw * 23 + 8}" height="${g.ch * 4}"/></clipPath>`)
  out.push(`<g clip-path="url(#${clipId})">${[0, 1.3].map((d) => `<circle class="ring" style="animation-delay:${d}s;transform-origin:${r(cx)}px ${r(cy)}px" cx="${r(cx)}" cy="${r(cy)}" r="150" fill="none" stroke="${C.violet}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`).join('')}</g>`)
  plans.forEach(([c, y], i) => out.push(g.put('*', col + c, row + y, C.cyan, { face: 'monoBold', attrs: `class="pulse" style="animation-delay:${r(-i * 0.37)}s"` })))
  out.push(g.put('@', col + you[0], row + you[1], C.coral, { face: 'monoBold' }))
  const css = `
    .ring{opacity:0;animation:ring 2.6s linear infinite}
    @keyframes ring{0%{transform:scale(.04);opacity:.9}100%{transform:scale(1);opacity:0}}`
  return { svg: out.join(''), css, reduced: '' }
}

const ROWS = (compact) => (compact ? 8.5 : 6)
const ART = { researchpilot: verify, rag: fuse, gedi: nearby }

function row(p, i, compact) {
  const s = new Sheet()
  const W = compact ? 504 : 1008
  const H = ROWS(compact) * CH
  const g = grid(s, { cw: CW, ch: CH, ox: origin(compact) })
  const body = [rect(0, 0, W, 1, C.line)]
  const index = String(i + 1).padStart(2, '0')
  const face = { face: 'display', axes: { wght: 900, wdth: 100 }, tracking: 0.01 }
  let css = ''
  let reduced = ''
  if (compact) {
    body.push(g.put(index, 1, 1, C.coral, { face: 'monoBold' }))
    body.push(dot(g, 36 - p.state.length - 2, 1, STATE[p.state]), g.put(p.state, 36 - p.state.length, 1, STATE[p.state], { face: 'monoMedium' }))
    const size = Math.min(42, s.fit(p.name, 35 * CW, face))
    body.push(s.text(p.name, { ...face, size, x: g.x(1), y: g.y(4) - 5, fill: C.ink }).svg)
    wrap(p.line, 36).forEach((line, n) => body.push(g.put(line, 1, 4.4 + n, C.ink)))
    body.push(g.put(p.stack.split(' ').join('  '), 1, 6.6, C.violet))
  } else {
    body.push(g.put(index, 2, 1.4, C.coral, { face: 'monoBold' }))
    const name = s.text(p.name, { ...face, size: 44, x: g.x(5), y: g.y(3) - 11, fill: C.ink })
    const at = Math.ceil((name.right - g.x(0)) / CW) + 2
    body.push(name.svg, dot(g, at, 1.4, STATE[p.state]), g.put(p.state, at + 2, 1.4, STATE[p.state], { face: 'monoMedium' }))
    body.push(g.put(p.line, 5, 3.1, C.ink), g.put(p.stack.split(' ').join('  '), 5, 4.1, C.violet))
    const art = ART[p.id](g, 53, 1)
    body.push(art.svg)
    css = art.css
    reduced = art.reduced
  }
  const style = css + MOTION + (reduced ? `@media (prefers-reduced-motion:reduce){${reduced}}` : '')
  return svg({ W, H, sheet: s, body: body.join(''), style, title: `${index} ${p.name}, ${p.state.toLowerCase()}. ${p.line} Built with ${p.stack.split(' ').join(', ')}.` })
}

function cell(p, compact) {
  const s = new Sheet()
  const W = compact ? 96 : 192
  const H = ROWS(compact) * CH
  const g = grid(s, { cw: CW, ch: CH, ox: origin(compact, compact ? 504 : 1008) })
  const body = [rect(0, 0, W, H, C.panel), rect(0, 0, W, 1, C.line), rect(0, 0, 1, H, C.line)]
  if (compact) body.push(chase(g, 1, 3.2), g.put(p.cell.short, 1, 4.2, C.ink))
  else body.push(chase(g, 2, 2), g.put(p.cell.label, 2, 3, C.ink))
  return svg({ W, H, sheet: s, body: body.join(''), style: MOTION, title: `${p.name}: ${p.cell.label}` })
}

// The prompt above the listing.
function ls(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const H = CH * 2
  const g = grid(s, { cw: CW, ch: CH, ox: origin(compact), oy: CH / 2 })
  const cols = compact ? 46 : 92
  const pad = compact ? 1 : 2
  const ps = `${me.handle} ~ %`
  const total = `total ${projects.length}`
  const body = [g.put(ps, pad, 0, C.violet, { face: 'monoMedium' }), g.put('ls work/', pad + ps.length + 1, 0, C.ink), g.put(total, cols - pad - total.length, 0, C.mute)]
  return svg({ W, H, sheet: s, body: body.join(''), title: `${ps} ls work/ (${total})` })
}

const pieces = { ls }
projects.forEach((p, i) => {
  pieces[`work-${p.id}`] = (compact) => row(p, i, compact)
  pieces[`work-${p.id}-go`] = (compact) => cell(p, compact)
})
export default pieces
