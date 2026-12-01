import { useMemo } from "react"
import { Link } from "react-router-dom"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { Seo } from "@/components/Seo"
import { Button } from "@/components/ui/button"
import { ShelfStage } from "@/components/shelf/ShelfStage"
import { ShelfSummary } from "@/components/shelf/ShelfSummary"
import { useAuth } from "@/hooks/useAuth"
import { useCatalogSize } from "@/hooks/useCatalogSize"
import { useReturnedSets } from "@/hooks/useReturnedSets"

const MIN_SLOTS = 6

export default function Shelf() {
  const { user, loading: authLoading } = useAuth()
  const { sets, loading, error } = useReturnedSets(user?.id)
  const catalogSize = useCatalogSize()

  const totalSlots = Math.max(catalogSize ?? 0, sets.length, MIN_SLOTS)
  const pieceCount = useMemo(
    () => sets.reduce((sum, set) => sum + set.pieces, 0),
    [sets]
  )
  const waiting =
    authLoading || catalogSize === null || (user !== null && loading)

  return (
    <>
      <Seo
        title="Mano lentyna"
        description="Visi tavo grąžinti LEGO® rinkiniai vienoje lentynoje."
        path="/lentyna"
        noindex
      />
      <Nav />

      <main className="bg-paper text-ink">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 pt-16 pb-24 md:px-7 lg:grid-cols-[minmax(300px,420px)_minmax(0,1fr)]">
          <section className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
            <p className="label-mono text-ink/60">Tavo kolekcija</p>
            <h1 className="heading-display text-d-xl tracking-[-0.015em] text-ink">
              Mano
              <br />
              <span className="inline-block -rotate-[1.5deg] border-[3px] border-ink bg-brand-yellow px-2 shadow-[5px_5px_0_rgba(0,27,33,0.12)]">
                lentyna
              </span>
            </h1>
            <p className="max-w-[46ch] text-[17px] leading-[1.65] text-ink/65">
              Kiekvienas grąžintas rinkinys atsistoja čia, o prie jo prikabinama
              kortelė su informacija. Vietų tiek, kiek rinkinių kataloge.
            </p>

            {!authLoading && !user ? (
              <div className="brick-card bg-paper p-5">
                <p className="text-[15px] leading-[1.6] text-ink/70">
                  Prisijunk, kad pamatytum savo lentyną.
                </p>
                <Button asChild className="mt-4 rounded-full">
                  <Link to="/paskyra">Prisijungti</Link>
                </Button>
              </div>
            ) : (
              !waiting &&
              !error && (
                <ShelfSummary
                  setCount={sets.length}
                  totalSlots={totalSlots}
                  pieceCount={pieceCount}
                />
              )
            )}
            {error && (
              <p
                role="alert"
                className="text-[14px] font-medium text-brand-orange"
              >
                Nepavyko įkelti grąžintų rinkinių. Bandyk perkrauti puslapį.
              </p>
            )}
          </section>

          {waiting ? (
            <div className="brick-card h-[min(78vh,860px)] min-h-[520px] bg-brand-indigo" />
          ) : (
            <ShelfStage sets={sets} totalSlots={totalSlots} />
          )}
        </div>
      </main>

      <Footer />
    </>
  )
}
