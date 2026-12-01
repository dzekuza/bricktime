import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { isProductReleased } from "@/lib/release"
import { useAuth } from "@/hooks/useAuth"

interface CatalogState {
  forUser: string | null
  size: number
}

// How many sets the member can collect: every product on sale to them and open
// to their plan. null while it is still being worked out.
export function useCatalogSize(): number | null {
  const { user, loading: authLoading } = useAuth()
  const userId = user?.id ?? null
  const [state, setState] = useState<CatalogState | null>(null)

  useEffect(() => {
    if (authLoading) return
    let cancelled = false

    async function load() {
      // Look the plan up here so the products are fetched once, with it known.
      let plan: string | null = null
      if (userId) {
        const { data } = await supabase
          .from("subscribers")
          .select("plan")
          .eq("id", userId)
          .maybeSingle()
        plan = data?.plan ?? null
      }
      const { data, error } = await supabase
        .from("products")
        .select(
          "id, release_date, early_access_hours, early_access_tiers, allowed_tiers"
        )
      if (cancelled) return
      if (error || !data) {
        console.error("Could not count the catalog for the shelf", error)
        setState({ forUser: userId, size: 0 })
        return
      }
      const now = Date.now()
      const size = data.filter((row) => {
        if (!isProductReleased(row, plan, now)) return false
        const tiers = row.allowed_tiers as string[] | null
        return plan === null || (tiers?.includes(plan) ?? false)
      }).length
      setState({ forUser: userId, size })
    }

    load()
    return () => {
      cancelled = true
    }
  }, [userId, authLoading])

  return state && state.forUser === userId ? state.size : null
}
