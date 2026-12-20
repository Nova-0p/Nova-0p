// Draws the SVG files in assets/ and writes README.md, both from scripts/content.mjs.
//   npm install && npm run build
// Each piece has two files: name.svg for desktop and name-s.svg for phones.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { me, projects, stack, links } from './content.mjs'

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
    console.log(file.padEnd(26), (out.length / 1024).toFixed(1).padStart(6), 'kB')
  }
console.log('total'.padEnd(26), (total / 1024).toFixed(1).padStart(6), 'kB')

// The README is one block of pictures that sit flush against each other, like one sheet.
// Two pictures on the same line of this file share a row on the page, so those lines
// must not be broken.
const attr = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
const pic = (name, width, alt) =>
  `<picture><source media="(max-width: 1011px)" srcset="./assets/${name}-s.svg"><img src="./assets/${name}.svg" width="${width}" align="top" alt="${attr(alt)}"></picture>`
const to = (href, inner) => `<a href="${href}">${inner}</a>`

const lines = [
  pic('header', '100%', `${me.name} (${me.handle}), ${me.role.toLowerCase()}. ${me.tagline}`),
  pic('intro', '100%', me.intro.map((run) => run.text).join(' ')),
  ...projects.map(
    (p) =>
      to(p.href, pic(`work-${p.id}`, '84%', `${p.name}. ${p.line} Open the code.`)) +
      to(p.cell.href, pic(`work-${p.id}-go`, '16%', `${p.name}: ${p.cell.label.toLowerCase()}`)),
  ),
  pic('stack', '100%', stack.map((g) => `${g.group}: ${g.items.map((i) => i[0]).join(', ')}`).join('. ') + '.'),
  links.map((l) => to(l.href, pic(`link-${l.id}`, '33.33%', l.label))).join(''),
  pic('end', '100%', 'End.'),
]
const readme =
  '<!-- Written by scripts/build.mjs. To change this page, edit scripts/content.mjs and run `npm run build`. -->\n\n' +
  `<p>\n${lines.join('\n')}\n</p>\n`
fs.writeFileSync(path.join(root, 'README.md'), readme)
console.log('README.md'.padEnd(26), (readme.length / 1024).toFixed(1).padStart(6), 'kB')
