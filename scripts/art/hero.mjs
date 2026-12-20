// The hero. A field of characters fills the screen; code falls through it.
// The characters never move: what falls is light. The name is cut out of the
// field in blocks, and flares where the light crosses it.
import { Sheet } from '../lib/type.mjs'
import { C, grid, frame, coverage, seeded, rect, svg, r } from '../lib/kit.mjs'
import { me, status } from '../content.mjs'

const CODE = '01{}[]()<>/\\|=+-*;:.,_^~!?#$%&@0123456789abcdef'
const TICK = 0.08 // seconds: every stream moves on the same beat, so the picture redraws 12 times a second

function hero(compact) {
  const s = new Sheet()
  const W = compact ? 600 : 1200
  const cw = 13
  const ch = 22
  const cols = Math.floor(W / cw)
  const rows = compact ? 37 : 26
  const H = rows * ch
  const g = grid(s, { cw, ch, ox: (W - cols * cw) / 2 })
  const rand = seeded(compact ? 11 : 7)
  const pick = (set) => set[Math.floor(rand() * set.length)]

  // Layout, in cells.
  const L = compact
    ? { nameCol: 2, name: [2, 10], nameCols: 42, box: { col: 2, row: 19, cols: 42, rows: 10 }, prompt: 31, eggs: [['hello', 44, 2], ['stranger', 0, 8]] }
    : { nameCol: 3, name: [2, 11], nameCols: 57, box: { col: 66, row: 2, cols: 24, rows: 10 }, prompt: 21, eggs: [['hello', 71, 14], ['stranger', 78, 13], ['citeorcut', 86, 12]] }

  // 1. The name. Each cell is split in two, top and bottom, which makes a pixel 13 x 11:
  //    near enough square. A pixel is on when the heavy type covers half of it.
  const ph = ch / 2
  const px = { x: g.x, y: (row) => row * ph, cw, ch: ph }
  const type = { faceName: 'display', axes: { wght: 900, wdth: compact ? 80 : 88 }, tracking: 0.03 }
  const probe = coverage(me.name[0], { ...type, size: 100, x: 0, y: 0 }, px, 0, 0)
  const size = (L.nameCols * cw * 100) / probe.width
  const capRows = Math.round((size * 0.7) / ch)
  const on = Array.from({ length: rows * 2 }, () => new Array(cols).fill(false))
  me.name.forEach((word, i) => {
    const c = coverage(word, { ...type, size, x: g.x(L.nameCol), y: g.y(L.name[i] + capRows) }, px, cols, rows * 2)
    c.cells.forEach((line, y) => line.forEach((v, x) => (on[y][x] = on[y][x] || v >= 0.5)))
  })

  // 2. Solid areas: nothing falls behind the top bar, the status box or the prompt.
  const solid = (col, row) =>
    row === 0 || row >= L.prompt || (col >= L.box.col - 1 && col < L.box.col + L.box.cols + 1 && row >= L.box.row - 1 && row < L.box.row + L.box.rows + 1 && !compact) ||
    (compact && row >= L.box.row - 1 && row < L.box.row + L.box.rows + 1)

  // 3. One character per cell, except on the name and right around it, so its edge reads cleanly.
  const isLetter = (col, row) => row >= 0 && row < rows && col >= 0 && col < cols && (on[row * 2][col] || on[row * 2 + 1][col])
  const blocks = []
  for (let row = 0; row < rows * 2; row++) for (let col = 0; col < cols; col++) if (on[row][col]) blocks.push(`M${r(g.x(col) + 0.75)} ${r(row * ph + 0.75)}h${cw - 1.5}v${ph - 1.5}h${-(cw - 1.5)}z`)
  const name = blocks.join('')
  // Words hidden in the rain, top to bottom. They only show when a stream passes over them.
  const hidden = new Map()
  L.eggs.forEach(([word, col, row]) => [...word].forEach((c, i) => hidden.set(`${col},${row + i}`, c)))
  const rain = []
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      if (solid(col, row)) continue
      let near = false
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (isLetter(col + dx, row + dy)) near = true
      if (!near) rain.push([hidden.get(`${col},${row}`) || pick(CODE), col, row])
    }

  // 4. The falling light: one bar per stream, a soft tail and a hard head.
  const maxLen = 18
  const travel = rows + maxLen
  const bars = []
  const heads = []
  for (let col = 0; col < cols; col++) {
    const n = rand() < 0.5 ? 2 : 1
    for (let i = 0; i < n; i++) {
      const len = 5 + Math.floor(rand() * (maxLen - 5))
      const k = pick([1, 1, 2, 2, 2, 3])
      const delay = -r(Math.floor(rand() * travel) * TICK * k)
      const style = `class="k${k}" style="animation-delay:${delay}s"`
      bars.push(`<rect ${style} x="${r(g.x(col))}" y="${-len * ch}" width="${cw}" height="${len * ch}" fill="url(#tail)"/>`)
      heads.push(`<rect ${style} x="${r(g.x(col))}" y="${-ch}" width="${cw}" height="${ch}" fill="#fff"/>`)
    }
  }
  const defs =
    `<linearGradient id="tail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient>` +
    `<mask id="glow" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff" fill-opacity=".14"/><path d="${name}" fill="#fff" fill-opacity=".66"/>${bars.join('')}</mask>` +
    `<mask id="head" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">${heads.join('')}</mask>` +
    `<g id="rain">${g.field(rain)}</g><path id="name" d="${name}"/>`

  // The name: a shadow behind it, two colour ghosts that only show during the glitch, then the letters.
  const body = [`<use href="#name" class="glitch" x="${cw / 2}" y="${ph / 2}" fill="${C.deep}" fill-opacity=".55"/>`]
  body.push(`<use href="#name" class="ghost a" fill="${C.cyan}"/><use href="#name" class="ghost b" fill="${C.coral}"/>`)
  body.push(`<g mask="url(#glow)"><use href="#rain" fill="${C.violet}"/><use href="#name" class="glitch" fill="${C.ink}"/></g>`)
  body.push(`<g mask="url(#head)"><use href="#rain" fill="${C.cyan}"/><use href="#name" fill="#fff"/></g>`)

  // 5. Top bar.
  body.push(g.box(0, 0, cols, 1, C.panel), rect(0, ch - 0.5, W, 1, C.line))
  body.push(g.put(`${me.handle}@${me.host}`, 2, 0, C.ink, { face: 'monoMedium' }))
  if (!compact) body.push(g.put(':~', 2 + me.handle.length + me.host.length + 1, 0, C.mute), g.put(me.place, 30, 0, C.mute))
  const live = 'building'
  body.push(g.put(live, cols - 2 - live.length, 0, C.coral, { face: 'monoMedium' }))
  body.push(`<circle class="pulse" cx="${r(g.x(cols - 4 - live.length) + cw / 2)}" cy="${ch / 2}" r="4" fill="${C.coral}"/>`)

  // 6. Status box.
  const b = L.box
  body.push(g.box(b.col, b.row, b.cols, b.rows, C.panel), frame(g, b.col, b.row, b.cols, b.rows, C.deep, status.title))
  const inner = b.cols - 4
  let row = b.row + 1
  status.up.forEach((name) => {
    body.push(`<circle class="pulse" cx="${r(g.x(b.col + 2) + cw / 2)}" cy="${r(g.y(row) + ch / 2)}" r="3.5" fill="${C.cyan}"/>`)
    body.push(g.put(name, b.col + 4, row, C.ink), g.put('up', b.col + b.cols - 4, row, C.cyan))
    row++
  })
  body.push(g.put('-'.repeat(b.cols - 2), b.col + 1, row, C.deep), g.put(` ${status.evalTitle} `, b.col + 2, row, C.mute, { attrs: `stroke="${C.panel}" stroke-width="0"` }))
  body.push(g.box(b.col + 2, row, status.evalTitle.length + 2, 1, C.panel), g.put(` ${status.evalTitle} `, b.col + 2, row, C.mute))
  row++
  status.meters.forEach((m, mi) => {
    const value = m.value.toFixed(2)
    body.push(g.put(m.label, b.col + 2, row, C.ink), g.put(value, b.col + b.cols - 2 - value.length, row, C.cyan, { face: 'monoMedium' }))
    row++
    const filled = Math.round(m.value * inner)
    for (let i = 0; i < inner; i++) {
      const on = i < filled
      body.push(rect(g.x(b.col + 2 + i) + 1.5, g.y(row) + 5, cw - 3, ch - 12, on ? C.cyan : C.line, on ? `class="m" style="animation-delay:${r(0.6 + mi * 0.5 + i * 0.035)}s"` : ''))
    }
    row++
  })

  // 7. The prompt: a command is typed, the answer prints, the cursor waits.
  body.push(g.box(0, L.prompt, cols, rows - L.prompt, C.panel), rect(0, g.y(L.prompt), W, 1, C.line))
  const pr = L.prompt + 1
  const ps = `${me.handle} ~ %`
  body.push(g.put(ps, 2, pr, C.violet, { face: 'monoMedium' }), g.put(me.command, 2 + ps.length + 1, pr, C.ink))
  const cmdX = g.x(2 + ps.length + 1)
  // A cover slides off the command one character at a time; the cursor rides its edge.
  body.push(`<g class="type">${rect(cmdX, g.y(pr), me.command.length * cw + 2, ch, C.panel)}${rect(cmdX, g.y(pr) + 3, cw - 2, ch - 6, C.coral, 'class="c1"')}</g>`)
  const width = cols - 4
  const words = me.answer.split(' ')
  const lines = ['']
  for (const w of words) {
    if ((lines[lines.length - 1] + ' ' + w).trim().length > width) lines.push('')
    lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim()
  }
  lines.forEach((line, i) => body.push(`<g class="say" style="animation-delay:${r(1.7 + i * 0.12)}s">${g.put(line, 2, pr + 1 + i, C.cyan)}</g>`))
  const last = pr + 1 + lines.length
  body.push(`<g class="say" style="animation-delay:${r(1.9 + lines.length * 0.12)}s">${g.put(ps, 2, last, C.violet, { face: 'monoMedium' })}${rect(g.x(2 + ps.length + 1), g.y(last) + 3, cw - 2, ch - 6, C.coral, 'class="blink"')}</g>`)

  const dist = travel * ch
  const step = cw * me.command.length
  const style = `
    .k1,.k2,.k3{animation:fall linear infinite}
    .k1{animation-duration:${r(travel * TICK)}s;animation-timing-function:steps(${travel})}
    .k2{animation-duration:${r(travel * TICK * 2)}s;animation-timing-function:steps(${travel})}
    .k3{animation-duration:${r(travel * TICK * 3)}s;animation-timing-function:steps(${travel})}
    @keyframes fall{to{transform:translateY(${dist}px)}}
    .pulse{animation:pulse 1.6s steps(2,jump-none) infinite}
    @keyframes pulse{50%{opacity:.25}}
    .blink{animation:blink 1.06s steps(1) infinite}
    @keyframes blink{50%{opacity:0}}
    .m{animation:on .01s linear both}
    .say{animation:on .01s linear both}
    @keyframes on{from{opacity:0}to{opacity:1}}
    .type{animation:type .7s steps(${me.command.length}) .7s both}
    @keyframes type{from{transform:translateX(0)}to{transform:translateX(${step}px)}}
    .c1{animation:off .01s linear 1.6s both}
    @keyframes off{to{opacity:0}}
    .glitch{animation:glitch 9s steps(1) infinite}
    @keyframes glitch{0%,91%,95%,100%{transform:none}92%{transform:translateX(${cw}px)}93%{transform:translateX(${-cw}px)}94%{transform:translateX(${cw / 2}px)}}
    .ghost{opacity:0;animation:9s steps(1) infinite}
    .a{animation-name:ga}.b{animation-name:gb}
    @keyframes ga{0%,91%,95%,100%{opacity:0}92%,93%,94%{opacity:.7;transform:translateX(${-cw * 1.5}px)}}
    @keyframes gb{0%,91%,95%,100%{opacity:0}92%,93%,94%{opacity:.7;transform:translateX(${cw * 1.5}px)}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.type{display:none}}`

  const title = `${me.name.join(' ')} (${me.handle}). ${me.answer} Status: ${status.up.join(' and ')} are up. ${status.meters.map((m) => `${m.label} ${m.value.toFixed(2)}`).join(', ')}.`
  return svg({ W, H, sheet: s, body: body.join(''), style, title, defs })
}

export default { hero }
