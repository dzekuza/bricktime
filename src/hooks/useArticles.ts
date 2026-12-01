import { useEffect, useState } from "react"

import { supabase } from "@/lib/supabase"
import { ARTICLE_SUMMARY_COLUMNS, type ArticleSummary } from "@/lib/articles"

// RLS only returns published articles whose publish time has passed.
// hasError separates a failed request from a genuinely empty list.
export function useArticles(limit?: number) {
  const [articles, setArticles] = useState<ArticleSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let query = supabase
      .from("articles")
      .select(ARTICLE_SUMMARY_COLUMNS)
      .order("published_at", { ascending: false })
    if (limit) query = query.limit(limit)
    query.then(
      ({ data, error }) => {
        if (error) {
          console.error("[articles] list query failed", error)
          setHasError(true)
        } else {
          setArticles(data)
        }
        setIsLoading(false)
      },
      (error: unknown) => {
        console.error("[articles] list query failed", error)
        setHasError(true)
        setIsLoading(false)
      }
    )
  }, [limit])

  return { articles, isLoading, hasError }
}
