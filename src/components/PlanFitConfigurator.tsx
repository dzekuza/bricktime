import { useEffect, useMemo, useState } from "react"
import { XIcon } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { ImagePlaceholder } from "@/components/ImagePlaceholder"
import type { Tier } from "@/components/ProductCard"
import { StorageImage } from "@/components/StorageImage"

interface LiteProduct {
  id: number
  title: string
  subtitle: string
  imageUrl: string | null
  tier: Tier
  value: number
}

// Plan names are nouns, so "į …" needs the accusative and "su … planu" the
// genitive; other plans (e.g. Mystery Box) fall back to the plain name.
const PLAN_ACCUSATIVE: Partial<Record<Tier, string>> = {
  nano: "Mėgėją",
  mini: "Kūrėją",
  standard: "Meistrą",
  mega: "Legendą",
}
const PLAN_GENITIVE: Partial<Record<Tier, string>> = {
  nano: "Mėgėjo",
  mini: "Kūrėjo",
  standard: "Meistro",
  mega: "Legendos",
}

interface PlanFitConfiguratorProps {
  planKey: Tier
  planName: string
  budgetCredits: number
  currentProductId?: number
}

export function PlanFitConfigurator({
  planKey,
  planName,
  budgetCredits,
  currentProductId,
}: PlanFitConfiguratorProps) {
  const [products, setProducts] = useState<LiteProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [selectedIds, setSelectedIds] = useState<number[]>(() =>
    currentProductId ? [currentProductId] : []
  )

  useEffect(() => {
    setLoading(true)
    supabase
      .from("products")
      .select("id, title, subtitle, image_url, tier, value")
      .contains("allowed_tiers", [planKey])
      .or(`release_date.is.null,release_date.lte.${new Date().toISOString()}`)
      // Every set the plan can rent, so search finds any of them. The rows are
      // small; the whole catalog is ~130 sets.
      .order("id", { ascending: false })
      .then(({ data }) => {
        if (data) {
          setProducts(
            data.map((row) => ({
              id: row.id,
              title: row.title,
              subtitle: row.subtitle,
              imageUrl: row.image_url,
              tier: row.tier as Tier,
              value: row.value ?? 0,
            }))
          )
        }
        setLoading(false)
      })
  }, [planKey])

  const selectedProducts = useMemo(
    () => products.filter((p) => selectedIds.includes(p.id)),
    [products, selectedIds]
  )

  const pickerProducts = useMemo(() => {
    const notSelected = products.filter((p) => !selectedIds.includes(p.id))
    if (!query.trim()) return notSelected
    const q = query.trim().toLowerCase()
    return notSelected.filter((p) => p.title.toLowerCase().includes(q))
  }, [products, selectedIds, query])

  const usedBudget = selectedProducts.reduce((sum, p) => sum + p.value, 0)
  const remainingBudget = budgetCredits - usedBudget
  const overBudget = remainingBudget < 0
  const pct =
    budgetCredits > 0 ? Math.min(100, (usedBudget / budgetCredits) * 100) : 0

  function toggleProduct(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <div className="brick-card mt-4 bg-white p-6 md:p-8">
      <p className="label-mono text-ink/65">Ar šis planas tau tinka?</p>
      <h2 className="heading-display text-d-sm mt-2 text-ink">
        Pasitikrink, kiek produktų telpa į{" "}
        <span className="inline-block -rotate-[1deg] border-2 border-ink bg-brand-yellow px-2">
          {PLAN_ACCUSATIVE[planKey] ?? planName}
        </span>
      </h2>
      <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-ink/65">
        Su {PLAN_GENITIVE[planKey] ?? planName} planu turėsi {budgetCredits}{" "}
        Briksiai kas mėnesį — pasirink produktus žemiau ir pažiūrėk, kiek jų
        vienu metu tilptų.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)]">
        {/* Summary: budget meter + selected items */}
        <div className="flex flex-col gap-6">
          {/* Selected items */}
          {selectedProducts.length > 0 && (
            <div className="flex flex-col gap-2">
              {selectedProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border-2 border-ink/10 px-4 py-3"
                >
                  <div className="size-10 shrink-0 overflow-hidden rounded-lg border-2 border-ink/10 bg-white">
                    {p.imageUrl && (
                      <StorageImage
                        src={p.imageUrl}
                        resizeWidth={400}
                        alt={p.title}
                        className="h-full w-full object-contain p-1"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold text-ink">
                      {p.title}
                    </p>
                    <p className="truncate text-[12px] text-ink/65">
                      {p.subtitle}
                    </p>
                  </div>
                  <span className="rounded-full border-2 border-ink/20 px-3 py-1 font-mono text-[11px] font-bold text-ink">
                    {p.value} Briksiai
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleProduct(p.id)}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink/20 text-ink/65 transition-colors hover:border-ink hover:text-ink"
                    aria-label="Pašalinti"
                  >
                    <XIcon className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {/* Budget meter */}
          <div>
            <div className="h-4 w-full overflow-hidden rounded-full border-2 border-ink bg-ink/[.03]">
              <div
                className={`h-full rounded-full transition-[width] ${overBudget ? "bg-brand-orange" : "bg-brand-mint"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] font-bold tracking-[.04em] text-ink uppercase">
              <span>
                {selectedProducts.length} produktai · {usedBudget}/
                {budgetCredits} Briksiai
              </span>
              {overBudget ? (
                <span className="text-brand-orange">
                  Viršyta {Math.abs(remainingBudget)} Briksiai
                </span>
              ) : (
                <span className="text-ink/65">
                  {remainingBudget} Briksiai liko
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Add more */}
        <div>
          <div className="mb-3 flex flex-col gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ieškoti..."
              aria-label="Pridėti produktų"
              className="w-full rounded-full border-2 border-ink/20 px-3 py-1.5 text-[13px] outline-none focus:border-ink"
            />
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl bg-ink/10"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="text-[14px] text-ink/65">
              Šiam planui šiuo metu nėra produktų peržiūrai.
            </p>
          ) : (
            <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 lg:max-h-[640px]">
              {pickerProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProduct(p.id)}
                  className="flex flex-col items-start gap-1.5 rounded-2xl border-2 border-ink/20 p-2.5 text-left transition-all hover:border-ink/50"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-lg border-2 border-ink/10 bg-white">
                    {p.imageUrl ? (
                      <StorageImage
                        src={p.imageUrl}
                        resizeWidth={400}
                        alt={p.title}
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <ImagePlaceholder compact />
                    )}
                  </div>
                  <p className="line-clamp-1 w-full text-[12px] font-bold text-ink">
                    {p.title}
                  </p>
                  <span className="rounded-full border-2 border-ink/20 px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                    {p.value} Briksiai
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
