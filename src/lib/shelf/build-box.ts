import * as THREE from "three"
import type { BoxSpec } from "@/lib/shelf/box-spec"

export interface BoxMesh {
  mesh: THREE.Mesh
  width: number
  height: number
  depth: number
}

const MAX_DEPTH = 0.8

function texture(source: TexImageSource) {
  const tex = new THREE.Texture(source as HTMLImageElement)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

const lit = (map: THREE.Texture, roughness = 0.5) =>
  new THREE.MeshStandardMaterial({ map, roughness })

// BoxGeometry face order: right, left, top, bottom, front, back.
function materialsFor(spec: BoxSpec) {
  const side = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.color),
    roughness: 0.6,
  })
  if (spec.faces) {
    const { front, left, top, back } = spec.faces
    const frontTexture = texture(front)
    const leftTexture = texture(left)
    // The right spine is the left one mirrored, so the artwork reads the same.
    const rightTexture = texture(left)
    rightTexture.wrapS = THREE.RepeatWrapping
    rightTexture.repeat.x = -1
    return [
      lit(rightTexture, 0.55),
      lit(leftTexture, 0.55),
      top ? lit(texture(top), 0.55) : side,
      side,
      lit(frontTexture, 0.45),
      lit(texture(back ?? front), 0.5),
    ]
  }
  const cutout = spec.cutout
  if (!cutout) return [side, side, side, side, side, side]
  const face = () =>
    new THREE.MeshStandardMaterial({
      map: texture(cutout.source),
      roughness: 0.45,
      transparent: true,
      alphaTest: 0.5,
    })
  return [side, side, side, side, face(), face()]
}

// A real box with thickness: tall as `height`, shrunk to fit `maxWidth`.
export function createBox(
  spec: BoxSpec,
  height: number,
  maxWidth: number
): BoxMesh {
  const fit = Math.min(1, maxWidth / (spec.aspect * height))
  const h = height * fit
  const w = spec.aspect * h
  const d = Math.min(MAX_DEPTH, spec.depthRatio * h)
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    materialsFor(spec)
  )
  mesh.castShadow = true
  mesh.receiveShadow = true
  return { mesh, width: w, height: h, depth: d }
}
