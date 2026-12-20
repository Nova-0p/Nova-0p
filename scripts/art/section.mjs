// Section markers and the closing mark. These have no background of their own,
// so they sit directly on the page and line up with the text.
import { Sheet } from '../lib/type.mjs'
import { svg, line, rect } from '../lib/draw.mjs'
import { HEADING, dims, labeller } from '../lib/style.mjs'
import { sections } from '../content.mjs'

function marker(section) {
  return (theme, compact) => {
    const t = theme
    const s = new Sheet()
    const { W, M } = dims(compact)
    const label = labeller(s, t, compact)
    const x0 = compact ? M : 0
    const H = compact ? 84 : 76
    const base = compact ? 53 : 52
    const out = compact ? [] : [line(0, 1, W, 1, t.ink, 1.5)]
    out.push(label(section.no, x0, base - 1, { strong: true, fill: t.accent }).svg)
    out.push(s.text(section.title, { ...HEADING, x: x0 + (compact ? 46 : 94), y: base, size: compact ? 30 : 29, fill: t.ink }).svg)
    if (!compact) out.push(label(section.note, W, base - 1, { anchor: 'end' }).svg)
    return svg({ W, H, theme: t, sheet: s, body: out.join(''), title: `${section.no} — ${section.title}`, solid: compact })
  }
}

function colophon(theme, compact) {
  const t = theme
  const s = new Sheet()
  const { W, M } = dims(compact)
  const label = labeller(s, t, compact)
  const x0 = compact ? M : 0
  const out = compact ? [] : [line(0, 1, W, 1, t.ink, 1.5)]
  const y = compact ? 48 : 38
  ;[t.ink, t.mute, t.rule, t.accent].forEach((c, i) => out.push(rect(x0 + i * 16, y - 12, 13, 13, c)))
  out.push(label('END OF PROOF', x0 + 80, y, { strong: true, fill: t.ink }).svg)
  const credit = 'SET IN ARCHIVO, INSTRUMENT SERIF AND JETBRAINS MONO'
  if (compact) out.push(label('ARCHIVO · INSTRUMENT SERIF', x0, y + 32).svg, label('JETBRAINS MONO', x0, y + 56).svg)
  else out.push(label(credit, W, y, { anchor: 'end' }).svg)
  return svg({ W, H: compact ? 134 : 56, theme: t, sheet: s, body: out.join(''), title: `End of proof. ${credit.toLowerCase()}.`, solid: compact })
}

export default {
  ...Object.fromEntries(sections.map((sec) => [`section-${sec.id}`, marker(sec)])),
  colophon,
}
