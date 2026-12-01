import * as THREE from "three"
import {
  legGeometry,
  plankGeometry,
  plateGeometry,
  postGeometry,
  screenFrameGeometry,
} from "@/lib/shelf/brick-geometry"
import {
  TAG_CORNER,
  TAG_HEIGHT,
  TAG_HOLE_DROP,
  TAG_HOLE_RADIUS,
  TAG_STRAP,
  TAG_THICKNESS,
  TAG_WIDTH,
} from "@/lib/shelf/layout"
import {
  drawEmptyTag,
  drawGhost,
  drawSoftShadow,
  type ShelfPalette,
} from "@/lib/shelf/textures"

// The ghost artwork is drawn on a 460 x 560 canvas; keep that aspect.
const GHOST_WIDTH = 2.3
const GHOST_ASPECT = 560 / 460

// Everything every row reuses. Rows come and go as the page scrolls, so these
// are flagged `shared` and left alone when a row is disposed.
export interface ShelfResources {
  palette: ShelfPalette
  /** Bays per row this set of resources was built for. */
  cols: number
  ink: THREE.MeshStandardMaterial
  /** One glossy plastic material per accent colour; rows cycle through them. */
  brickMaterials: THREE.MeshStandardMaterial[]
  plankGeometry: THREE.BufferGeometry
  postGeometry: THREE.BufferGeometry
  plateGeometry: THREE.BufferGeometry
  legGeometry: THREE.BufferGeometry
  screenFrameGeometry: THREE.BufferGeometry
  /** Yellow plastic for the side screen bezel. */
  screenBezel: THREE.MeshStandardMaterial
  stringGeometry: THREE.CylinderGeometry
  tagGeometry: THREE.ExtrudeGeometry
  labelGeometry: THREE.PlaneGeometry
  ghostGeometry: THREE.PlaneGeometry
  ghostMaterial: THREE.MeshBasicMaterial
  emptyTagMaterial: THREE.MeshBasicMaterial
  shadowTexture: THREE.CanvasTexture
  dispose: () => void
}

function share<T extends { userData: Record<string, unknown> }>(item: T): T {
  item.userData.shared = true
  return item
}

function texture(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return share(tex)
}

export function createResources(
  palette: ShelfPalette,
  cols: number
): ShelfResources {
  const ink = share(
    new THREE.MeshStandardMaterial({ color: palette.ink, roughness: 0.55 })
  )
  // Indigo is the stage colour, so a case built in it would vanish into it.
  const brickColors = palette.accents.filter((color) => color !== palette.stage)
  const brickMaterials = brickColors.map((color) =>
    share(
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.35,
        vertexColors: true,
      })
    )
  )
  const screenBezel = share(
    new THREE.MeshStandardMaterial({
      color: palette.accents[4],
      roughness: 0.35,
      vertexColors: true,
    })
  )
  const ghostTexture = texture(drawGhost(palette))
  const emptyTexture = texture(drawEmptyTag(palette))
  const shadowTexture = texture(drawSoftShadow(palette.ink, 0.5))

  const ghostMaterial = share(
    new THREE.MeshBasicMaterial({
      map: ghostTexture,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  )
  const emptyTagMaterial = share(
    new THREE.MeshBasicMaterial({
      map: emptyTexture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    })
  )
  const geometries = [
    share(plankGeometry(cols)),
    share(postGeometry()),
    share(plateGeometry()),
    share(legGeometry()),
    share(screenFrameGeometry()),
    share(createStringGeometry()),
    share(createTagGeometry()),
    share(new THREE.PlaneGeometry(TAG_WIDTH, TAG_HEIGHT)),
    share(new THREE.PlaneGeometry(GHOST_WIDTH, GHOST_WIDTH * GHOST_ASPECT)),
  ] as const

  return {
    palette,
    cols,
    ink,
    brickMaterials,
    plankGeometry: geometries[0],
    postGeometry: geometries[1],
    plateGeometry: geometries[2],
    legGeometry: geometries[3],
    screenFrameGeometry: geometries[4],
    screenBezel,
    stringGeometry: geometries[5],
    tagGeometry: geometries[6],
    labelGeometry: geometries[7],
    ghostGeometry: geometries[8],
    ghostMaterial,
    emptyTagMaterial,
    shadowTexture,
    dispose: () => {
      ;[
        ink,
        screenBezel,
        ...brickMaterials,
        ghostMaterial,
        emptyTagMaterial,
      ].forEach((m) => m.dispose())
      ;[ghostTexture, emptyTexture, shadowTexture].forEach((t) => t.dispose())
      geometries.forEach((g) => g.dispose())
    },
  }
}

// Frees what a row owns (product and tag textures, per-set geometry) and keeps
// the shared resources alive for the next row.
export function disposeRow(group: THREE.Object3D) {
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (!object.geometry.userData.shared) object.geometry.dispose()
    const materials: THREE.Material[] = Array.isArray(object.material)
      ? object.material
      : [object.material]
    for (const material of materials) {
      if (material.userData.shared) continue
      const map = (material as THREE.MeshBasicMaterial).map
      if (map && !map.userData.shared) map.dispose()
      material.dispose()
    }
  })
}

// The string runs from the plank down through the hole in the card.
function createStringGeometry() {
  const length = TAG_STRAP + TAG_HOLE_DROP
  const geometry = new THREE.CylinderGeometry(0.02, 0.02, length, 8)
  geometry.translate(0, -length / 2, 0)
  return geometry
}

// A hang tag: rounded card with a real hole near the top. Cap UVs are mapped
// to 0..1 across the card so one canvas texture covers the whole face.
function createTagGeometry() {
  const w = TAG_WIDTH / 2
  const h = TAG_HEIGHT / 2
  const r = TAG_CORNER
  const shape = new THREE.Shape()
  shape.moveTo(-w + r, -h)
  shape.lineTo(w - r, -h)
  shape.quadraticCurveTo(w, -h, w, -h + r)
  shape.lineTo(w, h - r)
  shape.quadraticCurveTo(w, h, w - r, h)
  shape.lineTo(-w + r, h)
  shape.quadraticCurveTo(-w, h, -w, h - r)
  shape.lineTo(-w, -h + r)
  shape.quadraticCurveTo(-w, -h, -w + r, -h)
  const hole = new THREE.Path()
  hole.absarc(0, h - TAG_HOLE_DROP, TAG_HOLE_RADIUS, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: TAG_THICKNESS,
    bevelEnabled: false,
    curveSegments: 10,
  })
  geometry.translate(0, 0, -TAG_THICKNESS / 2)
  const uv = geometry.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) / TAG_WIDTH + 0.5, uv.getY(i) / TAG_HEIGHT + 0.5)
  }
  return geometry
}
