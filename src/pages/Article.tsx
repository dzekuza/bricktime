import { useEffect, useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import DOMPurify from "dompurify"

import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { Seo } from "@/components/Seo"
import NotFound from "@/pages/NotFound"
import { useBreadcrumbLabel } from "@/contexts/BreadcrumbContext"
import { supabase } from "@/lib/supabase"
import {
  LOAD_ERROR_TEXT,
  formatArticleDate,
  getArticlePath,
  type Article as ArticleRow,
} from "@/lib/articles"

const SITE_URL = "https://www.bricktime.lt"

// Wide tables scroll inside their own box instead of widening the page.
const wrapTables = (html: string) =>
  html
    .replace(/<table\b/g, '<div class="article-table"><table')
    .replace(/<\/table>/g, "</table></div>")

export default function Article() {
  const { slug = "" } = useParams<{ slug: string }>()
  const { setLabel } = useBreadcrumbLabel()
  const [article, setArticle] = useState<ArticleRow | null | undefined>(
    undefined
  )
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let isCancelled = false
    setArticle(undefined)
    setHasError(false)
    const handleError = (error: unknown) => {
      if (isCancelled) return
      console.error("[articles] article query failed", error)
      setHasError(true)
    }
    supabase
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) return handleError(error)
        if (isCancelled) return
        setArticle(data)
        setLabel(data?.title ?? null)
      }, handleError)
    return () => {
      isCancelled = true
      setLabel(null)
    }
  }, [slug, setLabel])

  const bodyHtml = useMemo(
    () => (article ? wrapTables(DOMPurify.sanitize(article.body)) : ""),
    [article]
  )

  // A failed request is not a missing article: no 404, and nothing to index.
  if (hasError) {
    return (
      <>
        <Seo title="Straipsnis" path={`/straipsniai/${slug}`} noindex />
        <Nav />
        <main className="mx-auto max-w-[820px] px-4 py-20 text-ink md:px-7">
          <p className="text-[17px] text-ink/65">{LOAD_ERROR_TEXT}</p>
        </main>
        <Footer />
      </>
    )
  }

  if (article === null) return <NotFound />

  if (article === undefined) {
    return (
      <>
        <Nav />
        <div className="mx-auto max-w-[820px] px-4 py-20 md:px-7">
          <div className="h-10 w-3/4 rounded bg-ink/10" />
          <div className="brick-card mt-8 aspect-[16/9] animate-pulse bg-ink/10" />
          <div className="mt-8 h-40 rounded bg-ink/10" />
        </div>
        <Footer />
      </>
    )
  }

  const path = getArticlePath(article.slug)
  const description = article.meta_description || article.excerpt

  return (
    <>
      <Seo
        title={article.meta_title || article.title}
        description={description || undefined}
        path={path}
        image={article.cover_image_url ?? undefined}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: description || undefined,
          image: article.cover_image_url ?? undefined,
          datePublished: article.published_at ?? undefined,
          dateModified: article.updated_at,
          mainEntityOfPage: `${SITE_URL}${path}`,
          author: { "@type": "Organization", name: "Brick Time" },
          publisher: { "@type": "Organization", name: "Brick Time" },
        }}
      />
      <Nav />
      <main className="bg-paper text-ink">
        <article className="mx-auto max-w-[820px] px-4 py-10 md:px-7 md:py-20">
          <h1 className="heading-display text-d-lg text-ink">
            {article.title}
          </h1>
          {article.published_at && (
            <time
              dateTime={article.published_at}
              className="label-mono mt-5 block text-ink/65"
            >
              {formatArticleDate(article.published_at)}
            </time>
          )}
          {article.cover_image_url && (
            <img
              src={article.cover_image_url}
              alt=""
              className="brick-card mt-8 aspect-[16/9] w-full object-cover"
            />
          )}
          <div
            className="article-body mt-10"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </article>
      </main>
      <Footer />
    </>
  )
}
