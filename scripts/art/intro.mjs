// The introduction, set as one statement.
import { Sheet } from '../lib/type.mjs'
import { C, SERIF, flow, hair, svg } from '../lib/kit.mjs'
import { me } from '../content.mjs'

function intro(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const x = compact ? 28 : 110
  const size = compact ? 33 : 29.5
  const leading = compact ? 42 : 40
  const top = compact ? 62 : 64
  const runs = me.intro.map((run) => ({ text: run.text, fill: run.hi ? C.lime : run.dim ? C.mute : C.ink }))
  const text = flow(s, runs, { ...SERIF, x, y: top, width: compact ? W - 56 : 960, size, leading })
  const H = Math.round(text.bottom + (compact ? 40 : 42))
  return svg({ W, H, sheet: s, body: hair(0, 0.5, W, 0.5) + text.svg, title: me.intro.map((run) => run.text).join(' ') })
}

export default { intro }
