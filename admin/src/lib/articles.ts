import { supabase, type Tables } from "@/lib/supabase"

export type Article = Tables<"articles">

export type ArticleStatus = "draft" | "published"

const STOREFRONT_URL = "https://www.bricktime.lt"

export function getArticleUrl(slug: string) {
  return `${STOREFRONT_URL}/straipsniai/${encodeURIComponent(slug)}`
}

const SITE_CONTENT_PREFIX = "/storage/v1/object/public/site-content/"

// Covers are uploaded under a fresh random name each time, so a cover belongs
// to one article only and can go once no article uses it.
export async function removeCoverFromStorage(url: string | null) {
  if (!url) return
  // Another editor (a stale tab) may have saved this URL back meanwhile; only
  // delete the file once no article points at it.
  const { count, error: countError } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("cover_image_url", url)
  if (countError || (count ?? 0) > 0) return
  const index = url.indexOf(SITE_CONTENT_PREFIX)
  if (index === -1) return
  const path = decodeURIComponent(url.slice(index + SITE_CONTENT_PREFIX.length))
  const { error } = await supabase.storage.from("site-content").remove([path])
  if (error) console.error("[articles] could not remove old cover", error)
}

/** The articles RLS policy checks this claim, not the VITE_ADMIN_EMAILS list. */
export const hasAdminRoleClaim = (role: unknown) => role === "admin"

// Postgres unique_violation: another article already uses this slug.
export const UNIQUE_VIOLATION = "23505"

// Same shape the database enforces: lowercase words joined by single hyphens.
// It keeps slugs safe as URL segments and as build-time file paths.
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
