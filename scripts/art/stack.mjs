// `cat stack`: four lines, one per kind of work. A light checks each tool in turn.
import { Sheet } from '../lib/type.mjs'
import { C, CW, CH, origin, grid, rect, svg, r } from '../lib/kit.mjs'
import { me, stack } from '../content.mjs'

function draw(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const rows = compact ? 12 : 7
  const H = rows * CH
  const g = grid(s, { cw: CW, ch: CH, ox: origin(compact) })
  const pad = compact ? 1 : 2
  const ps = `${me.handle} ~ %`
  const body = [rect(0, 0, W, 1, C.line), g.put(ps, pad, 1, C.violet, { face: 'monoMedium' }), g.put('cat stack', pad + ps.length + 1, 1, C.ink)]
  const per = compact ? 2 : 4
  const at = compact ? [12, 29] : [14, 32, 50, 68]
  let n = 0
  const count = stack.reduce((sum, group) => sum + group.items.length, 0)
  const beat = 0.4
  stack.forEach((group, gi) => {
    const top = compact ? 3 + gi * 2 : 2 + gi
    body.push(g.put(group.group, pad, top, C.coral, { face: 'monoMedium' }))
    group.items.forEach((item, i) => {
      const col = at[i % per], row = top + Math.floor(i / per)
      body.push(g.put(item, col, row, C.ink), g.put(item, col, row, C.cyan, { face: 'monoMedium', attrs: `class="fl" style="animation-delay:${r(n++ * beat)}s"` }))
    })
  })
  const style = `
    .fl{opacity:0;animation:fl ${r(count * beat)}s steps(1) infinite}
    @keyframes fl{0%{opacity:1}${r(100 / count)}%,100%{opacity:0}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}}`
  return svg({ W, H, sheet: s, body: body.join(''), style, title: `Stack. ${stack.map((group) => `${group.group}: ${group.items.join(', ')}`).join('. ')}.` })
}

export default { stack: draw }
