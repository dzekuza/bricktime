import * as THREE from "three"
import {
  DEPTH,
  innerWidth,
  LEG,
  outerWidth,
  SIDE,
  STUD_PITCH,
  frameBottomY,
  frameHeight,
  frameTopY,
  plankY,
} from "@/lib/shelf/layout"
import type { ShelfResources } from "@/lib/shelf/resources"

// The part of the case that never changes while scrolling: both sides, the top
// plank, the studded back wall, legs, floor shadow and the offset hard shadow.
// Planks between rows belong to the rows themselves.
export function buildFrame(rows: number, res: ShelfResources) {
  const group = new THREE.Group()
  const height = frameHeight(rows)
  const bottom = frameBottomY(rows)
  const centerY = (frameTopY + bottom) / 2

  const material = res.brickMaterials[(rows - 1) % res.brickMaterials.length]
  const addBrick = (
    geometry: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number
  ) => {
    const mesh = new THREE.Mesh(geometry, mat)
    mesh.position.set(x, y, 0)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }
  // Top board, the caps of the side posts at the very bottom, and the feet.
  addBrick(
    res.plankGeometry,
    res.brickMaterials[(rows + 1) % res.brickMaterials.length],
    0,
    0
  )
  const sideX = innerWidth(res.cols) / 2 + SIDE / 2
  addBrick(res.plateGeometry, material, -sideX, plankY(rows))
  addBrick(res.plateGeometry, material, sideX, plankY(rows))
  const legX = outerWidth(res.cols) / 2 - DEPTH / 2
  addBrick(res.legGeometry, material, -legX, bottom)
  addBrick(res.legGeometry, material, legX, bottom)
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(outerWidth(res.cols), height, 0.3),
    res.ink
  )
  slab.position.set(0.55, centerY - 0.55, -DEPTH / 2 - 0.2)
  group.add(slab)

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(innerWidth(res.cols), height),
    new THREE.MeshStandardMaterial({
      color: res.palette.cream,
      roughness: 0.95,
    })
  )
  wall.position.set(0, centerY, -DEPTH / 2 + 0.01)
  group.add(wall)

  group.add(buildStuds(height, centerY, res))
  group.add(buildFloorShadow(bottom - LEG, res))
  return group
}

function buildStuds(height: number, centerY: number, res: ShelfResources) {
  const positions: Array<[number, number]> = []
  const top = centerY + height / 2
  for (
    let x = -innerWidth(res.cols) / 2 + STUD_PITCH / 2;
    x < innerWidth(res.cols) / 2 - 0.2;
    x += STUD_PITCH
  ) {
    for (
      let y = top - STUD_PITCH / 2;
      y > top - height + 0.2;
      y -= STUD_PITCH
    ) {
      positions.push([x, y])
    }
  }
  const geometry = new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12)
  geometry.rotateX(Math.PI / 2)
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(res.palette.cream).multiplyScalar(0.94),
    roughness: 0.9,
  })
  const studs = new THREE.InstancedMesh(geometry, material, positions.length)
  const dummy = new THREE.Object3D()
  positions.forEach(([x, y], i) => {
    dummy.position.set(x, y, -DEPTH / 2 + 0.04)
    dummy.updateMatrix()
    studs.setMatrixAt(i, dummy.matrix)
  })
  return studs
}

function buildFloorShadow(floorY: number, res: ShelfResources) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(outerWidth(res.cols) + 4, 4.2),
    new THREE.MeshBasicMaterial({
      map: res.shadowTexture,
      transparent: true,
      depthWrite: false,
    })
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0.3, floorY + 0.02, 0.2)
  return floor
}
