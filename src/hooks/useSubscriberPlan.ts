import { useEffect, useState } from "react"

import { supabase } from "@/lib/supabase"

/** The signed-in subscriber's plan key, or null for guests and non-subscribers. */
export function useSubscriberPlan(): string | null {
  const [plan, setPlan] = useState<string | null>(null)

  useEffect(() => {
    async function fetchPlan() {
      const { data: authData } = await supabase.auth.getUser()
      if (!authData.user) return
      const { data: sub } = await supabase
        .from("subscribers")
        .select("plan")
        .eq("id", authData.user.id)
        .single()
      if (sub) setPlan(sub.plan)
    }
    fetchPlan()
  }, [])

  return plan
}
