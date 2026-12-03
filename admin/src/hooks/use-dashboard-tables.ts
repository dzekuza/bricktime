import { useEffect, useState } from "react"

import type { OrderStatus } from "@/data/orders"
import type { Plan, SubscriberStatus } from "@/data/subscribers"
import { toInstantBounds, type DayRange } from "@/lib/date-range"
import { fetchLastPayments, fetchPlanPricing, getMonthlyRevenue } from "@/lib/plan-prices"
import { supabase } from "@/lib/supabase"

const RECENT_LIMIT = 5

export interface RecentOrder {
  id: string
  customer: string
  product: string
  status: OrderStatus
  dueDate: string
}

export interface RecentCustomer {
  id: string
  name: string
  email: string
  plan: Plan
  status: SubscriberStatus
  hasSubscription: boolean
  joinedAt: string
}

export interface PlanBreakdownRow {
  plan: Plan
  active: number
  paused: number
  monthlyRevenue: number
}

interface RecentRows<T> {
  rows: T[]
  /** Everything in the range, not just the rows shown. */
  total: number
}

interface RangeTables {
  /** Range the rows belong to, so stale ones read as loading. */
  key: string
  orders: RecentRows<RecentOrder>
  customers: RecentRows<RecentCustomer>
  error: string | null
}

const NO_ROWS = { rows: [], total: 0 }

/** The newest orders and sign-ups inside a range of Vilnius days. */
export function useRecentTables({ from, to }: DayRange) {
  const key = `${from ?? ""}..${to}`
  const [state, setState] = useState<RangeTables | null>(null)

  useEffect(() => {
    let cancelled = false
    fetchRecentTables({ from, to })
      .then((tables) => {
        if (!cancelled) setState({ key, ...tables, error: null })
      })
      .catch((err: unknown) => {
        console.error("Dashboard tables failed to load:", err)
        if (cancelled) return
        const error = err instanceof Error ? err.message : String(err)
        setState({ key, orders: NO_ROWS, customers: NO_ROWS, error })
      })
    return () => {
      cancelled = true
    }
  }, [from, to, key])

  const current = state?.key === key ? state : null
  return {
    loading: current === null,
    orders: current?.orders ?? NO_ROWS,
    customers: current?.customers ?? NO_ROWS,
    error: current?.error ?? null,
  }
}

/** Members per plan as they stand now; there is no history to filter by date. */
export function usePlanBreakdown() {
  const [state, setState] = useState<{ loading: boolean; plans: PlanBreakdownRow[] }>({
    loading: true,
    plans: [],
  })

  useEffect(() => {
    async function load() {
      const [{ data: subRows }, pricing, payments] = await Promise.all([
        supabase
          .from("subscribers")
          .select(
            "id, plan, status, stripe_subscription_id, current_period_start, current_period_end"
          ),
        fetchPlanPricing(),
        fetchLastPayments(),
      ])

      const byPlan = new Map<Plan, PlanBreakdownRow>()
      for (const s of subRows ?? []) {
        // A signup's default plan row isn't a membership until it is paid.
        if (!s.stripe_subscription_id) continue
        if (s.status !== "active" && s.status !== "paused") continue
        const plan = s.plan as Plan
        const row = byPlan.get(plan) ?? {
          plan,
          active: 0,
          paused: 0,
          monthlyRevenue: 0,
        }
        if (s.status === "active") {
          row.active += 1
          row.monthlyRevenue +=
            payments[s.id]?.monthly ?? (pricing ? getMonthlyRevenue(s, pricing) : 0)
        } else {
          row.paused += 1
        }
        byPlan.set(plan, row)
      }

      setState({
        loading: false,
        plans: [...byPlan.values()].sort(
          (a, b) => b.monthlyRevenue - a.monthlyRevenue
        ),
      })
    }
    void load()
  }, [])

  return state
}

async function fetchRecentTables(range: DayRange) {
  const { gte, lt } = toInstantBounds(range)

  // Filtered in the query, so the limit applies to rows inside the range.
  let orderQuery = supabase
    .from("orders")
    .select("id, subscriber_id, product_id, status, due_date", { count: "exact" })
  let customerQuery = supabase
    .from("subscribers")
    .select("id, name, email, plan, status, joined_at, stripe_subscription_id", {
      count: "exact",
    })
  // All time has no bounds at all.
  if (gte) {
    orderQuery = orderQuery.gte("created_at", gte).lt("created_at", lt)
    customerQuery = customerQuery.gte("joined_at", gte).lt("joined_at", lt)
  }

  const [orders, customers] = await Promise.all([
    orderQuery.order("created_at", { ascending: false }).limit(RECENT_LIMIT),
    customerQuery.order("joined_at", { ascending: false }).limit(RECENT_LIMIT),
  ])
  if (orders.error) throw new Error(orders.error.message)
  if (customers.error) throw new Error(customers.error.message)

  const subscriberIds = orders.data.map((o) => o.subscriber_id)
  const productIds = orders.data
    .map((o) => o.product_id)
    .filter((id): id is number => id !== null)
  const [names, products] = await Promise.all([
    supabase.from("subscribers").select("id, name").in("id", subscriberIds),
    supabase.from("products").select("id, title").in("id", productIds),
  ])
  if (names.error) throw new Error(names.error.message)
  if (products.error) throw new Error(products.error.message)
  const nameById = Object.fromEntries(names.data.map((s) => [s.id, s.name]))
  const titleById = Object.fromEntries(products.data.map((p) => [p.id, p.title]))

  return {
    orders: {
      total: orders.count ?? orders.data.length,
      rows: orders.data.map((o) => ({
        id: o.id,
        customer: nameById[o.subscriber_id] ?? o.subscriber_id,
        product:
          o.product_id === null
            ? "Mystery Box (no set yet)"
            : (titleById[o.product_id] ?? `Product #${o.product_id}`),
        status: o.status as OrderStatus,
        dueDate: o.due_date,
      })),
    },
    customers: {
      total: customers.count ?? customers.data.length,
      rows: customers.data.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        plan: s.plan as Plan,
        status: s.status as SubscriberStatus,
        hasSubscription: s.stripe_subscription_id !== null,
        joinedAt: s.joined_at,
      })),
    },
  }
}
