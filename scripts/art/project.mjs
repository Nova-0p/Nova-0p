// One row per project, in two parts: the row itself (links to the code)
// and a small cell at the end (links to the demo, or to the evaluation).
import { Sheet } from '../lib/type.mjs'
import { C, TITLE, TEXT, MONO, arc, flow, hair, out, rect, svg, r } from '../lib/kit.mjs'
import { projects } from '../content.mjs'

// A small drawing of the one idea in each project.
const GLYPH = {
  // Lines of a draft; the one with nothing behind it is struck out.
  researchpilot: (x, y, k) =>
    [0, 1, 2, 3].map((i) => hair(x, y + (8 + i * 12) * k, x + [52, 40, 46, 30][i] * k, y + (8 + i * 12) * k, i === 2 ? C.t3 : C.mute)).join('') +
    `<path d="M${r(x - 4 * k)} ${r(y + 32 * k)}H${r(x + 50 * k)}" stroke="${C.lime}" stroke-width="${r(2 * k)}"/>`,
  // Two searches over the same documents; what both find is kept.
  rag: (x, y, k) =>
    `<circle cx="${r(x + 19 * k)}" cy="${r(y + 26 * k)}" r="${r(18 * k)}" fill="none" stroke="${C.mute}"/>` +
    `<circle cx="${r(x + 35 * k)}" cy="${r(y + 26 * k)}" r="${r(18 * k)}" fill="none" stroke="${C.mute}"/>` +
    `<path d="M${r(x + 27 * k)} ${r(y + 9.9 * k)}A${r(18 * k)} ${r(18 * k)} 0 0 1 ${r(x + 27 * k)} ${r(y + 42.1 * k)}A${r(18 * k)} ${r(18 * k)} 0 0 1 ${r(x + 27 * k)} ${r(y + 9.9 * k)}z" fill="${C.lime}"/>`,
  // You, your radius, and the plans inside and outside it.
  gedi: (x, y, k) =>
    arc(x + 26 * k, y + 26 * k, 22 * k, 1, 0, 360, C.mute) +
    `<circle cx="${r(x + 26 * k)}" cy="${r(y + 26 * k)}" r="${r(2.5 * k)}" fill="${C.ink}"/>` +
    rect(x + 33 * k, y + 14 * k, 6 * k, 6 * k, C.lime) +
    rect(x + 12 * k, y + 30 * k, 6 * k, 6 * k, C.lime) +
    `<rect x="${r(x + 49 * k)}" y="${r(y + 40 * k)}" width="${r(6 * k)}" height="${r(6 * k)}" fill="none" stroke="${C.mute}"/>`,
}

function row(project, index) {
  return (compact) => {
    const s = new Sheet()
    const W = compact ? 504 : 1008
    const mono = { ...MONO, size: compact ? 16 : 13.5 }
    const no = String(index + 1).padStart(2, '0')
    const body = [hair(0, 0.5, W, 0.5)]
    let H
    if (compact) {
      body.push(s.text(no, { ...mono, face: 'monoMedium', x: 28, y: 50, fill: C.lime }).svg)
      body.push(s.text(project.name, { ...TITLE, x: 72, y: 54, size: 34, fill: C.ink }).svg)
      const text = flow(s, [{ text: project.line, fill: C.mute }], { ...TEXT, x: 72, y: 90, width: W - 72 - 24, size: 20.5, leading: 28 })
      body.push(text.svg, s.text(project.stack, { ...mono, x: 72, y: text.bottom + 38, size: 14.5, fill: C.mute }).svg)
      H = Math.round(text.bottom + 66)
    } else {
      H = 128
      body.push(s.text(no, { ...mono, face: 'monoMedium', x: 40, y: 56, fill: C.lime }).svg)
      body.push(s.text(project.name, { ...TITLE, x: 110, y: 60, size: 35, fill: C.ink }).svg)
      body.push(s.text(project.line, { ...TEXT, x: 110, y: 93, size: 18, fill: C.mute }).svg)
      body.push(s.text(project.stack, { ...mono, x: W - 130, y: 56, anchor: 'end', fill: C.mute }).svg)
      body.push(GLYPH[project.id](W - 96, 38, 1))
    }
    return svg({ W, H, sheet: s, body: body.join(''), title: `${no} ${project.name}. ${project.line} ${project.stack.toLowerCase()}.` })
  }
}

function cell(project, index) {
  return (compact) => {
    const s = new Sheet()
    const W = compact ? 96 : 192
    // Must match the height of the row beside it.
    const H = Number(row(project, index)(compact).match(/viewBox="0 0 \d+ (\d+)"/)[1])
    const body = [hair(0, 0.5, W, 0.5), hair(0.5, 0, 0.5, H)]
    if (compact) {
      body.push(out(W / 2 - 8, 38, 16), s.text(project.cell.label, { ...MONO, face: 'monoMedium', size: 15, x: W / 2, y: 86, anchor: 'middle', fill: C.ink }).svg)
    } else {
      const label = s.text(project.cell.label, { ...MONO, face: 'monoMedium', size: 13.5, x: 40, y: 69, fill: C.ink })
      body.push(label.svg, out(label.right + 12, 58, 11))
    }
    return svg({ W, H, sheet: s, body: body.join(''), title: `${project.name}: ${project.cell.label.toLowerCase()}` })
  }
}

export default Object.fromEntries(projects.flatMap((p, i) => [[`work-${p.id}`, row(p, i)], [`work-${p.id}-go`, cell(p, i)]]))
