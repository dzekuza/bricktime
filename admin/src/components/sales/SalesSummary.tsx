import { StatCards } from "@/components/application/dashboard/stat-cards"
import { SALE_KIND_LABEL, formatMoney, netCents } from "@/lib/sales"
import type { Sale, SaleKind } from "@/lib/sales"

const SUMMARY_KINDS: SaleKind[] = ["subscription", "merch", "gift_card"]

/** Net revenue for the period, then the three biggest sale types. */
export function SalesSummary({
  sales,
  isLoading,
}: {
  sales: Sale[]
  isLoading: boolean
}) {
  const tiles = [
    { label: "Net revenue", sales },
    ...SUMMARY_KINDS.map((kind) => ({
      label: SALE_KIND_LABEL[kind],
      sales: sales.filter((s) => s.kind === kind),
    })),
  ]

  return (
    <StatCards
      columns={4}
      stats={tiles.map((tile) => ({
        label: tile.label,
        value: isLoading
          ? "…"
          : formatMoney(tile.sales.reduce((sum, s) => sum + netCents(s), 0)),
        delta: isLoading ? undefined : `${tile.sales.length} payments`,
        deltaColor: "neutral" as const,
      }))}
    />
  )
}
