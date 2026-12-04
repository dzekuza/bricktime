const INK = "#001B21"
const WHITE = "#FFFFFF"

function getLuminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const getContrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

/** Ink or white, whichever reads better on a `#RRGGBB` background. */
export function getReadableTextColor(background: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(background)) return WHITE
  const surface = getLuminance(background)
  return getContrast(surface, getLuminance(INK)) >
    getContrast(surface, getLuminance(WHITE))
    ? INK
    : WHITE
}
