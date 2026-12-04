import { useState, useEffect, useMemo, useRef } from "react"
import { useNavigationType } from "react-router-dom"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { SearchIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { supabase } from "@/lib/supabase"
import { useCategories } from "@/hooks/useCategories"
import { SUBSCRIPTION_CHIPS, AGE_CHIPS } from "@/lib/product-filters"
import { FilterPopover } from "@/components/FilterPopover"
import { SortPopover } from "@/components/SortPopover"
import { ProductCard, dbToProduct } from "@/components/ProductCard"
import { NextDrop } from "@/components/NextDrop"
import { Seo } from "@/components/Seo"
import { CatalogIndex } from "@/components/CatalogIndex"
import {
  STATIC_SEO,
  breadcrumbSchema,
  graph,
  itemListSchema,
} from "../../scripts/seo-shared.mjs"
import { useProductAvailability } from "@/hooks/useProductAvailability"
import { PageHeaderImage } from "@/components/PageHeaderImage"
import { usePageHeaderImage } from "@/hooks/usePageHeaderImage"
import { useSubscriberPlan } from "@/hooks/useSubscriberPlan"
import { isProductReleased } from "@/lib/release"

// ── filter constants ────────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { value: "popular", label: "Populiariausi" },
  { value: "newest", label: "Naujausi" },
  { value: "bricks-desc", label: "Daugiausia detalių" },
  { value: "bricks-asc", label: "Mažiausia detalių" },
  { value: "available", label: "Laisvi dabar" },
] as const

type SortValue = (typeof SORT_OPTIONS)[number]["value"]

const PAGE_SIZE = 25

// Lets the browser Back button return to the same spot in the catalog.
const SCROLL_STATE_KEY = "scroll-state:/rinkiniai"

type SavedState = {
  y: number
  count: number
  tier: string[]
  series: string[]
  age: string[]
  sort: SortValue
  query: string
}

function readSavedState(): SavedState | null {
  try {
    const raw = sessionStorage.getItem(SCROLL_STATE_KEY)
    return raw ? (JSON.parse(raw) as SavedState) : null
  } catch {
    return null
  }
}

// ── page ───────────────────────────────────────────────────────────────────
// Lowercase and drop diacritics so "zaidimas" finds "žaidimas".
const normalizeSearch = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

export default function Archive() {
  const navigationType = useNavigationType()
  const [saved] = useState<SavedState | null>(() => {
    if (navigationType === "POP") return readSavedState()
    sessionStorage.removeItem(SCROLL_STATE_KEY)
    return null
  })
  const [tierFilter, setTierFilter] = useState<string[]>(saved?.tier ?? [])
  const [seriesFilter, setSeriesFilter] = useState<string[]>(
    saved?.series ?? []
  )
  const categories = useCategories()
  const [ageFilter, setAgeFilter] = useState<string[]>(saved?.age ?? [])
  const [sortBy, setSortBy] = useState<SortValue>(saved?.sort ?? "newest")
  const [query, setQuery] = useState(saved?.query ?? "")
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const userTier = useSubscriberPlan()
  const [loading, setLoading] = useState(true)
  const [now] = useState(() => Date.now())
  const [visibleCount, setVisibleCount] = useState(saved?.count ?? PAGE_SIZE)
  const { available } = useProductAvailability()
  const headerImage = usePageHeaderImage("archive")

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false })
      .then(({ data }) => {
        if (data) setRows(data)
        setLoading(false)
      })
  }, [])

  const products = useMemo(
    () =>
      rows
        .filter((row) => isProductReleased(row, userTier, now))
        .map((row) => dbToProduct(row, available.get(row.id as number))),
    [rows, userTier, now, available]
  )

  const searchTerms = normalizeSearch(query).split(/\s+/).filter(Boolean)

  const filteredProducts = products
    .filter((p) => {
      const haystack = normalizeSearch(
        `${p.title} ${p.subtitle ?? ""} ${p.category}`
      )
      const searchOk = searchTerms.every((term) => haystack.includes(term))
      const tierOk =
        tierFilter.length === 0 ||
        p.allowedTiers.some((t) => tierFilter.includes(t))
      const seriesOk =
        seriesFilter.length === 0 || seriesFilter.includes(p.category)
      const ageOk =
        ageFilter.length === 0 ||
        p.minAge == null ||
        ageFilter.includes(String(p.minAge))
      const availableOk = sortBy !== "available" || p.status === "available"
      return tierOk && seriesOk && ageOk && availableOk && searchOk
    })
    .sort((a, b) => {
      if (sortBy === "bricks-desc") return b.bricks - a.bricks
      if (sortBy === "bricks-asc") return a.bricks - b.bricks
      if (sortBy === "popular")
        return (
          Number(b.featured) - Number(a.featured) ||
          (b.id as number) - (a.id as number)
        )
      // "newest" and "available" both fall back to newest-first ordering
      return (b.id as number) - (a.id as number)
    })

  const hasActiveFilter =
    tierFilter.length > 0 ||
    seriesFilter.length > 0 ||
    ageFilter.length > 0 ||
    searchTerms.length > 0

  function clearFilters() {
    setTierFilter([])
    setSeriesFilter([])
    setAgeFilter([])
    setQuery("")
  }

  // A narrowed result set starts from the first page again, otherwise an
  // expanded list would keep showing everything after the filter changes.
  const isFirstFilterRun = useRef(true)
  useEffect(() => {
    if (isFirstFilterRun.current) {
      isFirstFilterRun.current = false
      return
    }
    setVisibleCount(PAGE_SIZE)
  }, [tierFilter, seriesFilter, ageFilter, sortBy, query])

  const latest = useRef<Omit<SavedState, "y">>({
    count: visibleCount,
    tier: tierFilter,
    series: seriesFilter,
    age: ageFilter,
    sort: sortBy,
    query,
  })
  useEffect(() => {
    latest.current = {
      count: visibleCount,
      tier: tierFilter,
      series: seriesFilter,
      age: ageFilter,
      sort: sortBy,
      query,
    }
  }, [visibleCount, tierFilter, seriesFilter, ageFilter, sortBy, query])

  useEffect(() => {
    const save = () =>
      sessionStorage.setItem(
        SCROLL_STATE_KEY,
        JSON.stringify({ ...latest.current, y: window.scrollY })
      )
    window.addEventListener("scroll", save, { passive: true })
    return () => window.removeEventListener("scroll", save)
  }, [])

  // The list renders only after the products fetch, so the saved offset can
  // be applied once there is enough page height to scroll to.
  const hasRestored = useRef(false)
  useEffect(() => {
    if (loading || !saved || hasRestored.current) return
    hasRestored.current = true
    window.scrollTo({ top: saved.y, left: 0, behavior: "auto" })
  }, [loading, saved])

  const shownProducts = filteredProducts.slice(0, visibleCount)
  const hasMore = filteredProducts.length > shownProducts.length

  return (
    <>
      <Seo
        {...STATIC_SEO["/rinkiniai"]}
        jsonLd={graph(
          breadcrumbSchema([["Rinkiniai", "/rinkiniai"]]),
          products.length > 0 ? itemListSchema(products) : undefined
        )}
        path="/rinkiniai"
      />
      <Nav />

      <main>
        {/* ── Hero ── */}
        <section className="bg-paper">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
              <div>
                <h1 className="heading-display text-d-xl tracking-[-0.015em] text-ink">
                  Visi rinkiniai
                  <br />
                  <span className="inline-block -rotate-[1.5deg] border-[3px] border-ink bg-brand-yellow px-2 shadow-[5px_5px_0_rgba(0,27,33,0.12)]">
                    vienoje
                  </span>{" "}
                  vietoje
                </h1>
                <p className="mt-6 max-w-[52ch] text-[17px] leading-[1.65] text-ink/65">
                  Naršyk rinkinius pagal temą, sudėtingumą ar prenumeratą ir
                  atrask kitą konstravimo projektą.
                </p>
              </div>
              <PageHeaderImage src={headerImage} alt="LEGO® rinkiniai" />
            </div>
          </div>
        </section>

        <NextDrop />

        {/* ── Grid ── */}
        <section className="bg-paper pt-4 pb-16">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            {/* Filters */}
            <div className="mb-8 flex flex-wrap items-center gap-2 md:justify-between md:gap-3">
              <div className="contents md:flex md:flex-wrap md:items-center md:gap-2">
                <div className="relative w-full md:w-64">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink/65" />
                  <Input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ieškoti rinkinio…"
                    aria-label="Ieškoti rinkinio"
                    className="h-auto rounded-full border-2 border-ink bg-white py-1.5 pr-3 pl-9 text-[13px] text-ink md:text-[13px]"
                  />
                </div>
                <FilterPopover
                  label={seriesFilter.length === 0 ? "Visos temos" : "Tema"}
                  options={categories.map((s) => ({ value: s, label: s }))}
                  selected={seriesFilter}
                  onChange={setSeriesFilter}
                />
                <FilterPopover
                  label="Filtrai pagal prenumeratą"
                  shortLabel="Prenumerata"
                  options={SUBSCRIPTION_CHIPS.map(({ key, label }) => ({
                    value: key,
                    label,
                  }))}
                  selected={tierFilter}
                  onChange={setTierFilter}
                />
                <FilterPopover
                  label="Amžius"
                  options={AGE_CHIPS.map((age) => ({
                    value: String(age),
                    label: `${age}+`,
                  }))}
                  selected={ageFilter}
                  onChange={setAgeFilter}
                />
                {hasActiveFilter && (
                  <>
                    <span className="mx-1 h-5 w-px bg-ink/20" />
                    <span className="font-mono text-[11px] tracking-[.06em] text-ink/65 uppercase">
                      {filteredProducts.length} iš {products.length}
                    </span>
                    <button
                      onClick={clearFilters}
                      className="inline-flex items-center gap-1 font-mono text-[11px] tracking-[.06em] text-ink/65 uppercase transition-colors hover:text-ink"
                    >
                      <XIcon className="size-3" />
                      Išvalyti
                    </button>
                  </>
                )}
              </div>
              <SortPopover
                value={sortBy}
                options={SORT_OPTIONS}
                onChange={setSortBy}
              />
            </div>

            <h2 className="sr-only">Rinkinių sąrašas</h2>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="brick-card animate-pulse overflow-hidden"
                    >
                      <div className="aspect-square bg-ink/10" />
                      <div className="flex flex-col gap-3 p-4 md:p-5">
                        <div className="h-5 w-2/3 rounded bg-ink/10" />
                        <div className="h-3 w-1/2 rounded bg-ink/10" />
                        <div className="h-3 w-full rounded bg-ink/10" />
                        <div className="mt-auto h-9 rounded-xl bg-ink/10" />
                      </div>
                    </div>
                  ))
                : shownProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      preferredTiers={tierFilter}
                    />
                  ))}
            </div>

            <div className="py-20 text-center">
              {hasMore && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  className="rounded-full border-2 border-ink bg-paper text-[17px] font-bold text-ink transition-all hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-[6px_6px_0_#001B21]"
                >
                  Rodyti daugiau ↓
                </Button>
              )}
              <p className="label-mono mt-3.5 text-ink/65">
                Rodoma {shownProducts.length} iš {filteredProducts.length} ·
                Naujausi pirmiausia
              </p>
            </div>

            <CatalogIndex products={products} />
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
