// World units for the bookcase. The cabinet grows downward from y = 0: plank 0
// is the top of the case, and row r stands on plank r + 1.
// Bays per row: three on wide stages, two on a phone.
export const WIDE_COLS = 3
export const NARROW_COLS = 2
export const NARROW_STAGE_WIDTH = 640
export const BAY_WIDTH = 3
export const BAY_HEIGHT = 4.5
// The case is built to LEGO proportions: one stud is 0.75, a brick is 1.2 studs
// tall and a plate a third of that.
export const STUD_PITCH = 0.75
export const BRICK_H = 0.9
export const PLATE_H = 0.3
export const STUD_R = 0.225
export const STUD_H = 0.14
export const PLANK = PLATE_H
export const SIDE = STUD_PITCH
export const LEG = BRICK_H * 2
export const DEPTH = 1.5
export const PRODUCT_HEIGHT = 2.8
export const TAG_WIDTH = 2.4
export const TAG_HEIGHT = 1.2
export const TAG_STRAP = 0.34
// Where the string passes through the card, measured down from its top edge.
export const TAG_HOLE_DROP = 0.17
export const TAG_HOLE_RADIUS = 0.06
export const TAG_CORNER = 0.14
export const TAG_THICKNESS = 0.06

// The side screen: a brick-framed display on arms off the case's right post.
export const SCREEN_INNER_W = 4 * STUD_PITCH
export const SCREEN_INNER_H = BAY_HEIGHT
export const SCREEN_DEPTH = STUD_PITCH
export const SCREEN_GAP = STUD_PITCH
export const SCREEN_W = SCREEN_INNER_W + 2 * STUD_PITCH
// Show the screen only when the stage is wide enough to fit it beside the case.
export const SCREEN_MIN_ASPECT = 1.35

export const ROW = BAY_HEIGHT + PLANK
export const innerWidth = (cols: number) => BAY_WIDTH * cols
export const outerWidth = (cols: number) => innerWidth(cols) + SIDE * 2
export const colsFor = (stageWidth: number) =>
  stageWidth < NARROW_STAGE_WIDTH ? NARROW_COLS : WIDE_COLS
// How much of the case is in view at once: two rows and a little air.
export const VIEW_HEIGHT = ROW * 2 + 1.2
const MIN_ROWS = 2

export const rowCountFor = (slots: number, cols: number) =>
  Math.max(MIN_ROWS, Math.ceil(slots / cols))

export const plankY = (plank: number) => -plank * ROW
// Boxes rest on the studs, not on the plate itself.
export const plankTopY = (plank: number) => plankY(plank) + PLANK / 2 + STUD_H

export const frameTopY = PLANK / 2
export const frameBottomY = (rows: number) => -(rows * ROW + PLANK / 2)
export const frameHeight = (rows: number) => rows * ROW + PLANK

export interface SlotPlacement {
  row: number
  col: number
  x: number
  plank: number
  baseY: number
}

export function slotPlacement(index: number, cols: number): SlotPlacement {
  const row = Math.floor(index / cols)
  const col = index % cols
  const plank = row + 1
  return {
    row,
    col,
    x: (col - (cols - 1) / 2) * BAY_WIDTH,
    plank,
    baseY: plankTopY(plank),
  }
}

// Camera focus for a scroll position: p = 0 shows the top of the case, p = 1
// the legs.
export function focusFor(rows: number, progress: number) {
  const start = frameTopY + 0.9 - VIEW_HEIGHT / 2
  const end = frameBottomY(rows) - LEG - 0.9 + VIEW_HEIGHT / 2
  if (end >= start) return (start + end) / 2
  return start + (end - start) * Math.min(1, Math.max(0, progress))
}

// Rows whose contents (bay plus hanging tags) can be on screen at this focus.
export function visibleRows(rows: number, focusY: number, margin: number) {
  const top = focusY + VIEW_HEIGHT / 2
  const bottom = focusY - VIEW_HEIGHT / 2
  const first = Math.floor(-top / ROW) - margin
  const last = Math.floor(-bottom / ROW) + margin
  return {
    first: Math.max(0, first),
    last: Math.min(rows - 1, last),
  }
}
