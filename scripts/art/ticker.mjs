// The band under the hero: four lines that scroll past, end to end, for ever.
import { Sheet } from '../lib/type.mjs'
import { C, CH, svg, r } from '../lib/kit.mjs'
import { ticker } from '../content.mjs'

function draw(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const H = CH * 3
  const size = 25
  const y = H / 2 + size * 0.345
  const one = []
  let x = 0
  for (const phrase of ticker) {
    const t = s.text(phrase, { face: 'display', axes: { wght: 800, wdth: 112 }, size, x, y, tracking: 0.04 })
    const mark = s.text('///', { face: 'monoBold', size: size * 0.8, x: t.right + 26, y: y - 1, attrs: 'fill-opacity=".45"' })
    one.push(t.svg, mark.svg)
    x = mark.right + 26
  }
  // Two copies side by side; the pair slides left by exactly one copy and starts over.
  const copies = Math.ceil(W / x) + 1
  const body =
    `<rect width="${W}" height="${H}" fill="${C.coral}"/>` +
    `<g class="run" fill="${C.bg}">${Array.from({ length: copies }, (_, i) => `<g transform="translate(${r(i * x)} 0)">${one.join('')}</g>`).join('')}</g>`
  const style = `
    .run{animation:run ${r(x / 62)}s linear infinite}
    @keyframes run{to{transform:translateX(${r(-x)}px)}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}}`
  return svg({ W, H, sheet: s, body, style, title: ticker.join('. ') + '.' })
}

export default { ticker: draw }
