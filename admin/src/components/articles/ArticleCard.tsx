import {
  ExternalLinkIcon,
  NewspaperIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { IconButton } from "@/components/ui/icon-button"
import { getArticleUrl, type Article } from "@/lib/articles"

interface ArticleCardProps {
  article: Article
  onEdit: (article: Article) => void
  onDelete: (article: Article) => void
  /** Read-only admins can open the article but not change or delete it. */
  canEdit: boolean
}

export function ArticleCard({
  article,
  onEdit,
  onDelete,
  canEdit,
}: ArticleCardProps) {
  const isPublished = article.status === "published"

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <button
        type="button"
        onClick={() => onEdit(article)}
        aria-label={`Edit ${article.title}`}
        className="flex flex-1 cursor-pointer flex-col text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="relative aspect-video w-full bg-muted">
          {article.cover_image_url ? (
            <img
              src={article.cover_image_url}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-muted-foreground">
              <NewspaperIcon className="size-8" aria-hidden="true" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            {isPublished ? (
              <Badge>Published</Badge>
            ) : (
              <Badge variant="secondary">Draft</Badge>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold">
            {article.title}
          </h3>
          <p className="line-clamp-3 text-sm text-muted-foreground">
            {article.excerpt}
          </p>
        </div>
      </button>
      <div className="flex items-center justify-between gap-2 border-t px-4 py-2">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-xs text-muted-foreground">
            /straipsniai/{article.slug}
          </span>
          <span className="text-xs text-muted-foreground">
            {isPublished && article.published_at
              ? `Published ${new Date(article.published_at).toLocaleDateString()}`
              : `Updated ${new Date(article.updated_at).toLocaleDateString()}`}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {isPublished && (
            <IconButton
              label={`Open ${article.title} on the site`}
              onClick={() =>
                window.open(
                  getArticleUrl(article.slug),
                  "_blank",
                  "noopener,noreferrer"
                )
              }
            >
              <ExternalLinkIcon className="size-4" />
            </IconButton>
          )}
          {canEdit && (
            <>
              <IconButton
                label={`Edit ${article.title}`}
                onClick={() => onEdit(article)}
              >
                <PencilIcon className="size-4" />
              </IconButton>
              <IconButton
                label={`Delete ${article.title}`}
                className="text-destructive hover:text-destructive"
                onClick={() => onDelete(article)}
              >
                <Trash2Icon className="size-4" />
              </IconButton>
            </>
          )}
        </div>
      </div>
    </Card>
  )
}
