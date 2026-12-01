import * as THREE from "three"
import { buildFrame } from "@/lib/shelf/build-frame"
import {
  buildScreen,
  screenCenterX,
  type ScreenHandle,
} from "@/lib/shelf/build-screen"
import { loadBoxSpec, type BoxSpec } from "@/lib/shelf/box-spec"
import { buildRow, type FilledBay, type RowHandle } from "@/lib/shelf/build-row"
import type { Cutout } from "@/lib/shelf/cutout"
import {
  WIDE_COLS,
  colsFor,
  outerWidth,
  ROW,
  SCREEN_GAP,
  SCREEN_MIN_ASPECT,
  SCREEN_W,
  VIEW_HEIGHT,
  focusFor,
  rowCountFor,
  visibleRows,
} from "@/lib/shelf/layout"
import {
  createResources,
  disposeRow,
  type ShelfResources,
} from "@/lib/shelf/resources"
import { readPalette, type ShelfPalette } from "@/lib/shelf/textures"
import type { ShelfSet } from "@/lib/shelf/types"

export interface ShelfSceneOptions {
  /** A box was pulled off the shelf (or put back, with null). */
  onFocus: (set: ShelfSet | null) => void
  onRowChange: (row: number, rows: number) => void
  /** The stage is wide enough for the side screen (true) or too narrow. */
  onLayout: (wide: boolean, cols: number) => void
}

export interface ShelfScene {
  /** Replace what stands on the shelf and how many slots the case has. */
  setData: (sets: ShelfSet[], totalSlots: number, animate: boolean) => void
  /** 0 = top of the case, 1 = the legs. */
  setProgress: (progress: number) => void
  dispose: () => void
}

type Animation = (now: number) => boolean

function easeOutBounce(input: number) {
  const n = 7.5625
  const d = 2.75
  let t = input
  if (t < 1 / d) return n * t * t
  if (t < 2 / d) {
    t -= 1.5 / d
    return n * t * t + 0.75
  }
  if (t < 2.5 / d) {
    t -= 2.25 / d
    return n * t * t + 0.9375
  }
  t -= 2.625 / d
  return n * t * t + 0.984375
}

function easeOutBack(t: number) {
  const c = 1.70158
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)
}

// Stand-in for a set without a usable photo.
function fallbackCutout(palette: ShelfPalette, accent: string): Cutout {
  const canvas = document.createElement("canvas")
  canvas.width = 400
  canvas.height = 500
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.fillStyle = accent
    ctx.strokeStyle = palette.ink
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.roundRect(10, 10, 380, 480, 28)
    ctx.fill()
    ctx.stroke()
  }
  return { source: canvas, width: 400, height: 500 }
}

function fallbackSpec(palette: ShelfPalette, accent: string): BoxSpec {
  return {
    aspect: 0.8,
    depthRatio: 0.3,
    color: accent,
    faces: null,
    cutout: fallbackCutout(palette, accent),
  }
}

export function createShelfScene(
  container: HTMLElement,
  options: ShelfSceneOptions
): ShelfScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.className = "absolute inset-0 size-full touch-pan-y"
  container.appendChild(renderer.domElement)

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 2, 120)
  scene.add(new THREE.AmbientLight(0xffffff, 2))
  const sun = new THREE.DirectionalLight(0xffffff, 1.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -8
  sun.shadow.camera.right = 8
  sun.shadow.camera.top = 11
  sun.shadow.camera.bottom = -11
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 40
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.0004
  scene.add(sun, sun.target)

  const rig = new THREE.Group()
  scene.add(rig)

  let resources: ShelfResources | null = null
  let frame: THREE.Group | null = null
  const rowHandles = new Map<number, RowHandle>()
  const seenRows = new Set<number>()
  let animations: Animation[] = []
  let sets: ShelfSet[] = []
  let cols = WIDE_COLS
  let totalSlotsNow = 0
  let rows = rowCountFor(0, cols)
  let animateRows = false
  let progress = 0
  let focusY = focusFor(rows, 0)
  let lastRow = -1
  let hovered: FilledBay | null = null
  let outBay: FilledBay | null = null
  let lastNow = 0
  let disposed = false
  let screen: ScreenHandle | null = null
  let screenVisible = false
  let layoutCols = 0
  let frameHandle = 0
  const pointer = { x: 0, y: 0, inside: false }
  const raycaster = new THREE.Raycaster()
  const slotTarget = new THREE.Vector3()
  const outScale = new THREE.Vector3(1.85, 1.85, 1.85)

  function fit() {
    const w = container.clientWidth
    const h = container.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const nextCols = colsFor(w)
    if (resources && nextCols !== cols) {
      // The case is built for a fixed number of bays, so a new width means a
      // new case. Rebuild it from the data we already have.
      applyData(sets, totalSlotsNow, false)
      return
    }
    const wide = camera.aspect >= SCREEN_MIN_ASPECT
    if (wide !== screenVisible || nextCols !== layoutCols) {
      screenVisible = wide
      layoutCols = nextCols
      options.onLayout(wide, nextCols)
    }
    if (screen) screen.group.visible = wide
    // With the screen beside the case, centre the view on the pair.
    const caseWidth = outerWidth(cols)
    const span = wide ? caseWidth + SCREEN_GAP + SCREEN_W : caseWidth
    camera.userData.centerX = wide ? (SCREEN_GAP + SCREEN_W) / 2 : 0
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const needH = VIEW_HEIGHT / 2 / half
    const needW = (span + 1.6) / 2 / half / camera.aspect
    camera.userData.distance = Math.max(needH, needW) * 1.04
    camera.updateProjectionMatrix()
  }

  function getSpec(set: ShelfSet, index: number) {
    const palette = (resources as ShelfResources).palette
    const accent = palette.accents[index % palette.accents.length]
    return loadBoxSpec(set).catch(() => fallbackSpec(palette, accent))
  }

  function dropIn(handle: RowHandle, bay: FilledBay, delay: number) {
    bay.dropping = true
    bay.product.position.y = bay.restY + 7
    const shadow = bay.contact.material as THREE.MeshBasicMaterial
    shadow.opacity = 0
    bay.tag.visible = false
    const start = performance.now() + delay
    animations.push((now) => {
      if (handle.disposed) return true
      const t = (now - start) / 1000
      if (t < 0) return false
      const p = Math.min(t / 0.9, 1)
      const e = easeOutBounce(p)
      bay.product.position.y = bay.restY + 7 * (1 - e)
      bay.product.rotation.z = (1 - p) * 0.14
      shadow.opacity = e
      bay.contact.scale.setScalar(0.6 + 0.4 * e)
      if (t > 0.55) {
        bay.tag.visible = true
        const q = Math.min((t - 0.55) / 0.5, 1)
        bay.tag.scale.set(1, Math.max(easeOutBack(q), 0.01), 1)
        bay.tag.rotation.z =
          Math.sin(t * 9) * 0.16 * Math.exp(-(t - 0.55) * 2.2)
      }
      if (t > 2.4) {
        bay.dropping = false
        bay.tag.rotation.z = 0
        return true
      }
      return false
    })
  }

  function createRow(row: number) {
    const res = resources as ShelfResources
    const first = row * cols
    const handle = buildRow(row, sets.slice(first, first + cols), res, (set) =>
      getSpec(set, sets.indexOf(set))
    )
    const animate = animateRows && !reduceMotion && !seenRows.has(row)
    seenRows.add(row)
    if (animate) {
      handle.onBay = (bay) => dropIn(handle, bay, bay.col * 140)
    }
    rowHandles.set(row, handle)
    rig.add(handle.group)
  }

  function setOut(bay: FilledBay | null) {
    if (bay === outBay) return
    if (outBay) {
      outBay.out = false
      outBay.contact.visible = true
      outBay.product.rotation.y =
        THREE.MathUtils.euclideanModulo(
          outBay.product.rotation.y + Math.PI,
          Math.PI * 2
        ) - Math.PI
    }
    outBay = bay
    if (bay) {
      bay.out = true
      bay.contact.visible = false
    }
    options.onFocus(bay?.set ?? null)
  }

  function removeRow(row: number) {
    const handle = rowHandles.get(row)
    if (!handle) return
    if (outBay && handle.bays.includes(outBay)) setOut(null)
    handle.disposed = true
    rig.remove(handle.group)
    disposeRow(handle.group)
    rowHandles.delete(row)
  }

  function clearAll() {
    for (const row of [...rowHandles.keys()]) removeRow(row)
    if (frame) {
      rig.remove(frame)
      disposeRow(frame)
      frame = null
    }
    animations = []
    hovered = null
    setOut(null)
  }

  function streamRows() {
    const near = visibleRows(rows, focusY, 1)
    for (let row = near.first; row <= near.last; row++) {
      if (!rowHandles.has(row)) createRow(row)
    }
    const keep = visibleRows(rows, focusY, 3)
    for (const row of [...rowHandles.keys()]) {
      if (row < keep.first || row > keep.last) removeRow(row)
    }
  }

  function pick(clientX: number, clientY: number) {
    const rect = container.getBoundingClientRect()
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1)
    )
    raycaster.setFromCamera(ndc, camera)
    const targets: THREE.Object3D[] = []
    rowHandles.forEach((handle) =>
      handle.bays.forEach((bay) => {
        if (!bay.dropping) targets.push(bay.product)
      })
    )
    const hit = raycaster.intersectObjects(targets, false)[0]
    return (hit?.object.userData.bay as FilledBay | undefined) ?? null
  }

  const handleMove = (event: PointerEvent) => {
    const rect = container.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
    pointer.inside = true
    hovered = reduceMotion ? null : pick(event.clientX, event.clientY)
    container.classList.toggle("cursor-pointer", hovered !== null)
  }
  const handleLeave = () => {
    pointer.inside = false
    hovered = null
    container.classList.remove("cursor-pointer")
  }
  const handleClick = (event: MouseEvent) => {
    // Overlay controls (cards, buttons, keyboard links) live inside the same
    // container and React's stopPropagation runs after this native listener,
    // so only clicks that land on the canvas itself select a box.
    if (event.target !== renderer.domElement) return
    const bay = pick(event.clientX, event.clientY)
    setOut(bay && bay !== outBay ? bay : null)
  }
  container.addEventListener("pointermove", handleMove)
  container.addEventListener("pointerleave", handleLeave)
  container.addEventListener("click", handleClick)

  const observer = new ResizeObserver(fit)
  observer.observe(container)

  function render(now: number) {
    frameHandle = requestAnimationFrame(render)
    if (document.hidden || !resources) return
    animations = animations.filter((step) => !step(now))

    const target = focusFor(rows, progress)
    focusY += (target - focusY) * (reduceMotion ? 1 : 0.12)
    streamRows()

    const row = Math.min(rows - 1, Math.max(0, Math.floor(-focusY / ROW)))
    if (row !== lastRow) {
      lastRow = row
      options.onRowChange(row + 1, rows)
    }

    const yaw = pointer.inside && !reduceMotion ? pointer.x * 0.3 : 0
    rig.rotation.y += (yaw - rig.rotation.y) * 0.08
    const lift = pointer.inside && !reduceMotion ? pointer.y * 0.5 : 0
    const distance = (camera.userData.distance as number) ?? 30
    const centerX = (camera.userData.centerX as number) ?? 0
    camera.position.set(centerX, focusY + lift, distance)
    camera.lookAt(centerX, focusY, 0)
    // The screen rides along with the camera so it stays beside the case.
    if (screen) screen.group.position.set(screenCenterX(cols), focusY, 0)
    sun.position.set(-4, focusY + 9, 16)
    sun.target.position.set(0, focusY, 0)

    const dt = Math.min(0.05, (now - lastNow) / 1000)
    lastNow = now
    if (outBay && Math.abs(outBay.restY - focusY) > ROW * 1.2) setOut(null)

    rowHandles.forEach((handle) =>
      handle.bays.forEach((bay) => {
        if (bay.dropping) return
        bay.hover += ((bay === hovered ? 1 : 0) - bay.hover) * 0.14
        if (bay.out) {
          bay.spin += reduceMotion ? 0 : dt * 0.9
          slotTarget.set(centerX * 0.4, focusY + 0.7, 7)
          bay.product.rotation.y = bay.spin
          bay.product.scale.lerp(outScale, 0.12)
        } else {
          slotTarget.set(
            bay.x,
            bay.restY + bay.hover * 0.06,
            bay.restZ + bay.hover * 0.45
          )
          bay.spin = bay.product.rotation.y
          bay.product.rotation.y +=
            (bay.restRotY - bay.product.rotation.y) * 0.14
          bay.product.scale.setScalar(1 + bay.hover * 0.03)
        }
        bay.product.position.lerp(slotTarget, 0.14)
        bay.tag.rotation.z = reduceMotion
          ? 0
          : Math.sin(now / 770 + bay.x + handle.row) * 0.012
      })
    )
    renderer.render(scene, camera)
  }
  frameHandle = requestAnimationFrame(render)

  function applyData(
    nextSets: ShelfSet[],
    totalSlots: number,
    animate: boolean
  ) {
    if (disposed) return
    clearAll()
    cols = colsFor(container.clientWidth)
    if (resources && resources.cols !== cols) {
      screen?.dispose()
      screen = null
      resources.dispose()
      resources = null
    }
    resources ??= createResources(readPalette(), cols)
    sets = nextSets
    totalSlotsNow = totalSlots
    rows = rowCountFor(Math.max(totalSlots, nextSets.length), cols)
    animateRows = animate
    seenRows.clear()
    lastRow = -1
    frame = buildFrame(rows, resources)
    rig.add(frame)
    const info = {
      setCount: nextSets.length,
      totalSlots: Math.max(totalSlots, nextSets.length),
      pieceCount: nextSets.reduce((sum, set) => sum + set.pieces, 0),
    }
    if (screen) screen.update(info)
    else {
      screen = buildScreen(resources, info)
      rig.add(screen.group)
    }
    focusY = focusFor(rows, progress)
    fit()
  }

  return {
    setData: (nextSets, totalSlots, animate) =>
      applyData(nextSets, totalSlots, animate),
    setProgress: (next) => {
      progress = Math.min(1, Math.max(0, next))
    },
    dispose: () => {
      disposed = true
      cancelAnimationFrame(frameHandle)
      observer.disconnect()
      container.removeEventListener("pointermove", handleMove)
      container.removeEventListener("pointerleave", handleLeave)
      container.removeEventListener("click", handleClick)
      clearAll()
      screen?.dispose()
      resources?.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
