import * as THREE from "three"
import {
  outerWidth,
  SCREEN_GAP,
  SCREEN_INNER_H,
  SCREEN_INNER_W,
  SCREEN_W,
} from "@/lib/shelf/layout"
import type { ShelfResources } from "@/lib/shelf/resources"
import { drawScreen, type ScreenInfo } from "@/lib/shelf/textures"

export interface ScreenHandle {
  group: THREE.Group
  update: (info: ScreenInfo) => void
  dispose: () => void
}

// Right edge of the case plus the arms: where the screen's centre sits in x.
export const screenCenterX = (cols: number) =>
  outerWidth(cols) / 2 + SCREEN_GAP + SCREEN_W / 2
// The face is set back a little inside the bezel, like a real monitor.
const FACE_Z = 0.12

export function buildScreen(
  res: ShelfResources,
  info: ScreenInfo
): ScreenHandle {
  const group = new THREE.Group()
  const frame = new THREE.Mesh(res.screenFrameGeometry, res.screenBezel)
  frame.castShadow = true
  group.add(frame)

  const makeTexture = (data: ScreenInfo) => {
    const texture = new THREE.CanvasTexture(drawScreen(data, res.palette))
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN_INNER_W, SCREEN_INNER_H),
    new THREE.MeshBasicMaterial({ map: makeTexture(info), toneMapped: false })
  )
  face.position.z = FACE_Z
  group.add(face)

  const material = face.material as THREE.MeshBasicMaterial
  return {
    group,
    update: (next) => {
      material.map?.dispose()
      material.map = makeTexture(next)
      material.needsUpdate = true
    },
    dispose: () => {
      material.map?.dispose()
      material.dispose()
      face.geometry.dispose()
    },
  }
}
