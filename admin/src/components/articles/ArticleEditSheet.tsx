import { useEffect, useRef, useState } from "react"
import { Loader2Icon } from "lucide-react"

import { MediaDropzone } from "@/components/content/MediaDropzone"
import { ArticleBodyEditor } from "@/components/articles/ArticleBodyEditor"
import { ArticleBodyPreview } from "@/components/articles/ArticleBodyPreview"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { supabase } from "@/lib/supabase"
import { toast } from "@/lib/toast"
import { uploadToStorage } from "@/lib/upload-to-storage"
import {
  removeCoverFromStorage,
  SLUG_PATTERN,
  UNIQUE_VIOLATION,
  type Article,
  type ArticleStatus,
} from "@/lib/articles"

type ArticleForm = {
  title: string
  slug: string
  excerpt: string
  body: string
  cover_image_url: string | null
  meta_title: string
  meta_description: string
  status: ArticleStatus
}

const EMPTY_FORM: ArticleForm = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  cover_image_url: null,
  meta_title: "",
  meta_description: "",
  status: "draft",
}

function toForm(article: Article): ArticleForm {
  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    body: article.body,
    cover_image_url: article.cover_image_url,
    meta_title: article.meta_title ?? "",
    meta_description: article.meta_description ?? "",
    status: article.status === "published" ? "published" : "draft",
  }
}

interface ArticleEditSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** null creates a new article. */
  article: Article | null
  onSaved: (article: Article) => void
}

export function ArticleEditSheet({
  open,
  onOpenChange,
  article,
  onSaved,
}: ArticleEditSheetProps) {
  const [form, setForm] = useState<ArticleForm>(EMPTY_FORM)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  // Bumped whenever the sheet opens, closes or switches article, and by every
  // new cover upload: a finishing upload only lands if it is still the latest
  // one for the same editor session.
  const uploadTokenRef = useRef(0)

  useEffect(() => {
    uploadTokenRef.current += 1
    setIsUploading(false)
    if (open) setForm(article ? toForm(article) : EMPTY_FORM)
  }, [open, article])

  // While saving, the sheet cannot close: the request would still change the
  // article after the editor thinks it was cancelled.
  function handleOpenChange(next: boolean) {
    if (isSaving) return
    onOpenChange(next)
  }

  async function handleCoverUpload(file: File) {
    // The fieldset lock disables buttons, not the dropzone's drop target.
    if (isSaving) return
    const token = ++uploadTokenRef.current
    setIsUploading(true)
    try {
      const url = await uploadToStorage(file)
      if (token === uploadTokenRef.current) set("cover_image_url", url)
    } catch {
      if (token === uploadTokenRef.current) {
        toast.error("Could not upload the image. Try again.")
      }
    } finally {
      if (token === uploadTokenRef.current) setIsUploading(false)
    }
  }

  function set<K extends keyof ArticleForm>(key: K, value: ArticleForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    if (isUploading) return
    if (!form.title.trim()) {
      toast.error("Add a title first.")
      return
    }
    const slug = form.slug.trim()
    if (slug && !SLUG_PATTERN.test(slug)) {
      toast.error(
        "URL slug: use lowercase letters, numbers and single hyphens only."
      )
      return
    }
    setIsSaving(true)
    // An empty slug lets the database build one from the title.
    const payload = {
      title: form.title.trim(),
      slug,
      excerpt: form.excerpt.trim(),
      body: form.body,
      cover_image_url: form.cover_image_url,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      status: form.status,
    }
    const query = article
      ? supabase.from("articles").update(payload).eq("id", article.id)
      : supabase.from("articles").insert(payload)
    const { data, error } = await query.select().single()
    setIsSaving(false)
    if (error) {
      toast.error(
        error.code === UNIQUE_VIOLATION
          ? "Another article already uses this URL slug."
          : "Could not save the article. Try again."
      )
      return
    }
    toast.success(
      form.status === "published" ? "Article published." : "Draft saved."
    )
    if (article?.cover_image_url !== data.cover_image_url) {
      void removeCoverFromStorage(article?.cover_image_url ?? null)
    }
    onSaved(data)
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="flex flex-col gap-0 overflow-y-auto sm:max-w-2xl">
        <SheetHeader className="pb-4">
          <SheetTitle>{article ? "Edit article" : "New article"}</SheetTitle>
          <SheetDescription>
            Shown on the landing page and at /straipsniai. Copy is in
            Lithuanian.
          </SheetDescription>
        </SheetHeader>

        <fieldset
          disabled={isSaving}
          className="flex min-w-0 flex-col gap-5 border-0 px-6 pb-6"
        >
          <div className="flex items-center justify-between rounded-lg border px-4 py-3">
            <div className="flex flex-col">
              <Label htmlFor="article-published">Published</Label>
              <span className="text-xs text-muted-foreground">
                Drafts are hidden from the site.
              </span>
            </div>
            <Switch
              id="article-published"
              checked={form.status === "published"}
              onCheckedChange={(checked) =>
                set("status", checked ? "published" : "draft")
              }
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="article-title">Title</Label>
            <Input
              id="article-title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="article-slug">URL slug</Label>
            <Input
              id="article-slug"
              value={form.slug}
              placeholder="Leave empty to build it from the title"
              onChange={(e) => set("slug", e.target.value)}
            />
            {article && (
              <span className="text-xs text-muted-foreground">
                Changing it breaks links already shared.
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="article-excerpt">Excerpt</Label>
            <Textarea
              id="article-excerpt"
              rows={2}
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
            />
            <span className="text-xs text-muted-foreground">
              Short summary on the article cards.
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <Label>Cover image</Label>
            <MediaDropzone
              value={form.cover_image_url}
              accept="image/*"
              acceptPrefix="image/"
              placeholder="Drop an image here or click to upload"
              aspectClassName="aspect-[16/9]"
              onUpload={handleCoverUpload}
              onRemove={() => {
                uploadTokenRef.current += 1
                setIsUploading(false)
                set("cover_image_url", null)
              }}
              renderPreview={(url) => (
                <img src={url} alt="" className="h-full w-full object-cover" />
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="article-body">Body</Label>
            <Tabs defaultValue="write">
              <TabsList>
                <TabsTrigger value="write">Write</TabsTrigger>
                <TabsTrigger value="html">HTML</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
              <TabsContent value="write">
                <ArticleBodyEditor
                  id="article-body"
                  value={form.body}
                  isDisabled={isSaving}
                  onChange={(html) => set("body", html)}
                />
              </TabsContent>
              <TabsContent value="html">
                <Textarea
                  id="article-body-html"
                  aria-label="Article body HTML"
                  rows={18}
                  className="font-mono text-xs"
                  value={form.body}
                  placeholder="<p>Paragraph</p>\n<h2>Section heading</h2>\n<ul><li>List item</li></ul>"
                  onChange={(e) => set("body", e.target.value)}
                />
              </TabsContent>
              <TabsContent value="preview">
                <ArticleBodyPreview html={form.body} />
              </TabsContent>
            </Tabs>
            <span className="text-xs text-muted-foreground">
              Use headings H2/H3, lists, tables, bold and links. Link to site
              pages with a path like /rinkiniai. The HTML tab edits the source;
              tags the editor does not support are dropped once you edit in
              Write.
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="article-meta-title">SEO title</Label>
            <Input
              id="article-meta-title"
              value={form.meta_title}
              placeholder="Defaults to the title"
              onChange={(e) => set("meta_title", e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="article-meta-description">SEO description</Label>
            <Textarea
              id="article-meta-description"
              rows={2}
              value={form.meta_description}
              placeholder="Defaults to the excerpt"
              onChange={(e) => set("meta_description", e.target.value)}
            />
            <span className="text-xs text-muted-foreground">
              {form.meta_description.length}/160 characters
            </span>
          </div>
        </fieldset>

        <SheetFooter className="mt-auto border-t px-6 py-4">
          <Button
            variant="outline"
            disabled={isSaving}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving || isUploading}>
            {(isSaving || isUploading) && (
              <Loader2Icon className="size-4 animate-spin" />
            )}
            {isUploading
              ? "Uploading cover…"
              : form.status === "published"
                ? "Save & publish"
                : "Save draft"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
