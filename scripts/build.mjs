// Draws every SVG in assets/. Each piece comes in three files:
//   name-light.svg   wide, for GitHub's light theme
//   name-dark.svg    wide, for GitHub's dark theme
//   name-s.svg       narrow, for phones; it carries both colour schemes and
//                    switches by itself, and always has its own background
//
//   npm install
//   npm run build
//
// Words and data: scripts/content.mjs. Colours: scripts/lib/draw.mjs.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { THEMES, adaptive } from './lib/draw.mjs'
import { hero } from './art/hero.mjs'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const outDir = path.join(root, 'assets')
fs.mkdirSync(outDir, { recursive: true })

// name -> (theme, compact) => svg string
const pieces = { hero }
for (const extra of ['section', 'researchpilot', 'gedi', 'toolkit', 'ledger', 'colophon']) {
  const file = path.join(root, 'scripts', 'art', `${extra}.mjs`)
  if (fs.existsSync(file)) Object.assign(pieces, (await import(`./art/${extra}.mjs`)).default)
}

const only = process.argv[2]
let total = 0
for (const [name, draw] of Object.entries(pieces)) {
  if (only && !name.startsWith(only)) continue
  const files = {
    [`${name}-light.svg`]: draw(THEMES.light, false),
    [`${name}-dark.svg`]: draw(THEMES.dark, false),
    [`${name}-s.svg`]: adaptive(draw(THEMES.light, true)),
  }
  for (const [file, out] of Object.entries(files)) {
    fs.writeFileSync(path.join(outDir, file), out)
    total += out.length
    console.log(file.padEnd(34), (out.length / 1024).toFixed(1).padStart(6), 'kB')
  }
}
console.log('total'.padEnd(34), (total / 1024).toFixed(1).padStart(6), 'kB')
