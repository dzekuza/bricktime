import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"

import { ArticleCard } from "@/components/articles/ArticleCard"
import { useArticles } from "@/hooks/useArticles"
import { useReveal } from "@/hooks/useReveal"
import { ARTICLES_PATH, type ArticleSummary } from "@/lib/articles"

const LANDING_ARTICLE_COUNT = 3

// Landing-page teaser for the blog. Renders nothing until there is at least
// one published article, so the home page never shows an empty block.
export default function ArticlesSection() {
  const { articles } = useArticles(LANDING_ARTICLE_COUNT)

  if (articles.length === 0) return null

  return <ArticlesSectionContent articles={articles} />
}

// Split out so useReveal mounts after the data arrives: it looks up its
// .reveal targets once, on mount.
function ArticlesSectionContent({ articles }: { articles: ArticleSummary[] }) {
  const ref = useReveal<HTMLDivElement>()

  return (
    <section className="bg-paper py-10 md:py-20">
      <div ref={ref} className="mx-auto max-w-[1320px] px-4 md:px-7">
        <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-12">
          <div>
            <p className="label-mono mb-3 text-ink/60">Tinklaraštis</p>
            <h2 className="heading-display text-d-lg text-ink">
              Patarimai ir{" "}
              <span className="inline-block -rotate-1 border-[3px] border-ink bg-brand-mint px-2">
                istorijos
              </span>
            </h2>
          </div>
          <Link
            to={ARTICLES_PATH}
            className="brick-card brick-hover-sm inline-flex items-center gap-2 rounded-full bg-brand-yellow px-5 py-2.5 text-[15px] font-bold text-ink"
          >
            Visi straipsniai
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <ul className="reveal grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
