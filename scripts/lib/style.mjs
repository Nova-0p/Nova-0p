// The three voices of the identity, and the sizes they are set at.
// A wide sheet is 1200 units across and is shown at about 900 px;
// a narrow one is 600 units across and is shown at about 310 px on a phone,
// so type on the narrow sheet is set larger to stay readable.
export const DISPLAY = { face: 'display', axes: { wght: 900, wdth: 125 }, tracking: -0.03 }
export const HEADING = { face: 'display', axes: { wght: 800, wdth: 125 }, tracking: -0.02 }
export const NAME_TEXT = { face: 'display', axes: { wght: 500, wdth: 100 }, tracking: 0 }
export const SERIF = { face: 'serif', tracking: -0.005 }
export const ITALIC = { face: 'serifItalic', tracking: 0 }

export const dims = (compact) => ({
  W: compact ? 600 : 1200,
  M: compact ? 28 : 48, // margin inside a solid plate
  label: compact ? 18 : 14,
})

// Returns a function that sets a small capital label in the mono face.
export function labeller(sheet, theme, compact) {
  const size = dims(compact).label
  return (str, x, y, o = {}) =>
    sheet.text(str, { face: o.strong ? 'monoMedium' : 'mono', size, tracking: 0.07, x, y, fill: theme.mute, ...o })
}
