import type { Database } from "@/lib/database.types"

export type Article = Database["public"]["Tables"]["articles"]["Row"]

export type ArticleSummary = Pick<
  Article,
  "id" | "slug" | "title" | "excerpt" | "cover_image_url" | "published_at"
>

export const ARTICLE_SUMMARY_COLUMNS =
  "id, slug, title, excerpt, cover_image_url, published_at"

export const ARTICLES_PATH = "/straipsniai"

export const LOAD_ERROR_TEXT =
  "Nepavyko įkelti straipsnių – pabandyk perkrauti puslapį."

export const getArticlePath = (slug: string) => `${ARTICLES_PATH}/${slug}`

const DATE_FORMAT = new Intl.DateTimeFormat("lt-LT", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "Europe/Vilnius",
})

export function formatArticleDate(iso: string | null) {
  return iso ? DATE_FORMAT.format(new Date(iso)) : ""
}
