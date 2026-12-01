import { useEffect, useState } from "react"

import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade"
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
    expires_at: string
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

// Same wording as the Gift Cards page; the database writes "used", and
// "redeemed" is kept for older rows.
function giftCardStatusLabel(status: string, expiresAt: string) {
  if (status === "used" || status === "redeemed") return "Išnaudota"
  if (status === "expired" || new Date(expiresAt) < new Date()) {
    return "Pasibaigusi"
  }
  return "Aktyvi"
}

export function GuestCustomerSheet({
  email,
  name,
  open,
  onOpenChange,
}: GuestCustomerSheetProps) {
  const [purchases, setPurchases] = useState<GuestPurchases | null>(null)
  const [hasFailed, setHasFailed] = useState(false)
  const fade = useScrollFade()

  useEffect(() => {
    if (!email) return
    let isCancelled = false
    const pattern = escapeLike(email)
    setPurchases(null)
    setHasFailed(false)
    Promise.all([
      supabase
        .from("merch_orders")
        .select("id, item_name, amount, status, created_at")
        .ilike("buyer_email", pattern)
        .order("created_at", { ascending: false }),
      supabase
        .from("gift_cards")
        .select("id, code, amount_cents, status, expires_at, created_at")
        .ilike("buyer_email", pattern)
        // A pending card was never paid for, so it is not a purchase.
        .neq("status", "pending")
        .order("created_at", { ascending: false }),
    ]).then(([merch, cards]) => {
      if (isCancelled) return
      if (merch.error || cards.error) {
        console.error(
          "Guest purchases failed:",
          merch.error?.message ?? cards.error?.message
        )
        setHasFailed(true)
        return
      }
      setPurchases({ merch: merch.data ?? [], giftCards: cards.data ?? [] })
    })
    return () => {
      isCancelled = true
    }
  }, [email])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{name}</SheetTitle>
          <SheetDescription>{email} · Guest, no subscription</SheetDescription>
        </SheetHeader>

        <div className="relative min-h-0 flex-1">
          <div
            onScroll={fade.onScroll}
            className="flex h-full flex-col gap-6 overflow-y-auto px-4 pb-6"
          >
            {hasFailed ? (
              <p className="text-sm text-muted-foreground">
                Could not load this customer&apos;s purchases. Close the sheet
                and try again.
              </p>
            ) : purchases === null ? (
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
                          <Badge variant="secondary">
                            {giftCardStatusLabel(g.status, g.expires_at)}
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
          <ScrollFade
            progress={fade.progress}
            surfaceClassName="from-background"
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}
