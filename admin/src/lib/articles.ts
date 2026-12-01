import type { Tables } from "@/lib/supabase"

export type Article = Tables<"articles">

export type ArticleStatus = "draft" | "published"

const STOREFRONT_URL = "https://www.bricktime.lt"

export function getArticleUrl(slug: string) {
  return `${STOREFRONT_URL}/straipsniai/${slug}`
}

// Postgres unique_violation: another article already uses this slug.
export const UNIQUE_VIOLATION = "23505"
