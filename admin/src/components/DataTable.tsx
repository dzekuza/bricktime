import * as React from "react"
import {
  type Column,
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Checkbox } from "@/components/base/checkbox/checkbox"
import { Pagination } from "@/components/base/pagination/pagination"
import { ChevronSortDown } from "@/components/foundations/icons/chevrons"
import { cx } from "@/utils/cx"

const DEFAULT_PAGE_SIZE = 25

// ── Selection column helper ─────────────────────────────────────────────────
// eslint-disable-next-line react-refresh/only-export-components
export function selectionColumn<TData>(
  getRowLabel?: (row: TData) => string
): ColumnDef<TData> {
  return {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        aria-label="Select all rows on this page"
        isSelected={table.getIsAllPageRowsSelected()}
        isIndeterminate={
          table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }
        onChange={(v) => table.toggleAllPageRowsSelected(v)}
      />
    ),
    cell: ({ row }) => (
      // The checkbox is a <label>; its click would also bubble to the row and
      // open the row's detail sheet.
      <div onClick={(e) => e.stopPropagation()}>
        <Checkbox
          aria-label={
            getRowLabel ? `Select ${getRowLabel(row.original)}` : "Select row"
          }
          isSelected={row.getIsSelected()}
          onChange={(v) => row.toggleSelected(v)}
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  }
}

/** Column ids whose header would render no text (icon-only, actions, images). */
function getUnlabelledColumnIds<TData>(columns: ColumnDef<TData, unknown>[]) {
  const ids = new Set<string>()
  for (const col of columns) {
    const accessorKey =
      "accessorKey" in col ? String(col.accessorKey) : undefined
    const hasText = col.header !== undefined && col.header !== ""
    if (hasText) continue
    if (accessorKey && col.header === undefined) continue
    const id = col.id ?? accessorKey
    if (id) ids.add(id)
  }
  return ids
}

function getSrHeaderLabel(id: string) {
  const text = id.replace(/[_-]/g, " ")
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function getAriaSort<TData>(column: Column<TData, unknown>) {
  const sorted = column.getIsSorted()
  if (sorted === "asc") return "ascending"
  if (sorted === "desc") return "descending"
  return column.getCanSort() ? "none" : undefined
}

// ── DataTable ───────────────────────────────────────────────────────────────
// BoardUI look (`.bui-table`, Checkbox, Pagination, sort chevrons) on a plain
// <table>: BoardUI's React Aria Table would take over row clicks and keyboard
// handling, and many cells here hold buttons, menus and switches that rely on
// ordinary click events and stopPropagation.
interface DataTableProps<TData> {
  data: TData[]
  /** Accessible name for the table, announced by screen readers. */
  caption: string
  columns: ColumnDef<TData, unknown>[]
  onRowClick?: (row: TData) => void
  renderBulkActions?: (
    selectedRows: TData[],
    clearSelection: () => void
  ) => React.ReactNode
  /** Rows per page; the pager only shows when there is more than one page. */
  pageSize?: number
  className?: string
  /** Shown when there are no rows. */
  emptyMessage?: string
}

export function DataTable<TData>({
  caption,
  data,
  columns,
  onRowClick,
  renderBulkActions,
  pageSize = DEFAULT_PAGE_SIZE,
  className,
  emptyMessage = 'No results.',
}: DataTableProps<TData>) {
  const unlabelledIds = React.useMemo(
    () => getUnlabelledColumnIds(columns),
    [columns]
  )
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [rowSelection, setRowSelection] = React.useState({})
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, rowSelection, pagination },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableRowSelection: true,
  })

  const selectedRows = table
    .getFilteredSelectedRowModel()
    .rows.map((r) => r.original)
  const showBulkBar = selectedRows.length > 0 && !!renderBulkActions
  const totalPages = table.getPageCount()
  const rows = table.getRowModel().rows

  function clearSelection() {
    setRowSelection({})
  }

  return (
    <section
      aria-label={caption}
      className={cx(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border-table",
        totalPages > 1 && "pb-3",
        className
      )}
    >
      {showBulkBar && (
        <div className="flex flex-wrap items-center gap-3 border-b border-separator-border bg-background-secondary-default px-3 py-2">
          <span className="text-body-medium text-text-secondary">
            {selectedRows.length} selected
          </span>
          <div className="flex items-center gap-2">
            {renderBulkActions(selectedRows, clearSelection)}
          </div>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="bui-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={getAriaSort(header.column)}
                    style={{
                      width:
                        header.column.getSize() !== 150
                          ? header.column.getSize()
                          : undefined,
                    }}
                  >
                    {header.isPlaceholder ? null : unlabelledIds.has(
                        header.column.id
                      ) ? (
                      <span className="sr-only">
                        {getSrHeaderLabel(header.column.id)}
                      </span>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={cx(
                    row.getIsSelected() && "bg-background-secondary-default",
                    onRowClick &&
                      "cursor-pointer hover:bg-background-secondary-default"
                  )}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="h-24 text-center text-text-tertiary"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="border-t border-separator-border px-3 pt-3">
          <Pagination
            page={pagination.pageIndex + 1}
            totalPages={totalPages}
            onChange={(p) => table.setPageIndex(p - 1)}
          />
        </div>
      )}
    </section>
  )
}

// ── Sortable header helper ──────────────────────────────────────────────────
export function SortableHeader<TData>({
  column,
  children,
  className,
}: {
  column: Column<TData, unknown>
  children: React.ReactNode
  className?: string
}) {
  const sorted = column.getIsSorted()
  return (
    <button
      type="button"
      className={cx(
        "flex cursor-pointer items-center gap-0.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
        className
      )}
      onClick={() => column.toggleSorting(sorted === "asc")}
    >
      {children}
      <ChevronSortDown
        aria-hidden
        className={cx(
          "size-6 shrink-0 transition-[transform,color] duration-150",
          sorted === "asc" && "rotate-180",
          sorted ? "text-text-secondary" : "text-text-tertiary"
        )}
      />
    </button>
  )
}
