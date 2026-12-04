export const SITE_URL: string
export const SITE_NAME: string
export const SOCIAL_URLS: string[]

export function formatTitle(title: string): string

export type StaticSeoPath =
  | "/"
  | "/rinkiniai"
  | "/prenumerata"
  | "/apie"
  | "/duk"
  | "/dovanu-kuponas"

export const STATIC_SEO: Record<
  StaticSeoPath,
  { title: string; description: string }
>

type PricedPlan = { price: number | string }

export function plansDescription(plans: PricedPlan[]): string
export function collapseText(value: unknown): string
export function productMetaDescription(product: {
  title: string
  description?: string | null
}): string

export type Theme = {
  slug: string
  label: string
  category?: string
  minAge?: number
  title: string
  description: string
  intro: string[]
}

export const THEMES: Theme[]
export function getTheme(slug: string): Theme | undefined
export function themePath(theme: Theme): string
export function isInTheme(
  theme: Theme,
  product: { category?: unknown; min_age?: unknown }
): boolean
export function productPath(product: { slug: string }): string

type SchemaNode = Record<string, unknown>

export function breadcrumbSchema(crumbs: [string, string][]): SchemaNode
export function itemListSchema(
  products: { slug: string; title: string }[]
): SchemaNode
export function graph(
  ...nodes: (SchemaNode | undefined)[]
): Record<string, unknown>
export function productSchema(input: {
  product: {
    slug: string
    title: string
    description?: string | null
    category?: string | null
    min_age?: number | null
  }
  images: string[]
  rating?: { average: number; count: number }
}): SchemaNode
export const organizationSchema: SchemaNode
export const websiteSchema: SchemaNode
export function plansSchema(
  plans: { name: string; price: number | string }[]
): SchemaNode
export function aboutAnswers(plans: PricedPlan[]): { q: string; a: string }[]
export function faqSchema(items: { q: string; a: string }[]): SchemaNode
export const GIFT_CARD_STEPS: { title: string; body: string }[]
