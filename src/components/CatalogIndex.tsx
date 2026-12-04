import { Link } from "react-router-dom"

import { THEMES, productPath, themePath } from "../../scripts/seo-shared.mjs"

type CatalogEntry = { slug: string; title: string; category: string }

export function ThemeLinks({ activeSlug }: { activeSlug?: string }) {
  return (
    <nav aria-label="Rinkinių temos" className="flex flex-wrap gap-2">
      {THEMES.filter((theme) => theme.slug !== activeSlug).map((theme) => (
        <Link
          key={theme.slug}
          to={themePath(theme)}
          className="rounded-full border-2 border-ink px-4 py-2 text-[14px] font-bold text-ink transition-colors hover:bg-brand-yellow"
        >
          {theme.label}
        </Link>
      ))}
    </nav>
  )
}

// The grid shows one page of sets at a time; this keeps a plain link to every
// set on the catalog page, for visitors and crawlers alike.
export function CatalogIndex({ products }: { products: CatalogEntry[] }) {
  if (products.length === 0) return null

  const groups = new Map<string, CatalogEntry[]>()
  for (const product of products) {
    const group = groups.get(product.category) ?? []
    group.push(product)
    groups.set(product.category, group)
  }

  return (
    <div className="flex flex-col gap-6 border-t-2 border-ink/10 pt-10">
      <h2 className="heading-display text-d-sm text-ink">
        Rinkiniai pagal temą
      </h2>
      <ThemeLinks />
      <details>
        <summary className="label-mono cursor-pointer text-ink/65">
          Visų rinkinių sąrašas ({products.length})
        </summary>
        <div className="mt-6 columns-1 gap-8 md:columns-2 lg:columns-3">
          {[...groups].map(([category, entries]) => (
            <section key={category} className="mb-6 break-inside-avoid">
              <h3 className="label-mono text-ink/50">{category}</h3>
              <ul className="mt-2 flex flex-col gap-1.5">
                {entries.map((entry) => (
                  <li key={entry.slug}>
                    <Link
                      to={productPath(entry)}
                      className="text-[14px] leading-snug text-ink/80 underline-offset-2 hover:underline"
                    >
                      {entry.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </details>
    </div>
  )
}
