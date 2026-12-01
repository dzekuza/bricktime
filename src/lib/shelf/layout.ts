// World units for the bookcase. The cabinet grows downward from y = 0: plank 0
// is the top of the case, and row r stands on plank r + 1.
export const COLS = 3
export const BAY_WIDTH = 3
export const BAY_HEIGHT = 4.5
export const PLANK = 0.35
export const SIDE = 0.35
export const LEG = 1.4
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

export const ROW = BAY_HEIGHT + PLANK
export const INNER_WIDTH = BAY_WIDTH * COLS
export const OUTER_WIDTH = INNER_WIDTH + SIDE * 2
// How much of the case is in view at once: two rows and a little air.
export const VIEW_HEIGHT = ROW * 2 + 1.2
const MIN_ROWS = 2

export const rowCountFor = (slots: number) =>
  Math.max(MIN_ROWS, Math.ceil(slots / COLS))

export const plankY = (plank: number) => -plank * ROW
export const plankTopY = (plank: number) => plankY(plank) + PLANK / 2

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

export function slotPlacement(index: number): SlotPlacement {
  const row = Math.floor(index / COLS)
  const col = index % COLS
  const plank = row + 1
  return {
    row,
    col,
    x: (col - 1) * BAY_WIDTH,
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
