// Draws the SVG files in assets/ and writes README.md, both from scripts/content.mjs.
//   npm install && npm run build
// Each piece has two files: name.svg for desktop and name-s.svg for phones.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, 'assets')
fs.mkdirSync(outDir, { recursive: true })

const pieces = {}
for (const file of fs.readdirSync(path.join(root, 'scripts', 'art')).sort()) Object.assign(pieces, (await import(`./art/${file}`)).default)

let total = 0
for (const [name, draw] of Object.entries(pieces))
  for (const compact of [false, true]) {
    const file = `${name}${compact ? '-s' : ''}.svg`
    const out = draw(compact)
    fs.writeFileSync(path.join(outDir, file), out)
    total += out.length
    console.log(file.padEnd(28), (out.length / 1024).toFixed(1).padStart(6), 'kB')
  }
console.log('total'.padEnd(28), (total / 1024).toFixed(1).padStart(6), 'kB')

// README.md: one paragraph of pictures, so the pieces sit flush against each other.
// Pieces written on the same line share a row.
const { me, ticker, projects, stack, links } = await import('./content.mjs')
const attr = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const pic = (name, width, alt) =>
  `<picture><source media="(max-width: 1011px)" srcset="./assets/${name}-s.svg"><img src="./assets/${name}.svg" width="${width}" align="top" alt="${attr(alt)}"></picture>`
const to = (href, inner) => `<a href="${href}">${inner}</a>`
const lines = [
  pic('hero', '100%', `${me.name.join(' ')} (${me.handle}). ${me.answer}`),
  pic('ticker', '100%', ticker.join('. ') + '.'),
  pic('ls', '100%', 'Projects'),
  ...projects.map(
    (p, i) => to(p.href, pic(`work-${p.id}`, '84%', `${i + 1}. ${p.name} (${p.state.toLowerCase()}). ${p.line} ${p.stack.split(' ').join(', ')}.`)) + to(p.cell.href, pic(`work-${p.id}-go`, '16%', `${p.name}: ${p.cell.label}`)),
  ),
  pic('stack', '100%', `Stack. ${stack.map((group) => `${group.group}: ${group.items.join(', ')}`).join('. ')}.`),
  links.map((l) => to(l.href, pic(`link-${l.id}`, '33.33%', l.label))).join(''),
  pic('end', '100%', ''),
]
const readme = '<!-- Written by scripts/build.mjs. To change this page, edit scripts/content.mjs and run `npm run build`. -->\n\n' + `<p>\n${lines.join('\n')}\n</p>\n`
fs.writeFileSync(path.join(root, 'README.md'), readme)
const used = new Set([...readme.matchAll(/assets\/([\w-]+\.svg)/g)].map((m) => m[1]))
const made = new Set(fs.readdirSync(outDir))
for (const f of used) if (!made.has(f)) throw new Error(`README.md points at a missing file: ${f}`)
for (const f of made) if (!used.has(f)) throw new Error(`assets/${f} is not used by README.md`)
console.log('README.md'.padEnd(28), `${used.size} pictures`)
