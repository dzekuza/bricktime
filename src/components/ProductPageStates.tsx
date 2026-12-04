import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { Seo } from "@/components/Seo"

export function ProductSkeleton() {
  return (
    <>
      <Nav />
      <main
        aria-busy="true"
        className="mx-auto grid max-w-[1320px] grid-cols-1 gap-6 px-4 py-4 md:px-7 lg:grid-cols-2 lg:gap-12"
      >
        <div className="brick-card aspect-square animate-pulse bg-ink/10" />
        <div className="flex flex-col gap-4">
          <div className="h-10 w-3/4 rounded bg-ink/10" />
          <div className="h-40 rounded bg-ink/10" />
        </div>
      </main>
      <Footer />
    </>
  )
}

/** The lookup failed, so the set may well exist: nothing to index, no 404. */
export function ProductUnavailable({ path }: { path: string }) {
  return (
    <>
      <Seo title="Rinkinys" path={path} noindex />
      <Nav />
      <main className="mx-auto max-w-[820px] px-4 py-20 text-center text-ink md:px-7">
        <p className="text-[17px] text-ink/65">
          Nepavyko įkelti rinkinio. Perkrauk puslapį po akimirkos.
        </p>
      </main>
      <Footer />
    </>
  )
}
