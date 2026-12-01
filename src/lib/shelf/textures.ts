import type { ShelfSet } from "@/lib/shelf/types"

export interface ShelfPalette {
  ink: string
  paper: string
  cream: string
  mint: string
  /** The purple behind the shelf. */
  stage: string
  accents: string[]
}

// Canvas and WebGL can't read Tailwind classes, so colours come from the same
// CSS variables the rest of the storefront uses.
export function readPalette(): ShelfPalette {
  const styles = getComputedStyle(document.documentElement)
  const read = (name: string) => styles.getPropertyValue(name).trim()
  return {
    ink: read("--color-ink"),
    paper: read("--color-paper"),
    cream: read("--color-cream"),
    mint: read("--color-brand-mint"),
    stage: read("--color-brand-indigo"),
    accents: [
      read("--color-brand-pink"),
      read("--color-brand-indigo"),
      read("--color-brand-orange"),
      read("--color-brand-sky"),
      read("--color-brand-yellow"),
      read("--color-brand-mint"),
    ],
  }
}

const DISPLAY = '"Bricolage Grotesque", "Arial Black", sans-serif'
const BODY = '"Space Grotesk", Arial, sans-serif'
const MONO = '"JetBrains Mono", Menlo, monospace'

export const SHELF_FONTS = [
  `800 38px ${DISPLAY}`,
  `700 26px ${BODY}`,
  `500 24px ${MONO}`,
]

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
) {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  // Keep the whole last line and append the ellipsis, dropping words only if
  // the result no longer fits.
  const words = kept[maxLines - 1].split(" ")
  while (
    words.length > 1 &&
    ctx.measureText(`${words.join(" ")}…`).width > maxWidth
  ) {
    words.pop()
  }
  kept[maxLines - 1] = `${words.join(" ")}…`
  return kept
}

function newCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("2D canvas is not available")
  return { canvas, ctx }
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("lt-LT", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })

const TAG_W = 1024
const TAG_H = 512

// Readable text colour on an accent: ink on light fills, paper on dark ones.
function onAccent(accent: string, palette: ShelfPalette) {
  const value = parseInt(accent.replace("#", ""), 16)
  // WCAG relative luminance: linearise the channels first. Ink beats paper as
  // text colour on anything brighter than about 0.179.
  const channel = (shift: number) => {
    const c = ((value >> shift) & 255) / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  }
  const luminance =
    0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0)
  return luminance > 0.179 ? palette.ink : palette.paper
}

function drawCheck(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.beginPath()
  ctx.moveTo(cx - 10, cy + 1)
  ctx.lineTo(cx - 3, cy + 8)
  ctx.lineTo(cx + 11, cy - 8)
  ctx.stroke()
}

export function drawFilledTag(
  set: ShelfSet,
  index: number,
  palette: ShelfPalette
) {
  const { canvas, ctx } = newCanvas(TAG_W, TAG_H)
  const accent = palette.accents[index % palette.accents.length]
  const bandText = onAccent(accent, palette)

  // Card body, with the ink border the rest of the storefront uses.
  ctx.fillStyle = palette.ink
  roundRect(ctx, 0, 0, TAG_W, TAG_H, 60)
  ctx.fill()
  ctx.save()
  roundRect(ctx, 16, 16, TAG_W - 32, TAG_H - 32, 46)
  ctx.clip()
  ctx.fillStyle = palette.paper
  ctx.fillRect(0, 0, TAG_W, TAG_H)

  // Header band: the set's accent colour, the return status and its date.
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, TAG_W, 118)
  ctx.fillStyle = palette.ink
  ctx.fillRect(0, 118, TAG_W, 6)
  ctx.lineWidth = 6
  ctx.strokeStyle = palette.ink
  ctx.fillStyle = palette.mint
  ctx.beginPath()
  ctx.arc(84, 68, 24, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  drawCheck(ctx, 84, 68)
  ctx.fillStyle = bandText
  ctx.textBaseline = "middle"
  ctx.font = `800 34px ${DISPLAY}`
  ctx.fillText("GRĄŽINTA", 126, 70)
  ctx.textAlign = "right"
  ctx.font = `500 28px ${MONO}`
  ctx.fillText(formatDate(set.returnedAt), TAG_W - 52, 70)
  ctx.textAlign = "left"

  // Title.
  ctx.textBaseline = "alphabetic"
  ctx.fillStyle = palette.ink
  ctx.font = `800 52px ${DISPLAY}`
  const lines = wrapLines(ctx, set.title.toUpperCase(), 940, 3)
  const top = lines.length === 3 ? 188 : 206
  lines.forEach((line, i) => ctx.fillText(line, 44, top + i * 56))

  // Stat strip: pieces, age and Briksių value.
  const stats = [
    [String(set.pieces), "DETALIŲ"],
    [set.minAge ? `${set.minAge}+` : "–", "AMŽIUS"],
    [set.value == null ? "–" : String(set.value), "BRIKSIŲ"],
  ]
  const cell = (TAG_W - 32) / 3
  ctx.fillStyle = palette.ink
  ctx.fillRect(16, 372, TAG_W - 32, 6)
  ctx.textAlign = "center"
  stats.forEach(([value, label], i) => {
    const cx = 16 + cell * i + cell / 2
    if (i > 0) ctx.fillRect(16 + cell * i - 3, 378, 6, 140)
    ctx.fillStyle = palette.ink
    ctx.font = `800 46px ${DISPLAY}`
    ctx.fillText(value, cx, 436)
    ctx.globalAlpha = 0.65
    ctx.font = `500 22px ${MONO}`
    ctx.fillText(label, cx, 474)
    ctx.globalAlpha = 1
  })
  ctx.restore()

  // Ring around the hole the string passes through.
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.arc(TAG_W / 2, 72.5, 40, 0, Math.PI * 2)
  ctx.stroke()
  return canvas
}

export function drawEmptyTag(palette: ShelfPalette) {
  const { canvas, ctx } = newCanvas(800, 400)
  ctx.fillStyle = palette.paper
  ctx.globalAlpha = 0.55
  roundRect(ctx, 14, 14, 772, 372, 28)
  ctx.fill()
  ctx.globalAlpha = 0.45
  ctx.setLineDash([26, 18])
  ctx.lineWidth = 10
  ctx.strokeStyle = palette.ink
  roundRect(ctx, 14, 14, 772, 372, 28)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.globalAlpha = 0.72
  ctx.fillStyle = palette.ink
  ctx.textAlign = "center"
  ctx.font = `500 30px ${MONO}`
  ctx.fillText("LAISVA VIETA", 400, 170)
  ctx.font = `700 36px ${BODY}`
  ctx.fillText("Grąžink rinkinį", 400, 240)
  return canvas
}

export function drawGhost(palette: ShelfPalette) {
  const { canvas, ctx } = newCanvas(460, 560)
  ctx.strokeStyle = palette.ink
  ctx.lineJoin = "round"
  ctx.globalAlpha = 0.38
  ctx.setLineDash([30, 20])
  ctx.lineWidth = 10
  roundRect(ctx, 10, 10, 440, 540, 30)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.lineWidth = 9
  for (const x of [170, 230, 290]) {
    roundRect(ctx, x - 24, 168, 54, 34, 10)
    ctx.stroke()
  }
  roundRect(ctx, 120, 214, 220, 100, 14)
  ctx.stroke()
  ctx.globalAlpha = 0.72
  ctx.fillStyle = palette.ink
  ctx.textAlign = "center"
  ctx.font = `700 30px ${BODY}`
  ctx.fillText("Grąžink rinkinį –", 230, 390)
  ctx.fillText("jis atsistos čia.", 230, 432)
  return canvas
}

export function drawSoftShadow(ink: string, alpha: number) {
  const { canvas, ctx } = newCanvas(128, 128)
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, ink)
  gradient.addColorStop(1, "transparent")
  ctx.globalAlpha = alpha
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return canvas
}

export interface ScreenInfo {
  setCount: number
  totalSlots: number
  pieceCount: number
}

const SCREEN_W = 800
const SCREEN_H = 1200

const grouped = (value: number) => value.toLocaleString("lt-LT")

// The side screen: the same summary the page shows beside the shelf.
export function drawScreen(info: ScreenInfo, palette: ShelfPalette) {
  const { canvas, ctx } = newCanvas(SCREEN_W, SCREEN_H)
  ctx.fillStyle = palette.cream
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H)
  ctx.fillStyle = palette.ink
  ctx.textBaseline = "alphabetic"

  ctx.globalAlpha = 0.65
  ctx.font = `500 32px ${MONO}`
  ctx.fillText("TAVO KOLEKCIJA", 56, 92)
  ctx.globalAlpha = 1

  ctx.font = `800 168px ${DISPLAY}`
  ctx.fillText("MANO", 52, 262)
  ctx.save()
  ctx.translate(56, 300)
  ctx.rotate((-1.5 * Math.PI) / 180)
  ctx.fillStyle = palette.accents[4]
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 10
  roundRect(ctx, 0, 0, 560, 172, 4)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = palette.ink
  ctx.font = `800 140px ${DISPLAY}`
  ctx.fillText("LENTYNA", 22, 142)
  ctx.restore()

  // Counter card with its hard shadow.
  ctx.fillStyle = palette.ink
  roundRect(ctx, 64, 568, 688, 340, 36)
  ctx.fill()
  ctx.fillStyle = palette.paper
  ctx.strokeStyle = palette.ink
  ctx.lineWidth = 8
  roundRect(ctx, 48, 552, 688, 340, 36)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = palette.ink
  ctx.globalAlpha = 0.65
  ctx.font = `500 28px ${MONO}`
  ctx.fillText("SURINKTA KOLEKCIJOS", 88, 616)
  ctx.globalAlpha = 1
  ctx.font = `800 150px ${DISPLAY}`
  const count = grouped(info.setCount)
  ctx.fillText(count, 88, 766)
  const countWidth = ctx.measureText(count).width
  ctx.globalAlpha = 0.3
  ctx.fillText(` / ${grouped(info.totalSlots)}`, 88 + countWidth, 766)
  ctx.globalAlpha = 1

  const segments = 10
  const filled = Math.floor(
    (info.totalSlots > 0 ? info.setCount / info.totalSlots : 0) * segments
  )
  const gap = 10
  const pill = (640 - gap * (segments - 1)) / segments
  for (let i = 0; i < segments; i++) {
    ctx.fillStyle = i < filled ? palette.mint : palette.paper
    ctx.lineWidth = 6
    roundRect(ctx, 88 + i * (pill + gap), 820, pill, 30, 15)
    ctx.fill()
    ctx.stroke()
  }

  const stats: Array<[string, string]> = [
    [grouped(info.pieceCount), "DETALIŲ SURINKTA"],
    [grouped(Math.max(0, info.totalSlots - info.setCount)), "LAISVŲ VIETŲ"],
  ]
  stats.forEach(([value, label], i) => {
    const x = 56 + i * 372
    ctx.fillStyle = palette.ink
    ctx.font = `800 84px ${DISPLAY}`
    ctx.fillText(value, x, 1030)
    ctx.globalAlpha = 0.65
    ctx.font = `500 26px ${MONO}`
    ctx.fillText(label, x, 1076)
    ctx.globalAlpha = 1
  })
  return canvas
}
