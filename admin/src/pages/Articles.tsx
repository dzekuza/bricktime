import { useEffect, useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import {
  ExternalLinkIcon,
  NewspaperIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

import { ArticleEditSheet } from "@/components/articles/ArticleEditSheet"
import { DataTable, SortableHeader } from "@/components/DataTable"
import { DeleteDialog } from "@/components/DeleteDialog"
import { TableSection } from "@/components/TableSection"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useAuth } from "@/context/AuthContext"
import {
  getArticleUrl,
  hasAdminRoleClaim,
  removeCoverFromStorage,
  type Article,
} from "@/lib/articles"
import { supabase } from "@/lib/supabase"
import { toast } from "@/lib/toast"

export function Articles() {
  const [items, setItems] = useState<Article[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [editTarget, setEditTarget] = useState<Article | null>(null)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null)
  const { session } = useAuth()
  const canEdit = hasAdminRoleClaim(session?.user.app_metadata?.role)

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

  const columns = useMemo<ColumnDef<Article>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <SortableHeader column={column}>Title</SortableHeader>
        ),
        cell: ({ row }) => (
          <div className="flex min-w-0 flex-col">
            <span className="font-medium">{row.original.title}</span>
            <span className="truncate text-xs text-muted-foreground">
              /straipsniai/{row.original.slug}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.status === "published" ? (
            <Badge>Published</Badge>
          ) : (
            <Badge variant="outline">Draft</Badge>
          ),
      },
      {
        accessorKey: "published_at",
        header: ({ column }) => (
          <SortableHeader column={column}>Published</SortableHeader>
        ),
        cell: ({ row }) =>
          row.original.published_at
            ? new Date(row.original.published_at).toLocaleDateString()
            : "—",
      },
      {
        accessorKey: "updated_at",
        header: ({ column }) => (
          <SortableHeader column={column}>Updated</SortableHeader>
        ),
        cell: ({ row }) =>
          new Date(row.original.updated_at).toLocaleDateString(),
      },
      {
        id: "actions",
        cell: ({ row }) => (
          <div
            className="flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {row.original.status === "published" && (
              <IconButton
                label={`Open ${row.original.title} on the site`}
                onClick={() =>
                  window.open(
                    getArticleUrl(row.original.slug),
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                <ExternalLinkIcon className="size-4" />
              </IconButton>
            )}
            <IconButton
              label={`Edit ${row.original.title}`}
              onClick={() => openEdit(row.original)}
            >
              <PencilIcon className="size-4" />
            </IconButton>
            <IconButton
              label={`Delete ${row.original.title}`}
              className="text-destructive hover:text-destructive"
              onClick={() => setDeleteTarget(row.original)}
            >
              <Trash2Icon className="size-4" />
            </IconButton>
          </div>
        ),
      },
    ],
    []
  )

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
        <DataTable
          caption="Articles"
          columns={columns}
          data={items}
          onRowClick={openEdit}
        />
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
