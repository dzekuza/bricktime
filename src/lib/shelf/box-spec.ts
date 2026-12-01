import { loadCutout, type Cutout } from "@/lib/shelf/cutout"
import type { ShelfSet } from "@/lib/shelf/types"

// What it takes to build one box: its proportions, a colour for the sides and
// either hand-extracted faces (front, left spine, top) or a cut-out photo.
export interface BoxFaces {
  front: HTMLImageElement
  left: HTMLImageElement
  top: HTMLImageElement | null
  /** A real back panel; without one the front is repeated on the back. */
  back: HTMLImageElement | null
}

export interface BoxSpec {
  /** width / height */
  aspect: number
  /** depth / height */
  depthRatio: number
  color: string
  faces: BoxFaces | null
  cutout: Cutout | null
}

interface ManifestEntry {
  width: number
  depth: number
  color: string
  front: string
  left: string
  top: string | null
  back?: string | null
}

type Manifest = Record<string, ManifestEntry>

// Boxes whose three visible faces were un-warped from the product photo by
// hand live in public/shelf/boxes, keyed by the product's photo URL.
let manifestPromise: Promise<Manifest> | null = null

function loadManifest() {
  manifestPromise ??= fetch("/shelf/boxes/manifest.json")
    .then((response) => {
      if (!response.ok) throw new Error("manifest not found")
      return response.json() as Promise<Manifest>
    })
    .catch(() => {
      // Don't remember the failure: the next box may find the file.
      manifestPromise = null
      return {} as Manifest
    })
  return manifestPromise
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Could not load ${url}`))
    img.src = url
  })
}

// Rows are rebuilt as the page scrolls, so read each photo's colour only once.
const colorCache = new Map<string, string>()

// Weighted average of the saturated pixels: the colour the box reads as.
function vividColor(cutout: Cutout) {
  const fallback = "#777777"
  if (!(cutout.source instanceof HTMLCanvasElement)) return fallback
  const ctx = cutout.source.getContext("2d")
  if (!ctx) return fallback
  const { data } = ctx.getImageData(0, 0, cutout.width, cutout.height)
  let r = 0
  let g = 0
  let b = 0
  let weight = 0
  for (let i = 0; i < data.length; i += 16) {
    if (data[i + 3] < 200) continue
    const max = Math.max(data[i], data[i + 1], data[i + 2])
    const min = Math.min(data[i], data[i + 1], data[i + 2])
    const saturation = (max - min) / (max || 1)
    const w = saturation * saturation * (max / 255) + 0.001
    r += data[i] * w
    g += data[i + 1] * w
    b += data[i + 2] * w
    weight += w
  }
  if (!weight) return fallback
  const shade = (value: number) => Math.round((value / weight) * 0.8)
  return `rgb(${shade(r)},${shade(g)},${shade(b)})`
}

export async function loadBoxSpec(set: ShelfSet): Promise<BoxSpec> {
  if (!set.image) throw new Error("no image")
  const entry = (await loadManifest())[set.image]
  if (entry) {
    try {
      const [front, left, top, back] = await Promise.all([
        loadImage(entry.front),
        loadImage(entry.left),
        entry.top ? loadImage(entry.top) : Promise.resolve(null),
        entry.back ? loadImage(entry.back) : Promise.resolve(null),
      ])
      return {
        aspect: entry.width,
        depthRatio: entry.depth,
        color: entry.color,
        faces: { front, left, top, back },
        cutout: null,
      }
    } catch {
      // A missing face image shouldn't cost the box its photo: use the cut-out.
    }
  }
  const cutout = await loadCutout(set.image)
  const aspect = cutout.width / cutout.height
  let color = colorCache.get(set.image)
  if (color === undefined) {
    color = vividColor(cutout)
    colorCache.set(set.image, color)
  }
  return {
    aspect,
    depthRatio: Math.min(0.5, Math.max(0.3, aspect * 0.28)),
    color,
    faces: null,
    cutout,
  }
}
