// The masthead: the name, set wide, above a short proof.
import { Sheet } from '../lib/type.mjs'
import { svg, line, rect, cropMarks, registration, r } from '../lib/draw.mjs'
import { DISPLAY as NAME, SERIF, dims, labeller } from '../lib/style.mjs'
import { profile } from '../content.mjs'

export function hero(theme, compact = false) {
  const t = theme
  const s = new Sheet()
  const { W, M } = dims(compact)
  const inner = W - 2 * M
  const out = []
  const label = labeller(s, t, compact)

  // Top strip.
  let y = compact ? 52 : 60
  out.push(label(profile.handle, M, y, { strong: true, fill: t.ink }).svg)
  if (compact) {
    out.push(label(profile.place, W - M - 34, y, { anchor: 'end' }).svg)
  } else {
    out.push(label(profile.role, M + 282, y).svg)
    out.push(label(`${profile.place} — ${profile.coords}`, M + 610, y).svg)
  }
  out.push(registration(W - M - 9, y - 4.5, 5.5, t.mute))
  y += 18
  out.push(line(M, y, W - M, y, t.ink, 1.5))

  // The name. On a wide sheet it runs margin to margin; on a narrow one it stacks.
  const words = compact ? profile.name.split(' ') : [profile.name]
  const size = Math.min(...words.map((w) => s.fit(w, inner, NAME)))
  const cap = s.metrics({ ...NAME, size }).cap
  y += compact ? 30 : 42
  for (const w of words) {
    y += cap
    out.push(s.text(w, { ...NAME, x: M, y, size, fill: t.ink }).svg)
    y += compact ? 34 : 0
  }
  if (compact) {
    y += 6
    out.push(label(profile.role, M, y + 10).svg)
    y += 10
  }
  y += compact ? 24 : 44
  out.push(line(M, y, W - M, y, t.ink, 1.5))

  // The proof: number, claim, verdict.
  const colNo = M
  const colClaim = compact ? M + 48 : M + 94
  const colVerdict = compact ? colClaim : M + 880
  const claimWidth = compact ? W - M - colClaim : colVerdict - colClaim - 24
  const serif = { ...SERIF, size: compact ? 31 : 33 }
  const leading = compact ? 37 : 40

  y += 27
  out.push(label('Nº', colNo, y).svg, label('CLAIM', colClaim, y).svg)
  if (!compact) out.push(label('VERDICT', colVerdict, y).svg)
  y += 13
  out.push(line(M, y, W - M, y, t.rule))

  const rows = []
  profile.claims.forEach((claim, i) => {
    const removed = claim.verdict === 'removed'
    const lines = wrap(s, claim.text, claimWidth, serif)
    const top = y
    y += compact ? 44 : 49
    const first = y
    out.push(label(String(i + 1).padStart(2, '0'), colNo, first - 2, { fill: removed ? t.accent : t.mute }).svg)

    const text = []
    const strikes = []
    lines.forEach((ln, k) => {
      const placed = s.text(ln, { ...serif, x: colClaim, y: first + k * leading })
      text.push(placed.svg)
      if (removed) {
        const sy = first + k * leading - s.metrics(serif).x * 0.52
        strikes.push(
          `<path class="strike s${k}" pathLength="1" d="M${r(colClaim - 8)} ${r(sy)}H${r(placed.right + 8)}" stroke="${t.accent}" stroke-width="2.5" fill="none"/>`,
        )
      }
    })
    out.push(`<g fill="${t.ink}"${removed ? ' class="dim" opacity=".4"' : ''}>${text.join('')}</g>`, ...strikes)
    y = first + (lines.length - 1) * leading

    // Verdict: beside the claim on a wide sheet, under it on a narrow one.
    const vy = compact ? y + 30 : first - 2
    if (compact) y += 30
    let verdict
    if (removed) {
      verdict =
        `<path d="M${colVerdict} ${vy - 9}l8 8m0 -8l-8 8" stroke="${t.accent}" stroke-width="1.6" fill="none"/>` +
        label('NO SOURCE — REMOVED', colVerdict + 20, vy, { strong: true, fill: t.accent }).svg
    } else {
      const word = label('SUPPORTED', colVerdict + 20, vy, { fill: t.ink })
      const n = String(claim.source)
      verdict =
        `<path d="M${colVerdict} ${vy - 5}l3 3.5l6 -8" stroke="${t.ink}" stroke-width="1.6" fill="none"/>` +
        word.svg +
        rect(word.right + 12, vy - 14.5, 21, 20, t.ink) +
        label(n, word.right + 22.5, vy, { strong: true, anchor: 'middle', fill: t.paper }).svg
    }
    out.push(`<g class="v v${i}">${verdict}</g>`)
    y += compact ? 20 : 21
    rows.push({ top, bottom: y })
    if (i < profile.claims.length - 1) out.push(line(M, y, W - M, y, t.rule))
  })
  out.push(line(M, y, W - M, y, t.ink, 1.5))

  // Foot: the colour bar a printer leaves on a proof, and the tally.
  y += compact ? 30 : 34
  const sw = 13
  ;[t.ink, t.mute, t.rule, t.accent].forEach((c, i) => out.push(rect(M + i * (sw + 3), y - sw + 2, sw, sw, c)))
  const removedCount = profile.claims.filter((c) => c.verdict === 'removed').length
  const tally = `${profile.claims.length} CLAIMS · ${removedCount} REMOVED · ${profile.claims.length - removedCount} SUPPORTED`
  out.push(label(tally, W - M, y, { anchor: 'end' }).svg)
  y += compact ? 30 : 34

  const H = Math.round(y)
  out.unshift(cropMarks(W, H, t.mute, compact ? 12 : 20, compact ? 7 : 12))

  // The check runs once: the cursor drops down the rows, the empty sentence is
  // struck, the verdicts land. With motion switched off the finished proof shows.
  const cursorKeys = rows
    .map((row, i) => `${r(8 + i * 22)}%,${r(8 + (i + 1) * 22 - 0.01)}%{transform:translateY(${Math.round(row.top - rows[0].top)}px);opacity:1}`)
    .join('')
  const style = `
    .strike{stroke-dasharray:1;animation:draw .55s cubic-bezier(.65,0,.2,1) both}
    .s0{animation-delay:1.1s}.s1{animation-delay:1.55s}.s2{animation-delay:2s}
    .dim{animation:dim .6s linear 1.2s both}
    .v{animation:land .01s linear both}
    .v0{animation-delay:${compact ? 2 : 1.7}s}.v1{animation-delay:2.7s}.v2{animation-delay:3.4s}
    .cursor{opacity:0;animation:scan 4s steps(1,end) .5s both}
    @keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
    @keyframes dim{from{opacity:1}to{opacity:.4}}
    @keyframes land{from{opacity:0}to{opacity:1}}
    @keyframes scan{0%{opacity:0}${cursorKeys}${r(8 + rows.length * 22)}%,100%{opacity:0}}
    @media (prefers-reduced-motion:reduce){.strike,.dim,.v,.cursor{animation:none}}`
  out.push(`<rect class="cursor" x="${M - (compact ? 12 : 16)}" y="${r(rows[0].top + 1)}" width="4" height="${r(rows[0].bottom - rows[0].top - 2)}" fill="${t.accent}"/>`)

  const title = `${profile.name} — ${profile.role.toLowerCase()}, ${profile.place}. A proof of three claims: one removed for having no source, two supported.`
  return svg({ W, H, theme: t, sheet: s, body: out.join(''), style, title })
}

// Break a sentence into lines no wider than `width`.
export function wrap(sheet, str, width, opts) {
  const lines = []
  let current = ''
  for (const word of str.split(' ')) {
    const next = current ? `${current} ${word}` : word
    if (current && sheet.measure(next, opts) > width) {
      lines.push(current)
      current = word
    } else current = next
  }
  if (current) lines.push(current)
  return lines
}
