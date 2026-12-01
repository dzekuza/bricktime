import * as THREE from "three"
import {
  DEPTH,
  INNER_WIDTH,
  LEG,
  OUTER_WIDTH,
  PLANK,
  SIDE,
  frameBottomY,
  frameHeight,
  frameTopY,
} from "@/lib/shelf/layout"
import type { ShelfResources } from "@/lib/shelf/resources"
import { drawSoftShadow } from "@/lib/shelf/textures"

const STUD_PITCH = 0.6

// The part of the case that never changes while scrolling: both sides, the top
// plank, the studded back wall, legs, floor shadow and the offset hard shadow.
// Planks between rows belong to the rows themselves.
export function buildFrame(rows: number, res: ShelfResources) {
  const group = new THREE.Group()
  const height = frameHeight(rows)
  const bottom = frameBottomY(rows)
  const centerY = (frameTopY + bottom) / 2

  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), res.ink)
    mesh.position.set(x, y, z)
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }

  const sideX = INNER_WIDTH / 2 + SIDE / 2
  addBox(SIDE, height, DEPTH, -sideX, centerY, 0)
  addBox(SIDE, height, DEPTH, sideX, centerY, 0)
  addBox(INNER_WIDTH, PLANK, DEPTH, 0, 0, 0)
  const legX = OUTER_WIDTH / 2 - 0.3
  addBox(0.5, LEG, 0.9, -legX, bottom - LEG / 2, 0)
  addBox(0.5, LEG, 0.9, legX, bottom - LEG / 2, 0)
  addBox(OUTER_WIDTH, height, 0.3, 0.55, centerY - 0.55, -DEPTH / 2 - 0.2)

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(INNER_WIDTH, height),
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
    let x = -INNER_WIDTH / 2 + 0.4;
    x < INNER_WIDTH / 2 - 0.2;
    x += STUD_PITCH
  ) {
    for (let y = top - 0.4; y > top - height + 0.2; y -= STUD_PITCH) {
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
  const texture = new THREE.CanvasTexture(drawSoftShadow(res.palette.ink, 0.5))
  texture.colorSpace = THREE.SRGBColorSpace
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(OUTER_WIDTH + 4, 4.2),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
    })
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0.3, floorY + 0.02, 0.2)
  return floor
}
