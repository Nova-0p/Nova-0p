// The activity strip: one small square per commit, one column per day.
// It is a dated record drawn from scripts/activity.json (npm run activity refreshes it),
// not a live widget, so it never breaks and never pretends to be current.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Sheet } from '../lib/type.mjs'
import { svg, line, cropMarks, r } from '../lib/draw.mjs'
import { dims, labeller } from '../lib/style.mjs'
import { activityRepos } from '../content.mjs'

const file = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'activity.json')
const data = JSON.parse(fs.readFileSync(file, 'utf8'))
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const DAY = 86400000
const stamp = (d) => `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]}`

function ledger(theme, compact) {
  const t = theme
  const s = new Sheet()
  const { W, M } = dims(compact)
  const label = labeller(s, t, compact)
  const out = []
  const x0 = compact ? M : 0
  const x1 = compact ? W - M : W

  const start = new Date(data.from + 'T00:00:00Z')
  const end = new Date(data.to + 'T00:00:00Z')
  const days = Math.round((end - start) / DAY) + 1
  const totals = activityRepos.map(({ repo }) => Object.values(data.repos[repo] || {}).reduce((a, b) => a + b, 0))

  // Legend: a filled square for the first repository, an open one for the second.
  const unit = compact ? 5 : 6
  const gap = compact ? 1.5 : 2
  const perColumn = 8
  const stackH = perColumn * (unit + gap)
  const swatch = (x, y, open) =>
    open
      ? `<rect x="${r(x + 0.75)}" y="${r(y + 0.75)}" width="${unit - 1.5}" height="${unit - 1.5}" fill="none" stroke="${t.ink}" stroke-width="1.5"/>`
      : `<rect x="${r(x)}" y="${r(y)}" width="${unit}" height="${unit}" fill="${t.ink}"/>`

  const chartX = compact ? x0 : 212
  let top = compact ? 0 : 8
  if (compact) {
    activityRepos.forEach((repo, i) => {
      const y = 50 + i * 28
      out.push(swatch(x0, y - 9, i === 1), label(repo.label, x0 + 18, y, { fill: t.ink }).svg, label(String(totals[i]), x1, y, { anchor: 'end', strong: true, fill: t.ink }).svg)
    })
    top = 106
  } else {
    activityRepos.forEach((repo, i) => {
      const y = top + 24 + i * 26
      out.push(swatch(0, y - 9, i === 1), label(repo.label, 18, y, { fill: t.ink }).svg, label(String(totals[i]), 176, y, { anchor: 'end', strong: true, fill: t.ink }).svg)
    })
  }

  const chartW = x1 - chartX
  const step = chartW / days
  const base = top + stackH + 6
  for (let d = 0; d < days; d++) {
    const date = new Date(start.getTime() + d * DAY)
    const key = date.toISOString().slice(0, 10)
    const dx = chartX + d * step
    let n = 0
    activityRepos.forEach(({ repo }, i) => {
      for (let c = 0; c < ((data.repos[repo] || {})[key] || 0); c++, n++) {
        const col = Math.floor(n / perColumn)
        const row = n % perColumn
        out.push(swatch(dx + col * (unit + gap), base - (row + 1) * (unit + gap), i === 1))
      }
    })
    // A tick for every day; a date under the first day, each Monday and the last day.
    const monday = date.getUTCDay() === 1
    const named = d === 0 || d === days - 1 || (monday && d > 2 && d < days - 3)
    out.push(line(dx + 0.5, base + 6, dx + 0.5, base + (named ? 14 : 10), named ? t.ink : t.rule))
    if (named) out.push(label(stamp(date), d === days - 1 ? x1 : dx, base + (compact ? 34 : 32), { anchor: d === days - 1 ? 'end' : 'start', size: compact ? 15 : 12.5 }).svg)
  }
  out.push(line(chartX, base + 6, x1, base + 6, t.rule))

  const H = Math.round(base + (compact ? 62 : 42))
  if (compact) out.unshift(cropMarks(W, H, t.mute, 12, 7))
  const title =
    `Commits per day from ${stamp(start)} to ${stamp(end)} ${end.getUTCFullYear()}: ` +
    activityRepos.map((repo, i) => `${repo.label.toLowerCase()} ${totals[i]}`).join(', ') +
    '.'
  return svg({ W, H, theme: t, sheet: s, body: out.join(''), title, solid: compact })
}

export default { ledger }
