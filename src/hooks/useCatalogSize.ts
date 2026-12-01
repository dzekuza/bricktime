import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { isProductReleased } from "@/lib/release"
import { useSubscriberPlan } from "@/hooks/useSubscriberPlan"

// How many sets the member can collect: every product already on sale to them.
export function useCatalogSize(): number {
  const plan = useSubscriberPlan()
  const [size, setSize] = useState(0)

  useEffect(() => {
    let cancelled = false
    supabase
      .from("products")
      .select("id, release_date, early_access_hours, early_access_tiers")
      .then(({ data }) => {
        if (cancelled || !data) return
        const now = Date.now()
        setSize(data.filter((row) => isProductReleased(row, plan, now)).length)
      })
    return () => {
      cancelled = true
    }
  }, [plan])

  return size
}
