import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import AnimatedMascot from "@/components/AnimatedMascot"
import { WIDE_COLS, rowCountFor } from "@/lib/shelf/layout"
import { SHELF_FONTS } from "@/lib/shelf/textures"
import {
  createShelfScene,
  type ShelfScene,
} from "@/lib/shelf/create-shelf-scene"
import type { ShelfSet } from "@/lib/shelf/types"

interface ShelfStageProps {
  sets: ShelfSet[]
  /** Slots in the whole case: one per set in the catalog. */
  totalSlots: number
  /** The stage is wide enough that the 3D side screen shows the summary. */
  onWideChange?: (wide: boolean) => void
  /** A small card pinned to the top left of the stage (login prompt, empty state). */
  notice?: ReactNode
}

// Page scroll (px) that moves the camera down by one shelf row, and the gap the
// site header leaves above the pinned stage (matches `top-24`).
const SCROLL_PER_ROW = 300
const STICKY_TOP = 96
const FONT_WAIT_MS = 2500

// The tag textures are drawn on a canvas, so the brand fonts must be ready first.
function fontsReady() {
  const loading = Promise.all(
    SHELF_FONTS.map((font) => document.fonts.load(font))
  )
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS))
  return Promise.race([loading, timeout]).catch(() => undefined)
}

export function ShelfStage({
  sets,
  totalSlots,
  onWideChange,
  notice,
}: ShelfStageProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<ShelfScene | null>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [position, setPosition] = useState({ row: 1, rows: 2 })
  const [focused, setFocused] = useState<ShelfSet | null>(null)
  const onWideChangeRef = useRef(onWideChange)
  const rowsRef = useRef(2)
  const [cols, setCols] = useState(WIDE_COLS)

  // The scroll distance depends on how many rows the case needs and on the
  // stage height (which follows the viewport), so the track height is
  // data-driven and set here instead of in a class.
  const sizeTrack = useCallback(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return
    track.style.height = `${stage.clientHeight + (rowsRef.current - 1) * SCROLL_PER_ROW}px`
  }, [])

  useEffect(() => {
    onWideChangeRef.current = onWideChange
  }, [onWideChange])

  const syncScroll = useCallback(() => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return
    const rect = track.getBoundingClientRect()
    const range = rect.height - stage.clientHeight
    sceneRef.current?.setProgress(
      range > 0 ? (STICKY_TOP - rect.top) / range : 0
    )
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let cancelled = false
    let scene: ShelfScene | null = null

    fontsReady().then(() => {
      if (cancelled) return
      try {
        scene = createShelfScene(stage, {
          onFocus: setFocused,
          onRowChange: (row, rows) => setPosition({ row, rows }),
          onLayout: (wide, nextCols) => {
            onWideChangeRef.current?.(wide)
            setCols(nextCols)
          },
        })
      } catch {
        setFailed(true)
        return
      }
      sceneRef.current = scene
      setReady(true)
    })

    return () => {
      cancelled = true
      scene?.dispose()
      sceneRef.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    sceneRef.current?.setData(sets, totalSlots, true)
    syncScroll()
  }, [ready, sets, totalSlots, syncScroll])

  // Rows follow from how many bays fit across, so a phone needs more of them.
  useEffect(() => {
    rowsRef.current = rowCountFor(Math.max(totalSlots, sets.length), cols)
    sizeTrack()
    syncScroll()
  }, [cols, sets.length, totalSlots, sizeTrack, syncScroll])

  useEffect(() => {
    const handleResize = () => {
      sizeTrack()
      syncScroll()
    }
    window.addEventListener("scroll", syncScroll, { passive: true })
    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("scroll", syncScroll)
      window.removeEventListener("resize", handleResize)
    }
  }, [sizeTrack, syncScroll])

  const scrollToTop = () => {
    const track = trackRef.current
    if (!track) return
    const top = window.scrollY + track.getBoundingClientRect().top - STICKY_TOP
    window.scrollTo({ top, behavior: "smooth" })
  }

  return (
    <div ref={trackRef} className="relative">
      <div
        ref={stageRef}
        role="region"
        aria-label="Trimatė lentyna su grąžintais rinkiniais"
        className="brick-card sticky top-24 h-[min(78vh,860px)] min-h-[520px] bg-brand-indigo bg-[url(/patterns/brick-outline.svg)] bg-[length:240px_240px]"
      >
        {failed && (
          <p className="absolute inset-0 grid place-items-center p-6 text-center font-bold text-paper">
            Šiai naršyklei nepavyko paleisti 3D vaizdo.
          </p>
        )}
        {ready && (
          <>
            {notice && (
              <div className="absolute top-4 left-4 z-10 w-[min(92%,320px)]">
                {notice}
              </div>
            )}
            {focused && (
              <div
                onClick={(event) => event.stopPropagation()}
                className="brick-card absolute bottom-16 left-1/2 z-10 flex w-[min(92%,420px)] -translate-x-1/2 flex-col gap-3 bg-paper p-4"
              >
                <p className="font-display text-[17px] leading-[1.05] text-ink uppercase">
                  {focused.title}
                </p>
                <p className="label-mono text-ink/60">
                  {focused.pieces} det.
                  {focused.minAge ? ` · ${focused.minAge}+` : ""}
                  {focused.value != null ? ` · ${focused.value} Briksių` : ""}
                </p>
                <Button asChild className="rounded-full">
                  <Link to={`/rinkinys/${focused.slug}`}>
                    Atidaryti rinkinį
                  </Link>
                </Button>
              </div>
            )}
            <p className="label-mono pointer-events-none absolute bottom-4 left-4 z-10 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-ink tabular-nums">
              {focused
                ? "Spausk dar kartą – padėsi atgal"
                : `Eilutė ${position.row} / ${position.rows}`}
            </p>
            <div
              onClick={(event) => event.stopPropagation()}
              className="absolute right-4 bottom-2 z-10 w-24 cursor-pointer select-none md:w-32"
            >
              <AnimatedMascot className="h-auto w-full" aria-hidden="true" />
            </div>
            {position.row > 1 && (
              <Button
                size="icon"
                variant="outline"
                aria-label="Atgal į lentynos viršų"
                className="absolute right-32 bottom-4 z-10 rounded-full border-2 border-ink bg-paper md:right-40"
                onClick={(event) => {
                  // Keep the click away from the scene underneath.
                  event.stopPropagation()
                  scrollToTop()
                }}
              >
                <ArrowUpIcon />
              </Button>
            )}
          </>
        )}
        {/* Keyboard and screen-reader route to every set on the shelf. Each link
            appears over the stage while it has focus. */}
        <ul
          className="sr-only"
          aria-label="Lentynos rinkiniai"
          onClick={(event) => event.stopPropagation()}
        >
          {sets.map((set) => (
            <li key={set.orderId}>
              <Link
                to={`/rinkinys/${set.slug}`}
                className="focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-20 focus:max-w-[calc(100%-2rem)] focus:rounded-full focus:border-2 focus:border-ink focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-ink"
              >
                {set.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
