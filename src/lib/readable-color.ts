const INK = "#001B21"
const MIN_CONTRAST = 4.5

function luminance(hex: string): number | null {
  const match = /^#([0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return null
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(match[1].slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * The CMS-chosen text colour if it is readable on the background (WCAG AA),
 * otherwise the brand ink.
 */
export function readableTextColor(background: string, preferred: string) {
  const bg = luminance(background)
  const fg = luminance(preferred)
  if (bg === null || fg === null) return preferred
  const ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05)
  return ratio >= MIN_CONTRAST ? preferred : INK
}
