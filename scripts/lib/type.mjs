// Text is drawn as outlines, so the artwork looks the same on every machine and
// does not depend on fonts GitHub will not load. Each glyph is stored once in
// <defs> and placed with <use>, which keeps the files small.
import * as fontkit from 'fontkit'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const file = (pkg, name) => require.resolve(`${pkg}/files/${name}`)

const FACES = {
  // Archivo: the grotesque used for headings (width and weight are both variable).
  display: { path: file('@fontsource-variable/archivo', 'archivo-latin-wdth-normal.woff2') },
  // Instrument Serif: the one soft voice, for sentences.
  serif: { path: file('@fontsource/instrument-serif', 'instrument-serif-latin-400-normal.woff2') },
  serifItalic: { path: file('@fontsource/instrument-serif', 'instrument-serif-latin-400-italic.woff2') },
  // JetBrains Mono: labels, numbers, anything that reads as data.
  mono: { path: file('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff2') },
  monoMedium: { path: file('@fontsource/jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff2') },
}

const loaded = new Map()
export function registerFace(name, path) {
  FACES[name] = { path }
}
function face(name, axes) {
  const key = name + JSON.stringify(axes || {})
  if (!loaded.has(key)) {
    if (!FACES[name]) throw new Error(`Unknown face: ${name}`)
    const base = fontkit.openSync(FACES[name].path)
    loaded.set(key, { font: axes ? base.getVariation(axes) : base, key })
  }
  return loaded.get(key)
}

const round = (n) => Math.round(n * 100) / 100

// One Sheet per SVG file: it collects the glyph outlines that file needs.
export class Sheet {
  constructor() {
    this.glyphs = new Map()
  }

  // Returns { svg, width }. `x,y` is the left end of the baseline.
  text(str, { x = 0, y = 0, size = 16, face: faceName = 'mono', axes, fill, tracking = 0, anchor = 'start', attrs = '' } = {}) {
    const { font, key } = face(faceName, axes)
    const scale = size / font.unitsPerEm
    const run = font.layout(String(str))
    const track = tracking * font.unitsPerEm // tracking is given in em
    let pen = 0
    const uses = []
    run.glyphs.forEach((glyph, i) => {
      const pos = run.positions[i]
      if (glyph.id === 0) throw new Error(`"${faceName}" has no glyph for a character in: ${str}`)
      const d = glyph.path.toSVG()
      if (d) {
        const id = this.#glyphId(key, glyph.id, d)
        const gx = Math.round(pen + pos.xOffset)
        uses.push(`<use href="#${id}"${gx ? ` x="${gx}"` : ''}/>`)
      }
      pen += pos.xAdvance + track
    })
    const width = (pen - (run.glyphs.length ? track : 0)) * scale
    const left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x
    const svg =
      `<g transform="translate(${round(left)} ${round(y)}) scale(${round(scale * 1000) / 1000} ${-round(scale * 1000) / 1000})"` +
      `${fill ? ` fill="${fill}"` : ''}${attrs ? ' ' + attrs : ''}>${uses.join('')}</g>`
    return { svg, width, left, right: left + width }
  }

  measure(str, opts = {}) {
    const { font } = face(opts.face || 'mono', opts.axes)
    const run = font.layout(String(str))
    const track = (opts.tracking || 0) * font.unitsPerEm
    const total = run.positions.reduce((sum, p) => sum + p.xAdvance + track, 0) - (run.glyphs.length ? track : 0)
    return (total * (opts.size || 16)) / font.unitsPerEm
  }

  // Font size at which `str` is exactly `width` wide.
  fit(str, width, opts = {}) {
    return width / this.measure(str, { ...opts, size: 1 })
  }

  metrics(opts = {}) {
    const { font } = face(opts.face || 'mono', opts.axes)
    const s = (opts.size || 16) / font.unitsPerEm
    return { cap: font.capHeight * s, x: font.xHeight * s, ascent: font.ascent * s, descent: font.descent * s }
  }

  #glyphId(faceKey, glyphId, d) {
    const key = `${faceKey}:${glyphId}`
    if (!this.glyphs.has(key)) this.glyphs.set(key, { id: 'g' + this.glyphs.size.toString(36), d: compact(d) })
    return this.glyphs.get(key).id
  }

  defs() {
    return [...this.glyphs.values()].map((g) => `<path id="${g.id}" d="${g.d}"/>`).join('')
  }
}

// Glyph outlines are in font units (about 1000 per em), so whole numbers are plenty.
function compact(d) {
  return d
    .replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n))))
    .replace(/\s+/g, ' ')
    .replace(/ ?([MLQCZ]) ?/g, '$1')
    .replace(/ -/g, '-')
    .trim()
}
