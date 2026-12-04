import { useEffect, useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"

import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { Seo } from "@/components/Seo"
import { ThemeLinks } from "@/components/CatalogIndex"
import { ProductCard, dbToProduct } from "@/components/ProductCard"
import { useBreadcrumbLabel } from "@/contexts/BreadcrumbContext"
import { useProductAvailability } from "@/hooks/useProductAvailability"
import { useSubscriberPlan } from "@/hooks/useSubscriberPlan"
import { isProductReleased } from "@/lib/release"
import { supabase } from "@/lib/supabase"
import NotFound from "@/pages/NotFound"
import {
  breadcrumbSchema,
  getTheme,
  graph,
  isInTheme,
  itemListSchema,
  themePath,
} from "../../scripts/seo-shared.mjs"

/** A catalog landing page for one LEGO® series (or the 18+ sets). */
export default function ThemePage() {
  const { theme: slug = "" } = useParams<{ theme: string }>()
  const theme = getTheme(slug)
  const { setLabel } = useBreadcrumbLabel()
  const userTier = useSubscriberPlan()
  const { available } = useProductAvailability()
  const [now] = useState(() => Date.now())
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null)

  useEffect(() => {
    setLabel(theme?.label ?? null)
    return () => setLabel(null)
  }, [theme, setLabel])

  useEffect(() => {
    let isCancelled = false
    supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false })
      .then(({ data, error }) => {
        // Rows stay null on failure, so the page never claims the theme is empty.
        if (error) console.error("Theme products failed:", error.message)
        else if (!isCancelled) setRows(data)
      })
    return () => {
      isCancelled = true
    }
  }, [])

  const products = useMemo(
    () =>
      theme
        ? (rows ?? [])
            .filter(
              (row) =>
                isInTheme(theme, row) && isProductReleased(row, userTier, now)
            )
            .map((row) => dbToProduct(row, available.get(row.id as number)))
        : [],
    [rows, theme, userTier, now, available]
  )

  if (!theme) return <NotFound />

  return (
    <>
      <Seo
        title={theme.title}
        description={theme.description}
        path={themePath(theme)}
        jsonLd={graph(
          breadcrumbSchema([
            ["Rinkiniai", "/rinkiniai"],
            [theme.label, themePath(theme)],
          ]),
          products.length > 0 ? itemListSchema(products) : undefined
        )}
      />
      <Nav />
      <main className="bg-paper text-ink">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-8 px-4 py-8 md:px-7">
          <header className="flex flex-col gap-5">
            <h1 className="heading-display text-d-lg max-w-[22ch]">
              {theme.title}
            </h1>
            {theme.intro.map((paragraph) => (
              <p
                key={paragraph}
                className="max-w-[68ch] text-[17px] leading-[1.65] text-ink/70"
              >
                {paragraph}
              </p>
            ))}
            <p className="text-[15px] text-ink/70">
              <Link to="/prenumerata" className="font-bold underline">
                Palygink prenumeratos planus
              </Link>{" "}
              arba{" "}
              <Link to="/duk" className="font-bold underline">
                perskaityk, kaip veikia nuoma
              </Link>
              .
            </p>
          </header>

          {rows !== null && (
            <p className="label-mono text-ink/65">
              Rinkinių šioje temoje: {products.length}
            </p>
          )}
          <h2 className="sr-only">Rinkinių sąrašas</h2>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <section className="flex flex-col gap-4 py-8">
            <h2 className="heading-display text-d-sm">Kitos temos</h2>
            <ThemeLinks activeSlug={theme.slug} />
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
