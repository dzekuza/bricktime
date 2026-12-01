import type { Tables } from "@/lib/supabase"

export type Article = Tables<"articles">

export type ArticleStatus = "draft" | "published"

const STOREFRONT_URL = "https://www.bricktime.lt"

export function getArticleUrl(slug: string) {
  return `${STOREFRONT_URL}/straipsniai/${slug}`
}

// Postgres unique_violation: another article already uses this slug.
export const UNIQUE_VIOLATION = "23505"

// Same shape the database enforces: lowercase words joined by single hyphens.
// It keeps slugs safe as URL segments and as build-time file paths.
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
