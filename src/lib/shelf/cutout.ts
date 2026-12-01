// Product photos are shot on a plain white background. Knocking that out
// client-side lets a box stand on the shelf without a white rectangle behind it.
const MAX_SIDE = 640
const WHITE_TOLERANCE = 14

export type CutoutSource = HTMLCanvasElement | HTMLImageElement

export interface Cutout {
  source: CutoutSource
  width: number
  height: number
}

const cache = new Map<string, Promise<Cutout>>()

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Could not load ${url}`))
    img.src = url
  })
}

function isNearWhite(data: Uint8ClampedArray, offset: number) {
  return (
    data[offset] >= 255 - WHITE_TOLERANCE &&
    data[offset + 1] >= 255 - WHITE_TOLERANCE &&
    data[offset + 2] >= 255 - WHITE_TOLERANCE
  )
}

// Flood fill from the border so white areas inside the box stay opaque.
function clearBackground(data: Uint8ClampedArray, w: number, h: number) {
  const seen = new Uint8Array(w * h)
  const stack: number[] = []
  const push = (x: number, y: number) => {
    const i = y * w + x
    if (seen[i] || !isNearWhite(data, i * 4)) return
    seen[i] = 1
    stack.push(i)
  }
  for (let x = 0; x < w; x++) {
    push(x, 0)
    push(x, h - 1)
  }
  for (let y = 0; y < h; y++) {
    push(0, y)
    push(w - 1, y)
  }
  while (stack.length > 0) {
    const i = stack.pop() as number
    const x = i % w
    const y = (i - x) / w
    data[i * 4 + 3] = 0
    if (x > 0) push(x - 1, y)
    if (x < w - 1) push(x + 1, y)
    if (y > 0) push(x, y - 1)
    if (y < h - 1) push(x, y + 1)
  }
  return seen
}

// Half-transparent rim removes the white halo left by anti-aliased edges.
function softenEdge(
  data: Uint8ClampedArray,
  seen: Uint8Array,
  w: number,
  h: number
) {
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      if (seen[i]) continue
      const touchesBackground =
        seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w]
      if (touchesBackground) data[i * 4 + 3] = 150
    }
  }
}

function bounds(data: Uint8ClampedArray, w: number, h: number) {
  let minX = w
  let minY = h
  let maxX = 0
  let maxY = 0
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] === 0) continue
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  return { minX, minY, maxX, maxY }
}

async function buildCutout(url: string): Promise<Cutout> {
  const img = await loadImage(url)
  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return { source: img, width: img.width, height: img.height }
  ctx.drawImage(img, 0, 0, w, h)

  // The image is loaded with CORS, so a host that doesn't allow it fails in
  // loadImage and the caller falls back to a placeholder box.
  const pixels = ctx.getImageData(0, 0, w, h)
  const seen = clearBackground(pixels.data, w, h)
  softenEdge(pixels.data, seen, w, h)
  ctx.putImageData(pixels, 0, 0)

  const { minX, minY, maxX, maxY } = bounds(pixels.data, w, h)
  if (maxX <= minX || maxY <= minY) {
    return { source: canvas, width: w, height: h }
  }
  const cw = maxX - minX + 1
  const ch = maxY - minY + 1
  const cropped = document.createElement("canvas")
  cropped.width = cw
  cropped.height = ch
  cropped.getContext("2d")?.drawImage(canvas, minX, minY, cw, ch, 0, 0, cw, ch)
  return { source: cropped, width: cw, height: ch }
}

// A long shelf scrolls through hundreds of photos; keep the recent ones only.
const CACHE_LIMIT = 36

export function loadCutout(url: string): Promise<Cutout> {
  const cached = cache.get(url)
  if (cached) {
    cache.delete(url)
    cache.set(url, cached)
    return cached
  }
  const pending = buildCutout(url)
  cache.set(url, pending)
  pending.catch(() => {
    // An evicted request may have been replaced by a newer one for this URL.
    if (cache.get(url) === pending) cache.delete(url)
  })
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value
    if (oldest !== undefined) cache.delete(oldest)
  }
  return pending
}
