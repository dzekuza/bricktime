import { useEffect, useMemo, useState } from "react"
import { NewspaperIcon, PlusIcon } from "lucide-react"

import { ArticleEditSheet } from "@/components/articles/ArticleEditSheet"
import { ArticleCard } from "@/components/articles/ArticleCard"
import { DeleteDialog } from "@/components/DeleteDialog"
import { TableSection } from "@/components/TableSection"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useAuth } from "@/context/AuthContext"
import {
  hasAdminRoleClaim,
  removeCoverFromStorage,
  type Article,
} from "@/lib/articles"
import { supabase } from "@/lib/supabase"
import { toast } from "@/lib/toast"

type ArticleSort = "newest" | "updated" | "title"

function sortArticles(articles: Article[], sort: ArticleSort) {
  const sorted = [...articles]
  if (sort === "title") return sorted.sort((a, b) => a.title.localeCompare(b.title))
  if (sort === "updated") {
    return sorted.sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  }
  return sorted.sort((a, b) =>
    (b.published_at ?? b.created_at).localeCompare(a.published_at ?? a.created_at)
  )
}

export function Articles() {
  const [items, setItems] = useState<Article[]>([])
  const [sort, setSort] = useState<ArticleSort>("newest")
  const [isLoading, setIsLoading] = useState(true)
  const [editTarget, setEditTarget] = useState<Article | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null)
  const { session } = useAuth()
  const canEdit = hasAdminRoleClaim(session?.user.app_metadata?.role)
  const sortedItems = useMemo(() => sortArticles(items, sort), [items, sort])

  useEffect(() => {
    supabase
      .from("articles")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) toast.error("Could not load articles.")
        setItems(data ?? [])
        setIsLoading(false)
      })
  }, [])

  function openCreate() {
    setEditTarget(null)
    setIsSheetOpen(true)
  }

  function openEdit(article: Article) {
    setEditTarget(article)
    setIsSheetOpen(true)
  }

  function handleSaved(saved: Article) {
    setItems((prev) =>
      prev.some((a) => a.id === saved.id)
        ? prev.map((a) => (a.id === saved.id ? saved : a))
        : [saved, ...prev]
    )
  }

  async function handleDelete() {
    if (!deleteTarget) return
    const target = deleteTarget
    setDeleteTarget(null)
    // .select() returns the deleted rows: an RLS refusal deletes nothing
    // without raising an error.
    const { data, error } = await supabase
      .from("articles")
      .delete()
      .eq("id", target.id)
      .select("id")
    if (error || !data?.length) {
      toast.error("Could not delete the article. Try again.")
      return
    }
    void removeCoverFromStorage(target.cover_image_url)
    setItems((prev) => prev.filter((a) => a.id !== target.id))
    toast.success("Article deleted.")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <NewspaperIcon className="size-5" />
          <h1 className="text-2xl font-semibold tracking-tight">Articles</h1>
        </div>
        {/* Disabled until the list loads, so a late initial response can't
            drop an article created before it arrived. */}
        <Button onClick={openCreate} disabled={isLoading || !canEdit}>
          <PlusIcon className="size-4" />
          New article
        </Button>
      </div>

      {!canEdit && (
        <Alert>
          <AlertTitle>Read-only</AlertTitle>
          <AlertDescription>
            Editing articles needs the admin role on your account. Ask an admin
            to invite you from Settings.
          </AlertDescription>
        </Alert>
      )}

      <TableSection
        title="All articles"
        description="Published articles appear on the landing page and at /straipsniai."
        loading={isLoading}
      >
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No articles yet.</p>
        ) : (
          <>
            <Select
              value={sort}
              onValueChange={(value) => setSort(value as ArticleSort)}
            >
              <SelectTrigger aria-label="Sort articles" className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="updated">Recently updated</SelectItem>
                <SelectItem value="title">Title A–Z</SelectItem>
              </SelectContent>
            </Select>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sortedItems.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  onEdit={openEdit}
                  onDelete={setDeleteTarget}
                  canEdit={canEdit}
                />
              ))}
            </div>
          </>
        )}
      </TableSection>

      <ArticleEditSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        article={editTarget}
        onSaved={handleSaved}
      />

      <DeleteDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        itemName={deleteTarget?.title ?? ""}
        description="The article and its URL are removed from the site. This cannot be undone."
        onConfirm={handleDelete}
      />
    </div>
  )
}
