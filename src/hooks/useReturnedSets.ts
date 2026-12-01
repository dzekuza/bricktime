import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import type { ShelfSet } from "@/lib/shelf/types"

interface ReturnedSetsState {
  sets: ShelfSet[]
  loading: boolean
  error: boolean
}

// Every set the member has sent back, newest first. A set returned twice
// appears twice, once per rental.
export function useReturnedSets(userId: string | undefined): ReturnedSetsState {
  const [state, setState] = useState<ReturnedSetsState>({
    sets: [],
    loading: true,
    error: false,
  })

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    async function load(id: string) {
      const { data: orders, error } = await supabase
        .from("orders")
        .select("id, product_id, returned_at, updated_at")
        .eq("subscriber_id", id)
        .eq("status", "returned")
        .not("product_id", "is", null)
        .order("returned_at", { ascending: false, nullsFirst: false })

      if (error || !orders) return { sets: [], error: true }
      const productIds = [...new Set(orders.map((o) => o.product_id as number))]
      if (productIds.length === 0) return { sets: [], error: false }

      const { data: products, error: productError } = await supabase
        .from("products")
        .select("id, slug, title, image_url, bricks, min_age, value")
        .in("id", productIds)
      if (productError || !products) return { sets: [], error: true }

      const byId = new Map(products.map((p) => [p.id, p]))
      const sets: ShelfSet[] = orders.flatMap((order) => {
        const product = byId.get(order.product_id as number)
        if (!product) return []
        return [
          {
            orderId: order.id,
            productId: product.id,
            slug: product.slug,
            title: product.title,
            image: product.image_url,
            pieces: product.bricks,
            minAge: product.min_age,
            value: Number(product.value),
            returnedAt: order.returned_at ?? order.updated_at,
          },
        ]
      })
      return { sets, error: false }
    }

    load(userId).then((result) => {
      if (!cancelled) setState({ ...result, loading: false })
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  return userId ? state : { sets: [], loading: false, error: false }
}
