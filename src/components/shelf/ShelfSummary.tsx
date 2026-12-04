import { Link } from "react-router-dom"
import { ArrowRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ShelfSummaryProps {
  setCount: number
  totalSlots: number
  pieceCount: number
  /** The counter card; hidden when the 3D side screen already shows it. */
  showStats: boolean
}

const SEGMENTS = 10

const formatNumber = (value: number) => value.toLocaleString("lt-LT")

export function ShelfSummary({
  setCount,
  totalSlots,
  pieceCount,
  showStats,
}: ShelfSummaryProps) {
  const share = totalSlots > 0 ? setCount / totalSlots : 0
  const filled = Math.floor(share * SEGMENTS)
  const percent = Math.round(share * 100)
  const empty = Math.max(0, totalSlots - setCount)

  return (
    <div className="flex flex-col gap-5">
      {showStats && (
        <div className="brick-card bg-paper p-5">
          <p className="label-mono text-ink/60">Surinkta kolekcijos</p>
          <p className="mt-2 font-display text-6xl leading-[.9] tabular-nums">
            {formatNumber(setCount)}
            <span className="text-ink/65"> / {formatNumber(totalSlots)}</span>
          </p>
          <div
            role="img"
            aria-label={`${percent} % lentynos užpildyta`}
            className="mt-5 flex gap-1.5"
          >
            {Array.from({ length: SEGMENTS }, (_, i) => (
              <span
                key={i}
                className={cn(
                  "h-3.5 flex-1 rounded-full border-2 border-ink",
                  i < filled ? "bg-brand-mint" : "bg-paper"
                )}
              />
            ))}
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t-2 border-ink/10 pt-4">
            <div>
              <dt className="label-mono mb-1.5 text-ink/60">
                detalių surinkta
              </dt>
              <dd className="font-display text-3xl leading-none tabular-nums">
                {formatNumber(pieceCount)}
              </dd>
            </div>
            <div>
              <dt className="label-mono mb-1.5 text-ink/60">laisvų vietų</dt>
              <dd className="font-display text-3xl leading-none tabular-nums">
                {formatNumber(empty)}
              </dd>
            </div>
          </dl>
        </div>
      )}

      {setCount === 0 && (
        <div className="brick-card overflow-hidden bg-paper">
          <img
            src="/shelf/empty-shelf.webp"
            alt="Maskotas stato rinkinį į lentyną"
            className="aspect-video w-full border-b-2 border-ink object-cover"
          />
          <div className="p-5">
            <p className="text-[15px] leading-[1.6] text-ink/70">
              Lentyna dar tuščia. Grąžink pirmą rinkinį ir jis atsistos čia.
            </p>
            <Button asChild className="mt-4 rounded-full">
              <Link to="/rinkiniai">
                Pasirink rinkinį
                <ArrowRightIcon />
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
