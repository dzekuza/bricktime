import * as THREE from "three"
import type { BoxSpec } from "@/lib/shelf/box-spec"
import { createBox } from "@/lib/shelf/build-box"
import {
  DEPTH,
  innerWidth,
  PLANK,
  SIDE,
  PRODUCT_HEIGHT,
  TAG_HEIGHT,
  TAG_STRAP,
  plankY,
  slotPlacement,
  type SlotPlacement,
} from "@/lib/shelf/layout"
import type { ShelfResources } from "@/lib/shelf/resources"
import { drawFilledTag } from "@/lib/shelf/textures"
import type { ShelfSet } from "@/lib/shelf/types"

export interface FilledBay {
  set: ShelfSet
  col: number
  x: number
  restY: number
  restZ: number
  restRotY: number
  hover: number
  dropping: boolean
  /** Pulled off the shelf to look at. */
  out: boolean
  spin: number
  product: THREE.Mesh
  contact: THREE.Mesh
  tag: THREE.Group
}

export interface RowHandle {
  row: number
  group: THREE.Group
  bays: FilledBay[]
  disposed: boolean
  onBay?: (bay: FilledBay) => void
}

// Wide boxes (bikes, cars) shrink to fit the bay instead of spilling into the next one.
const MAX_PRODUCT_WIDTH = 2.7
// How far back from the plank's front edge a box stands.
const FRONT_MARGIN = 0.12

// Tags hang from the plank above a bay, in the empty space over the box.
const tagTopY = (plank: number) => plankY(plank) - PLANK / 2

function placeholders(
  group: THREE.Group,
  placement: SlotPlacement,
  res: ShelfResources
) {
  const ghost = new THREE.Mesh(res.ghostGeometry, res.ghostMaterial)
  // Clear of the stud heads on the wall (they end at -DEPTH / 2 + 0.07).
  ghost.position.set(placement.x, placement.baseY + 1.45, -DEPTH / 2 + 0.16)
  const label = new THREE.Mesh(res.labelGeometry, res.emptyTagMaterial)
  label.position.set(
    placement.x,
    tagTopY(placement.plank - 1) - TAG_STRAP - TAG_HEIGHT / 2,
    DEPTH / 2 + 0.05
  )
  group.add(ghost, label)
  return [ghost, label]
}

// The board under a row plus the two side posts around it, all in the row's
// brick colour. The posts start at the plank above the bay.
function addFrame(group: THREE.Group, row: number, res: ShelfResources) {
  const material = res.brickMaterials[row % res.brickMaterials.length]
  const add = (geometry: THREE.BufferGeometry, x: number, y: number) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, 0)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }
  add(res.plankGeometry, 0, plankY(row + 1))
  const postX = innerWidth(res.cols) / 2 + SIDE / 2
  add(res.postGeometry, -postX, plankY(row))
  add(res.postGeometry, postX, plankY(row))
}

function addFilledBay(
  handle: RowHandle,
  set: ShelfSet,
  index: number,
  placement: SlotPlacement,
  spec: BoxSpec,
  res: ShelfResources
) {
  const box = createBox(spec, PRODUCT_HEIGHT, MAX_PRODUCT_WIDTH)
  const restY = placement.baseY + box.height / 2
  const restZ = DEPTH / 2 - box.depth / 2 - FRONT_MARGIN
  // A slight turn shows the left spine, which is what gives the box its depth.
  const restRotY = -0.12 - ((index * 37) % 5) * 0.012

  const product = box.mesh
  product.position.set(placement.x, restY, restZ)
  product.rotation.y = restRotY

  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.min(2.5, box.width * 1.15), 0.9),
    new THREE.MeshBasicMaterial({
      map: res.shadowTexture,
      transparent: true,
      depthWrite: false,
    })
  )
  contact.rotation.x = -Math.PI / 2
  contact.position.set(placement.x, placement.baseY + 0.012, restZ)

  const tag = new THREE.Group()
  tag.position.set(placement.x, tagTopY(placement.plank - 1), DEPTH / 2 + 0.05)
  const string = new THREE.Mesh(res.stringGeometry, res.ink)
  const faceTexture = new THREE.CanvasTexture(
    drawFilledTag(set, index, res.palette)
  )
  faceTexture.colorSpace = THREE.SRGBColorSpace
  faceTexture.anisotropy = 8
  const face = new THREE.MeshBasicMaterial({
    map: faceTexture,
    toneMapped: false,
  })
  const card = new THREE.Mesh(res.tagGeometry, [face, res.ink])
  card.position.y = -TAG_STRAP - TAG_HEIGHT / 2
  card.castShadow = true
  tag.add(string, card)

  handle.group.add(contact, product, tag)
  const bay: FilledBay = {
    set,
    col: placement.col,
    x: placement.x,
    restY,
    restZ,
    restRotY,
    hover: 0,
    dropping: false,
    out: false,
    spin: 0,
    product,
    contact,
    tag,
  }
  product.userData.bay = bay
  return bay
}

// One row: the plank it stands on plus up to three slots. Slots show the empty
// placeholder at once and swap to the box when its textures are ready.
export function buildRow(
  row: number,
  sets: Array<ShelfSet | undefined>,
  res: ShelfResources,
  loadBox: (set: ShelfSet) => Promise<BoxSpec>
): RowHandle {
  const handle: RowHandle = {
    row,
    group: new THREE.Group(),
    bays: [],
    disposed: false,
  }
  addFrame(handle.group, row, res)

  for (let col = 0; col < res.cols; col++) {
    const index = row * res.cols + col
    const placement = slotPlacement(index, res.cols)
    const slotPlaceholders = placeholders(handle.group, placement, res)
    const set = sets[col]
    if (!set) continue
    loadBox(set).then((spec) => {
      if (handle.disposed) return
      slotPlaceholders.forEach((item) => handle.group.remove(item))
      const bay = addFilledBay(handle, set, index, placement, spec, res)
      handle.bays.push(bay)
      handle.onBay?.(bay)
    })
  }
  return handle
}
