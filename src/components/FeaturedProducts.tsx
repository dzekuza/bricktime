import { useState, useEffect, useMemo } from "react"
import { ArrowRight, PlusIcon, XIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { useReveal } from "@/hooks/useReveal"
import { supabase } from "@/lib/supabase"
import { SUBSCRIPTION_CHIPS, AGE_CHIPS } from "@/lib/product-filters"
import { useCategories } from "@/hooks/useCategories"
import { FilterPopover } from "@/components/FilterPopover"
import { SortPopover } from "@/components/SortPopover"
import {
  ProductCard,
  dbToProduct,
  type Product,
} from "@/components/ProductCard"
import { useProductAvailability } from "@/hooks/useProductAvailability"
import { useSubscriberPlan } from "@/hooks/useSubscriberPlan"
import { isProductReleased } from "@/lib/release"

const SORT_OPTIONS = [
  { value: "popular", label: "Populiariausi" },
  { value: "newest", label: "Naujausi" },
  { value: "bricks-desc", label: "Daugiausia detalių" },
  { value: "bricks-asc", label: "Mažiausia detalių" },
  { value: "available", label: "Laisvi dabar" },
] as const

type SortValue = (typeof SORT_OPTIONS)[number]["value"]

const PAGE_SIZE = 6

function sortProducts(products: Product[], by: SortValue): Product[] {
  const sorted = [...products]
  switch (by) {
    case "bricks-desc":
      return sorted.sort((a, b) => b.bricks - a.bricks)
    case "bricks-asc":
      return sorted.sort((a, b) => a.bricks - b.bricks)
    case "popular":
      return sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          (b.id as number) - (a.id as number)
      )
    // "newest" and "available" both fall back to newest-first ordering
    default:
      return sorted.sort((a, b) => (b.id as number) - (a.id as number))
  }
}

type Filters = {
  series: string[]
  plan: string[]
  age: string[]
  sortBy: SortValue
}

function applyFilters(products: Product[], filters: Filters): Product[] {
  return products.filter((p) => {
    const seriesOk =
      filters.series.length === 0 || filters.series.includes(p.category)
    const planOk =
      filters.plan.length === 0 ||
      p.allowedTiers.some((t) => filters.plan.includes(t))
    const ageOk =
      filters.age.length === 0 ||
      p.minAge == null ||
      filters.age.includes(String(p.minAge))
    const availableOk =
      filters.sortBy !== "available" || p.status === "available"
    return seriesOk && planOk && ageOk && availableOk
  })
}

export default function FeaturedProducts() {
  const ref = useReveal<HTMLDivElement>()
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(true)
  const { available } = useProductAvailability()
  const userPlan = useSubscriberPlan()
  const [now] = useState(() => Date.now())
  const [sortBy, setSortBy] = useState<SortValue>("newest")
  const [seriesFilter, setSeriesFilter] = useState<string[]>([])
  const categories = useCategories()
  const [tierFilter, setTierFilter] = useState<string[]>([])
  const [ageFilter, setAgeFilter] = useState<string[]>([])
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .eq("featured", true)
      .order("id", { ascending: false })
      .then(({ data }) => {
        if (data) setRows(data)
        setLoading(false)
      })
  }, [])

  const products = useMemo(
    () =>
      rows
        .filter((row) => isProductReleased(row, userPlan, now))
        .map((row) => dbToProduct(row, available.get(row.id as number))),
    [rows, available, userPlan, now]
  )

  const visible = useMemo(() => {
    const filters: Filters = {
      series: seriesFilter,
      plan: tierFilter,
      age: ageFilter,
      sortBy,
    }
    return sortProducts(applyFilters(products, filters), sortBy)
  }, [products, seriesFilter, tierFilter, ageFilter, sortBy])

  // A narrowed result set starts from the first page again, otherwise an
  // expanded list would keep showing everything after the filter changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [seriesFilter, tierFilter, ageFilter, sortBy])

  const shown = visible.slice(0, visibleCount)
  const hasMore = visible.length > shown.length

  const sortLabel =
    SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? sortBy
  const hasActiveFilter =
    seriesFilter.length > 0 || tierFilter.length > 0 || ageFilter.length > 0

  function clearFilters() {
    setSeriesFilter([])
    setTierFilter([])
    setAgeFilter([])
  }

  return (
    <section className="bg-paper py-10 md:py-20">
      <div className="mx-auto max-w-[1320px] px-4 md:px-7">
        {/* Filter bar */}
        <div className="mb-8 flex flex-wrap items-center gap-2 md:justify-between md:gap-3">
          <div className="contents md:flex md:flex-wrap md:items-center md:gap-2">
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
                  {visible.length} iš {products.length}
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
            side="top"
          />
        </div>

        {/* Cards — horizontal scroll on mobile, 3-col grid on md+.
            The track itself bleeds to the true viewport edge (-mx-4) so
            there's no dead white zone while scrolling/swiping. The resting
            inset is restored per-card instead (first:ml-4/last:mr-4), which
            also doubles as clipping room for the hover lift. No scroll-snap:
            it was pulling the initial scroll position past the first card's
            margin, hiding the left gap on load. */}
        <div className="-mx-4 md:mx-0">
          <div
            ref={ref}
            className="flex gap-5 overflow-x-auto pt-1 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:p-0 [&::-webkit-scrollbar]:hidden"
          >
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="brick-card w-[82vw] shrink-0 animate-pulse overflow-hidden first:ml-4 last:mr-4 md:w-auto md:shrink md:first:ml-0 md:last:mr-0"
                  >
                    <div className="h-[280px] bg-ink/10" />
                    <div className="flex flex-col gap-3 p-4 md:p-5">
                      <div className="h-5 w-2/3 rounded bg-ink/10" />
                      <div className="h-3 w-1/2 rounded bg-ink/10" />
                      <div className="h-3 w-full rounded bg-ink/10" />
                      <div className="mt-auto h-9 rounded-xl bg-ink/10" />
                    </div>
                  </div>
                ))
              : shown.map((product) => (
                  <div
                    key={product.id}
                    className="w-[82vw] shrink-0 first:ml-4 last:mr-4 md:w-auto md:shrink md:first:ml-0 md:last:mr-0"
                  >
                    <ProductCard
                      product={product}
                      preferredTiers={tierFilter}
                    />
                  </div>
                ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-10 flex flex-col items-center gap-3">
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            {hasMore && (
              <button
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="brick-hover-sm hidden h-12 items-center gap-2 rounded-full border-2 border-ink bg-brand-yellow px-[26px] text-[16px] leading-[26px] font-bold text-ink sm:flex"
              >
                Rodyti daugiau
                <PlusIcon size={16} />
              </button>
            )}
            <Link
              to="/rinkiniai"
              className="brick-hover-sm flex h-12 items-center gap-2 rounded-full border-2 border-ink bg-white px-[26px] text-[16px] leading-[26px] font-bold text-ink"
            >
              Peržiūrėti rinkinius
              <ArrowRight size={16} />
            </Link>
          </div>
          <p className="label-mono text-center text-ink/65">
            Rodoma {shown.length} iš {visible.length} · {sortLabel} pirmiausia
          </p>
        </div>
      </div>
    </section>
  )
}
