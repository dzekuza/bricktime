import { useEffect, useState } from "react"

import { supabase } from "@/lib/supabase"
import { ARTICLE_SUMMARY_COLUMNS, type ArticleSummary } from "@/lib/articles"

// RLS only returns published articles whose publish time has passed.
export function useArticles(limit?: number) {
  const [articles, setArticles] = useState<ArticleSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let query = supabase
      .from("articles")
      .select(ARTICLE_SUMMARY_COLUMNS)
      .order("published_at", { ascending: false })
    if (limit) query = query.limit(limit)
    query.then(({ data }) => {
      setArticles(data ?? [])
      setIsLoading(false)
    })
  }, [limit])

  return { articles, isLoading }
}
