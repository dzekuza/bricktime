import { useMemo, useState } from "react"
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
  // Wide stages show the summary on a screen inside the 3D scene.
  const [screenInScene, setScreenInScene] = useState(false)

  const totalSlots = Math.max(catalogSize ?? 0, sets.length, MIN_SLOTS)
  const pieceCount = useMemo(
    () => sets.reduce((sum, set) => sum + set.pieces, 0),
    [sets]
  )
  const waiting =
    authLoading || catalogSize === null || (user !== null && loading)

  // Shown over the stage when there is nothing to look at yet.
  const notice =
    !authLoading && !user ? (
      <div className="brick-card bg-paper p-4">
        <p className="text-[15px] leading-[1.5] text-ink/70">
          Prisijunk, kad pamatytum savo lentyną.
        </p>
        <Button asChild className="mt-3 rounded-full">
          <Link to="/paskyra">Prisijungti</Link>
        </Button>
      </div>
    ) : !waiting && !error && sets.length === 0 ? (
      <div className="brick-card bg-paper p-4">
        <p className="text-[15px] leading-[1.5] text-ink/70">
          Lentyna dar tuščia. Grąžink pirmą rinkinį ir jis atsistos čia.
        </p>
        <Button asChild className="mt-3 rounded-full">
          <Link to="/rinkiniai">Pasirink rinkinį</Link>
        </Button>
      </div>
    ) : null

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
        <div className="mx-auto flex max-w-[1320px] flex-col gap-10 px-4 pb-24 md:px-7">
          <h1 className="sr-only">Mano lentyna</h1>

          {waiting ? (
            <div className="brick-card h-[min(78vh,860px)] min-h-[520px] bg-brand-indigo" />
          ) : (
            <ShelfStage
              sets={sets}
              totalSlots={totalSlots}
              onWideChange={setScreenInScene}
              notice={screenInScene ? notice : null}
            />
          )}

          {/* The summary leads on a phone; on a wide screen the stage comes first. */}
          <section className="order-first grid gap-5 lg:order-last lg:grid-cols-[minmax(300px,420px)_minmax(0,1fr)] lg:items-start">
            {!screenInScene &&
              (notice ??
                (!waiting && !error && (
                  <ShelfSummary
                    setCount={sets.length}
                    totalSlots={totalSlots}
                    pieceCount={pieceCount}
                    showStats
                  />
                )))}
            <p className="text-[17px] leading-[1.65] text-ink/65 lg:col-start-2 lg:row-start-1 lg:max-w-[46ch]">
              Kiekvienas grąžintas rinkinys atsistoja čia, o prie jo prikabinama
              kortelė su informacija. Vietų tiek, kiek rinkinių kataloge.
            </p>
            {error && (
              <p
                role="alert"
                className="text-[14px] font-medium text-brand-orange"
              >
                Nepavyko įkelti grąžintų rinkinių. Bandyk perkrauti puslapį.
              </p>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}
