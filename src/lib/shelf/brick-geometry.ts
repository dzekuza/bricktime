import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import {
  BAY_HEIGHT,
  BRICK_H,
  DEPTH,
  innerWidth,
  PLATE_H,
  SCREEN_DEPTH,
  SCREEN_GAP,
  SCREEN_INNER_H,
  SCREEN_INNER_W,
  SCREEN_W,
  SIDE,
  STUD_H,
  STUD_PITCH,
  STUD_R,
} from "@/lib/shelf/layout"

// One LEGO element: a box with optional studs on top. `shade` darkens the
// vertex colours so stacked bricks read as separate pieces.
interface Piece {
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  studs: boolean
  shade: number
}

const SEAM = 0.03

function pieceGeometry(piece: Piece) {
  const parts: THREE.BufferGeometry[] = []
  const box = new THREE.BoxGeometry(piece.w, piece.h, piece.d)
  box.translate(piece.x, piece.y, piece.z)
  parts.push(box)
  if (piece.studs) {
    const countX = Math.round(piece.w / STUD_PITCH)
    const countZ = Math.round(piece.d / STUD_PITCH)
    for (let i = 0; i < countX; i++) {
      for (let j = 0; j < countZ; j++) {
        const stud = new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, 12)
        stud.translate(
          piece.x - piece.w / 2 + STUD_PITCH * (i + 0.5),
          piece.y + piece.h / 2 + STUD_H / 2,
          piece.z - piece.d / 2 + STUD_PITCH * (j + 0.5)
        )
        parts.push(stud)
      }
    }
  }
  const merged = mergeGeometries(parts, false)
  const colors = new Float32Array(merged.attributes.position.count * 3).fill(
    piece.shade
  )
  merged.setAttribute("color", new THREE.BufferAttribute(colors, 3))
  return merged
}

function build(pieces: Piece[]) {
  const merged = mergeGeometries(pieces.map(pieceGeometry), false)
  if (!merged) throw new Error("Could not merge brick geometry")
  return merged
}

const piece = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  studs: boolean,
  shade = 1
): Piece => ({ x, y, z, w, h, d, studs, shade })

// A 12 x 2 plate: the shelf board. Boxes stand on its studs.
export const plankGeometry = (cols: number) =>
  build([piece(0, 0, 0, innerWidth(cols), PLATE_H, DEPTH, true)])

// A 1 x 2 plate: the cap of a side post.
export const plateGeometry = () =>
  build([piece(0, 0, 0, SIDE, PLATE_H, DEPTH, true)])

// One row of side post: a plate at the top, then the bricks that make up the
// bay's height. Origin is the middle of the plate.
export function postGeometry() {
  const pieces = [piece(0, 0, 0, SIDE, PLATE_H, DEPTH, true)]
  const bricks = Math.round(BAY_HEIGHT / BRICK_H)
  for (let i = 0; i < bricks; i++) {
    const y = -PLATE_H / 2 - BRICK_H / 2 - i * BRICK_H
    pieces.push(
      piece(0, y, 0, SIDE, BRICK_H - SEAM, DEPTH, false, i % 2 ? 0.9 : 1)
    )
  }
  return build(pieces)
}

// A foot: two 2 x 2 bricks stacked. Origin is the top of the upper brick.
export const legGeometry = () =>
  build([
    piece(0, -BRICK_H / 2, 0, DEPTH, BRICK_H - SEAM, DEPTH, true),
    piece(0, -BRICK_H * 1.5, 0, DEPTH, BRICK_H - SEAM, DEPTH, false, 0.9),
  ])

// The bezel of the side screen, centred on the screen, plus the two arms that
// reach back to the case. Top bar, bottom bar and a stack of bricks per side.
export function screenFrameGeometry() {
  const innerHalfH = SCREEN_INNER_H / 2
  const pieces = [
    piece(
      0,
      innerHalfH + BRICK_H / 2,
      0,
      SCREEN_W,
      BRICK_H - SEAM,
      SCREEN_DEPTH,
      true
    ),
    piece(
      0,
      -innerHalfH - BRICK_H / 2,
      0,
      SCREEN_W,
      BRICK_H - SEAM,
      SCREEN_DEPTH,
      false,
      0.9
    ),
  ]
  const sideX = SCREEN_INNER_W / 2 + SIDE / 2
  const bricks = Math.round(SCREEN_INNER_H / BRICK_H)
  for (let i = 0; i < bricks; i++) {
    const y = innerHalfH - BRICK_H / 2 - i * BRICK_H
    const shade = i % 2 ? 0.9 : 1
    for (const x of [-sideX, sideX]) {
      pieces.push(
        piece(x, y, 0, SIDE, BRICK_H - SEAM, SCREEN_DEPTH, false, shade)
      )
    }
  }
  const armX = -(SCREEN_W / 2 + SCREEN_GAP / 2)
  for (const y of [innerHalfH + BRICK_H / 2, -innerHalfH - BRICK_H / 2]) {
    pieces.push(
      piece(armX, y, 0, SCREEN_GAP, BRICK_H - SEAM, SCREEN_DEPTH, false, 0.95)
    )
  }
  return build(pieces)
}
