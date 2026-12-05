import { useEffect, useRef } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Image from "@tiptap/extension-image"
import { TableKit } from "@tiptap/extension-table"

import { ArticleEditorToolbar } from "@/components/articles/ArticleEditorToolbar"
import { toCleanArticleHtml } from "@/lib/article-html"
import { cn } from "@/lib/utils"

// Only the tags the storefront styles in `.article-body`.
const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    horizontalRule: false,
    strike: false,
    underline: false,
    // Would append an empty <p></p> after a closing list or heading.
    trailingNode: false,
    link: {
      openOnClick: false,
      autolink: true,
      defaultProtocol: "https",
      // Internal links like /rinkiniai stay plain: no forced new tab or rel.
      HTMLAttributes: { target: null, rel: null },
    },
  }),
  Image,
  // Column resizing would store pixel widths the storefront does not use.
  TableKit.configure({ table: { resizable: false } }),
]

interface ArticleBodyEditorProps {
  id: string
  value: string
  isDisabled?: boolean
  onChange: (html: string) => void
}

export function ArticleBodyEditor({
  id,
  value,
  isDisabled = false,
  onChange,
}: ArticleBodyEditorProps) {
  // The HTML this editor last produced or loaded. Loading an article does not
  // call onChange, so an article saved without edits keeps its exact HTML.
  const lastHtmlRef = useRef(value)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const editor = useEditor({
    extensions: EXTENSIONS,
    content: value,
    editable: !isDisabled,
    editorProps: {
      attributes: {
        id,
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": "Article body",
        class: "article-editor-content",
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = current.isEmpty ? "" : toCleanArticleHtml(current.getHTML())
      lastHtmlRef.current = html
      onChangeRef.current(html)
    },
  })

  useEffect(() => {
    if (!editor || value === lastHtmlRef.current) return
    lastHtmlRef.current = value
    editor.commands.setContent(value, { emitUpdate: false })
  }, [editor, value])

  useEffect(() => {
    // setEditable emits an update by default, which would rewrite the body.
    editor?.setEditable(!isDisabled, false)
  }, [editor, isDisabled])

  return (
    <div
      className={cn(
        "rounded-lg border border-input transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30",
        isDisabled && "opacity-50"
      )}
    >
      {editor && <ArticleEditorToolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  )
}
