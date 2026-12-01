import { useEffect, useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { formatEuro } from "@/lib/plan-prices"
import { supabase } from "@/lib/supabase"

interface GuestPurchases {
  merch: {
    id: string
    item_name: string
    amount: number
    status: string
    created_at: string
  }[]
  giftCards: {
    id: string
    code: string
    amount_cents: number
    status: string
    created_at: string
  }[]
}

interface GuestCustomerSheetProps {
  email: string | null
  name: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

// ilike treats % and _ as wildcards, and emails can contain both.
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&")
}

export function GuestCustomerSheet({
  email,
  name,
  open,
  onOpenChange,
}: GuestCustomerSheetProps) {
  const [purchases, setPurchases] = useState<GuestPurchases | null>(null)

  useEffect(() => {
    if (!email) return
    let isCancelled = false
    const pattern = escapeLike(email)
    setPurchases(null)
    Promise.all([
      supabase
        .from("merch_orders")
        .select("id, item_name, amount, status, created_at")
        .ilike("buyer_email", pattern)
        .order("created_at", { ascending: false }),
      supabase
        .from("gift_cards")
        .select("id, code, amount_cents, status, created_at")
        .ilike("buyer_email", pattern)
        .order("created_at", { ascending: false }),
    ]).then(([merch, cards]) => {
      if (isCancelled) return
      if (merch.error) console.error("Guest merch failed:", merch.error.message)
      if (cards.error)
        console.error("Guest gift cards failed:", cards.error.message)
      setPurchases({ merch: merch.data ?? [], giftCards: cards.data ?? [] })
    })
    return () => {
      isCancelled = true
    }
  }, [email])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col gap-6 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{name}</SheetTitle>
          <SheetDescription>{email} · Guest, no subscription</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4 pb-6">
          {purchases === null ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : (
            <>
              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">Merch orders</h3>
                {purchases.merch.length === 0 ? (
                  <p className="text-sm text-muted-foreground">None.</p>
                ) : (
                  purchases.merch.map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between gap-3 rounded-md border p-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">
                          {o.item_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {o.created_at.split("T")[0]}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="capitalize">
                          {o.status}
                        </Badge>
                        <span className="text-sm tabular-nums">
                          {formatEuro(Number(o.amount))}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold">Gift cards bought</h3>
                {purchases.giftCards.length === 0 ? (
                  <p className="text-sm text-muted-foreground">None.</p>
                ) : (
                  purchases.giftCards.map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between gap-3 rounded-md border p-3"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-sm">{g.code}</span>
                        <span className="text-xs text-muted-foreground">
                          {g.created_at.split("T")[0]}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="capitalize">
                          {g.status}
                        </Badge>
                        <span className="text-sm tabular-nums">
                          {formatEuro(g.amount_cents / 100)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </section>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
