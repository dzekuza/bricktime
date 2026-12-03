import * as React from "react"
import {
  type Column,
  type ColumnDef,
  type PaginationState,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Checkbox } from "@/components/base/checkbox/checkbox"
import { InputBase } from "@/components/base/input/input"
import { Pagination } from "@/components/base/pagination/pagination"
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table"
import { RiSearchLine } from "@remixicon/react"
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
        slot={null}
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
          slot={null}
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

function getAriaSort<TData>(column: Column<TData, unknown>) {
  const sorted = column.getIsSorted()
  if (sorted === "asc") return "ascending"
  if (sorted === "desc") return "descending"
  return column.getCanSort() ? "none" : undefined
}

function getSrHeaderLabel(id: string) {
  const text = id.replace(/[_-]/g, " ")
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Matches a search term against every text, number and boolean value of a row. */
function matchesSearch(value: unknown, term: string): boolean {
  if (typeof value === "string") return value.toLowerCase().includes(term)
  if (typeof value === "number" || typeof value === "boolean")
    return String(value).includes(term)
  if (value && typeof value === "object")
    return Object.values(value).some((v) => matchesSearch(v, term))
  return false
}

// A row activates on Enter and Space; those keys pressed on a button or switch
// inside a cell belong to that control only.
function keepActivationKeys(event: React.KeyboardEvent) {
  if (event.key === "Enter" || event.key === " ") event.stopPropagation()
}

// A button activated from the keyboard also fires a click (detail 0), which
// the row would read as a press on itself.
function keepKeyboardClicks(event: React.MouseEvent) {
  const target = event.target as Element
  if (event.detail === 0 && target.closest("button, a, input"))
    event.stopPropagation()
}

// ── DataTable ───────────────────────────────────────────────────────────────
// BoardUI's data table recipe: a card with a result count and controls, the
// React Aria table primitive driven by TanStack, and a pager.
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
  /** Adds a search box that filters on any value in a row. */
  searchable?: boolean
  /** Extra controls on the right of the toolbar. */
  toolbar?: React.ReactNode
}

export function DataTable<TData>({
  caption,
  data,
  columns,
  onRowClick,
  renderBulkActions,
  pageSize = DEFAULT_PAGE_SIZE,
  className,
  emptyMessage = "No results.",
  searchable = false,
  toolbar,
}: DataTableProps<TData>) {
  const unlabelledIds = React.useMemo(
    () => getUnlabelledColumnIds(columns),
    [columns]
  )
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [rowSelection, setRowSelection] = React.useState({})
  const [search, setSearch] = React.useState("")
  const [pagination, setPagination] = React.useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, rowSelection, pagination, globalFilter: search },
    onGlobalFilterChange: setSearch,
    globalFilterFn: (row, _columnId, term: string) =>
      matchesSearch(row.original, term.trim().toLowerCase()),
    // The default skips columns whose first value isn't text; the filter above
    // reads the whole row, so any one column is enough to run it.
    getColumnCanGlobalFilter: () => true,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableRowSelection: true,
  })

  // Includes rows the search currently hides: they stay selected.
  const selectedRows = table.getSelectedRowModel().rows.map((r) => r.original)
  const showBulkBar = selectedRows.length > 0 && !!renderBulkActions
  const totalPages = table.getPageCount()
  const rows = table.getRowModel().rows
  const resultCount = table.getFilteredRowModel().rows.length
  // The last group holds one header per rendered column, grouped or not.
  const headerGroups = table.getHeaderGroups()
  const headers = headerGroups[headerGroups.length - 1].headers
  // React Aria needs one column that names each row.
  const rowHeaderId = (
    headers.find((h) => h.column.id !== "select") ?? headers[0]
  )?.id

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

      <div className="flex w-full flex-wrap items-center justify-between gap-3 px-3 py-2.5">
        <p
          aria-live="polite"
          className="text-body-medium whitespace-nowrap text-text-tertiary"
        >
          {resultCount.toLocaleString()}{" "}
          {resultCount === 1 ? "result" : "results"}
        </p>
        {(searchable || toolbar) && (
          <div className="flex flex-wrap items-center gap-2.5">
            {toolbar}
            {searchable && (
              <InputBase
                aria-label={`Search ${caption}`}
                placeholder="Search"
                leadingIcon={RiSearchLine}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  table.setPageIndex(0)
                }}
                fieldClassName="min-w-[200px] rounded-full bg-background-secondary-default"
                className="text-body-medium"
              />
            )}
          </div>
        )}
      </div>

      <div className="border-t border-separator-border">
        <Table aria-label={caption} selectionMode="none">
          <TableHeader>
            {headers.map((header) => (
              <TableColumn
                key={header.id}
                id={header.id}
                isRowHeader={header.id === rowHeaderId}
                // React Aria only sets aria-sort for its own sorting; TanStack
                // sorts here, so it goes on the rendered cell.
                render={(props) => (
                  <th
                    {...(props as React.ThHTMLAttributes<HTMLTableCellElement>)}
                    aria-sort={getAriaSort(header.column)}
                  />
                )}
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
              </TableColumn>
            ))}
          </TableHeader>
          <TableBody
            renderEmptyState={() => (
              <div className="flex h-24 items-center justify-center text-body-medium text-text-tertiary">
                {emptyMessage}
              </div>
            )}
          >
            {rows.map((row) => (
              <TableRow
                key={row.id}
                id={row.id}
                data-state={row.getIsSelected() ? "selected" : undefined}
                className={cx(
                  row.getIsSelected() && "bg-background-secondary-default",
                  onRowClick &&
                    "cursor-pointer hover:bg-background-secondary-default"
                )}
                onAction={
                  onRowClick ? () => onRowClick(row.original) : undefined
                }
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <div
                      onKeyDown={keepActivationKeys}
                      onClick={keepKeyboardClicks}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </div>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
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
      {sorted && (
        <span className="sr-only">
          , sorted {sorted === "asc" ? "ascending" : "descending"}
        </span>
      )}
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
