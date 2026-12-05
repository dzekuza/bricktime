import { useState, type ComponentType } from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  PilcrowIcon,
  QuoteIcon,
  Redo2Icon,
  Undo2Icon,
} from "lucide-react"

import { ArticleTableMenu } from "@/components/articles/ArticleTableMenu"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"

type ToolbarAction = {
  label: string
  icon: ComponentType<{ className?: string }>
  /** Omitted for plain actions (undo, redo) that are not toggles. */
  isActive?: boolean
  run: () => void
}

export function ArticleEditorToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      isParagraph: e.isActive("paragraph"),
      isH2: e.isActive("heading", { level: 2 }),
      isH3: e.isActive("heading", { level: 3 }),
      isBold: e.isActive("bold"),
      isItalic: e.isActive("italic"),
      isBulletList: e.isActive("bulletList"),
      isOrderedList: e.isActive("orderedList"),
      isQuote: e.isActive("blockquote"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })

  const chain = () => editor.chain().focus()
  const groups: ToolbarAction[][] = [
    [
      {
        label: "Paragraph",
        icon: PilcrowIcon,
        isActive: state.isParagraph,
        run: () => chain().setParagraph().run(),
      },
      {
        label: "Heading 2",
        icon: Heading2Icon,
        isActive: state.isH2,
        run: () => chain().toggleHeading({ level: 2 }).run(),
      },
      {
        label: "Heading 3",
        icon: Heading3Icon,
        isActive: state.isH3,
        run: () => chain().toggleHeading({ level: 3 }).run(),
      },
    ],
    [
      {
        label: "Bold",
        icon: BoldIcon,
        isActive: state.isBold,
        run: () => chain().toggleBold().run(),
      },
      {
        label: "Italic",
        icon: ItalicIcon,
        isActive: state.isItalic,
        run: () => chain().toggleItalic().run(),
      },
    ],
    [
      {
        label: "Bullet list",
        icon: ListIcon,
        isActive: state.isBulletList,
        run: () => chain().toggleBulletList().run(),
      },
      {
        label: "Numbered list",
        icon: ListOrderedIcon,
        isActive: state.isOrderedList,
        run: () => chain().toggleOrderedList().run(),
      },
      {
        label: "Quote",
        icon: QuoteIcon,
        isActive: state.isQuote,
        run: () => chain().toggleBlockquote().run(),
      },
    ],
  ]

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-input p-1">
      {groups.map((group, index) => (
        <div key={index} className="flex items-center gap-1">
          {index > 0 && (
            <Separator orientation="vertical" className="mr-1 h-5" />
          )}
          {group.map((action) => (
            <ToolbarButton key={action.label} {...action} />
          ))}
        </div>
      ))}
      <Separator orientation="vertical" className="h-5" />
      <LinkButton editor={editor} />
      <ArticleTableMenu editor={editor} />
      <div className="ml-auto flex items-center gap-1">
        <ToolbarButton
          label="Undo"
          icon={Undo2Icon}
          isDisabled={!state.canUndo}
          run={() => chain().undo().run()}
        />
        <ToolbarButton
          label="Redo"
          icon={Redo2Icon}
          isDisabled={!state.canRedo}
          run={() => chain().redo().run()}
        />
      </div>
    </div>
  )
}

function ToolbarButton({
  label,
  icon: Icon,
  isActive,
  isDisabled,
  run,
}: ToolbarAction & { isDisabled?: boolean }) {
  return (
    <Button
      type="button"
      size="icon-sm"
      variant={isActive ? "secondary" : "ghost"}
      aria-label={label}
      aria-pressed={isActive}
      title={label}
      disabled={isDisabled}
      // Keeps focus and the selection in the editor while clicking.
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      <Icon className="size-4" />
    </Button>
  )
}

function LinkButton({ editor }: { editor: Editor }) {
  const [isOpen, setIsOpen] = useState(false)
  const [href, setHref] = useState("")
  const isLink = useEditorState({
    editor,
    selector: ({ editor: e }) => e.isActive("link"),
  })

  function handleOpenChange(next: boolean) {
    if (next) setHref((editor.getAttributes("link").href as string) ?? "")
    setIsOpen(next)
  }

  function apply() {
    const url = toLinkHref(href)
    const chain = editor.chain().focus().extendMarkRange("link")
    if (!url) {
      chain.unsetLink().run()
    } else if (editor.state.selection.empty && !isLink) {
      // Nothing selected: insert the URL itself as the link text.
      chain
        .insertContent({
          type: "text",
          text: url,
          marks: [{ type: "link", attrs: { href: url } }],
        })
        .run()
    } else {
      chain.setLink({ href: url }).run()
    }
    setIsOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size="icon-sm"
          variant={isLink ? "secondary" : "ghost"}
          aria-label="Link"
          aria-pressed={isLink}
          title="Link"
        >
          <LinkIcon className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            apply()
          }}
        >
          <Input
            autoFocus
            value={href}
            placeholder="/rinkiniai or https://…"
            onChange={(e) => setHref(e.target.value)}
          />
          <span className="text-xs text-muted-foreground">
            Use a path like /prenumerata for pages on bricktime.lt.
          </span>
          <div className="flex justify-end gap-2">
            {isLink && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setHref("")
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange("link")
                    .unsetLink()
                    .run()
                  setIsOpen(false)
                }}
              >
                Remove
              </Button>
            )}
            <Button type="submit" size="sm">
              {isLink ? "Update" : "Add link"}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}

// A bare domain like example.com would be stored as a relative path and break
// on the storefront, so it gets https://. Paths, anchors and URLs with a
// scheme (https:, mailto:, tel:) stay as typed.
function toLinkHref(input: string): string {
  const url = input.trim()
  if (!url || /^[/#?]/.test(url) || /^[a-z][a-z0-9+.-]*:/i.test(url)) {
    return url
  }
  return /^[^\s/]+\.[a-z]{2,}(?:[/?#:]|$)/i.test(url) ? `https://${url}` : url
}
