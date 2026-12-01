import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"

import { ImagePlaceholder } from "@/components/ImagePlaceholder"
import {
  formatArticleDate,
  getArticlePath,
  type ArticleSummary,
} from "@/lib/articles"

export function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link
      to={getArticlePath(article.slug)}
      className="brick-card brick-card-hover group flex h-full flex-col overflow-hidden bg-paper text-ink"
    >
      <div className="relative aspect-[16/10] border-b-2 border-ink bg-cream">
        {article.cover_image_url ? (
          <img
            src={article.cover_image_url}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <ImagePlaceholder compact />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 md:p-6">
        {article.published_at && (
          <time
            dateTime={article.published_at}
            className="label-mono text-ink/50"
          >
            {formatArticleDate(article.published_at)}
          </time>
        )}
        <h3 className="text-d-xs font-display leading-tight">
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="line-clamp-3 text-[15px] leading-relaxed text-ink/65">
            {article.excerpt}
          </p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[14px] font-bold">
          Skaityti
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
