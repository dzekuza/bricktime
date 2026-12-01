import { useEffect, useState } from "react"

import { Select, SelectItem } from "@/components/base/select/select"
import { SalesSummary } from "@/components/sales/SalesSummary"
import { SalesTable } from "@/components/sales/SalesTable"
import { SALES_PERIODS, fetchSales } from "@/lib/sales"
import type { Sale } from "@/lib/sales"

export function Sales() {
  const [days, setDays] = useState<number>(SALES_PERIODS[1].days)
  const [sales, setSales] = useState<Sale[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)
    fetchSales(days)
      .then((rows) => {
        if (!cancelled) setSales(rows)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        console.error("Sales failed to load:", err)
        setError(err instanceof Error ? err.message : String(err))
        setSales([])
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [days])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Sales</h1>
          <p className="text-sm text-muted-foreground">
            Every paid Stripe payment: subscriptions and renewals, merch, gift
            cards, penalties and courier fees.
          </p>
        </div>
        <Select
          aria-label="Period"
          className="shrink-0"
          popoverClassName="min-w-40"
          selectedKey={String(days)}
          onSelectionChange={(key) => setDays(Number(key))}
        >
          {SALES_PERIODS.map((p) => (
            <SelectItem key={p.days} id={String(p.days)} textValue={p.label}>
              {p.label}
            </SelectItem>
          ))}
        </Select>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-border-error-default px-4 py-3 text-body-medium text-text-error-primary"
        >
          {error}
        </p>
      )}

      <SalesSummary sales={sales} isLoading={isLoading} />
      <SalesTable sales={sales} isLoading={isLoading} />
    </div>
  )
}
