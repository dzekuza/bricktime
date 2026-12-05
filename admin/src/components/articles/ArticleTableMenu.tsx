import { useEditorState, type Editor } from "@tiptap/react"
import { TableIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function ArticleTableMenu({ editor }: { editor: Editor }) {
  const isInTable = useEditorState({
    editor,
    selector: ({ editor: e }) => e.isActive("table"),
  })

  const chain = () => editor.chain().focus()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          size="icon-sm"
          variant={isInTable ? "secondary" : "ghost"}
          aria-label="Table"
          title="Table"
        >
          <TableIcon className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-48"
        // The commands focus the editor; the trigger must not take it back.
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        {isInTable ? (
          <>
            <DropdownMenuItem onSelect={() => chain().addRowAfter().run()}>
              Add row below
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => chain().addColumnAfter().run()}>
              Add column right
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => chain().deleteRow().run()}>
              Delete row
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => chain().deleteColumn().run()}>
              Delete column
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => chain().deleteTable().run()}
            >
              Delete table
            </DropdownMenuItem>
          </>
        ) : (
          <DropdownMenuItem
            onSelect={() =>
              chain()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run()
            }
          >
            Insert table
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
