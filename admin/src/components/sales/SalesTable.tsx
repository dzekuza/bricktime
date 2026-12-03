import { useMemo, useState } from "react"
import { RiExternalLinkLine, RiSearchLine } from "@remixicon/react"
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import type {
  ColumnDef,
  PaginationState,
  SortingState,
} from "@tanstack/react-table"

import { Chip } from "@/components/base/badges/chip"
import type { ChipColor } from "@/components/base/badges/chip"
import { IconLinkButton } from "@/components/base/buttons/icon-button"
import { InputBase } from "@/components/base/input/input"
import { Pagination } from "@/components/base/pagination/pagination"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control"
import { Skeleton } from "@/components/base/skeleton/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table"
import { ChevronSortDown } from "@/components/foundations/icons/chevrons"
import { formatShortDate } from "@/lib/format-date"
import {
  SALE_KIND_LABEL,
  SALE_STATUS_LABEL,
  formatMoney,
  netCents,
} from "@/lib/sales"
import type { Sale, SaleKind, SaleStatus } from "@/lib/sales"
import { cx } from "@/utils/cx"

const PAGE_SIZE = 15
const LOADING_ROWS = 8

const KIND_FILTERS: ("all" | SaleKind)[] = [
  "all",
  "subscription",
  "merch",
  "gift_card",
  "penalty",
  "courier",
]

const KIND_COLOR: Record<SaleKind, ChipColor> = {
  subscription: "blue",
  merch: "purple",
  gift_card: "orange",
  penalty: "rose",
  courier: "cyan",
  other: "neutral",
}

const STATUS_COLOR: Record<SaleStatus, ChipColor> = {
  paid: "lime",
  partially_refunded: "yellow",
  refunded: "rose",
}

const COL_WIDTHS: Record<string, string> = {
  createdAt: "w-[130px]",
  customer: "w-[240px]",
  kind: "w-[130px]",
  description: "min-w-[260px]",
  nextChargeAt: "w-[150px]",
  status: "w-[150px]",
  amountCents: "w-[120px]",
  stripe: "w-[64px]",
}

const COLUMNS: ColumnDef<Sale>[] = [
  {
    accessorKey: "createdAt",
    header: "Date",
    cell: ({ row }) => (
      <span className="text-body-medium whitespace-nowrap text-text-primary">
        {formatShortDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    id: "customer",
    accessorFn: (s) => s.customerName ?? s.customerEmail ?? "",
    header: "Customer",
    cell: ({ row }) => (
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-body-medium text-text-primary">
          {row.original.customerName ?? row.original.customerEmail ?? "—"}
        </span>
        {row.original.customerName && row.original.customerEmail && (
          <span className="truncate text-caption-1-regular text-text-tertiary">
            {row.original.customerEmail}
          </span>
        )}
      </div>
    ),
  },
  {
    accessorKey: "kind",
    header: "Type",
    cell: ({ row }) => (
      <Chip color={KIND_COLOR[row.original.kind]}>
        {SALE_KIND_LABEL[row.original.kind]}
      </Chip>
    ),
  },
  {
    accessorKey: "description",
    header: "Details",
    enableSorting: false,
    cell: ({ row }) => (
      <span
        className="block truncate text-body-regular text-text-secondary"
        title={row.original.description}
      >
        {row.original.description}
      </span>
    ),
  },
  {
    id: "nextChargeAt",
    accessorFn: (s) => s.nextChargeAt ?? undefined,
    header: "Next charge",
    sortUndefined: "last",
    cell: ({ row }) => <NextChargeCell sale={row.original} />,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Chip variant="subtle" color={STATUS_COLOR[row.original.status]}>
        {SALE_STATUS_LABEL[row.original.status]}
      </Chip>
    ),
  },
  {
    accessorKey: "amountCents",
    header: "Amount",
    cell: ({ row }) => (
      <span className="text-body-medium whitespace-nowrap text-text-primary tabular-nums">
        {formatMoney(row.original.amountCents, row.original.currency)}
      </span>
    ),
  },
  {
    id: "stripe",
    header: "",
    enableSorting: false,
    cell: ({ row }) => (
      <IconLinkButton
        icon={RiExternalLinkLine}
        size="small"
        href={row.original.stripeUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Open in Stripe"
      />
    ),
  },
]

export function SalesTable({
  sales,
  isLoading,
}: {
  sales: Sale[]
  isLoading: boolean
}) {
  const [kind, setKind] = useState<"all" | SaleKind>("all")
  const [query, setQuery] = useState("")
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ])
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  })

  const data = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sales.filter(
      (s) =>
        (kind === "all" || s.kind === kind) &&
        (q === "" ||
          [s.customerName, s.customerEmail, s.description]
            .filter(Boolean)
            .some((v) => v!.toLowerCase().includes(q)))
    )
  }, [sales, kind, query])

  const netTotal = data.reduce((sum, s) => sum + netCents(s), 0)

  const table = useReactTable({
    data,
    columns: COLUMNS,
    getRowId: (row) => row.id,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  })

  const resetPage = () => table.setPageIndex(0)
  const totalPages = table.getPageCount()

  return (
    <section
      aria-busy={isLoading || undefined}
      className={cx(
        "flex w-full flex-col rounded-2xl border border-border-table pt-2",
        totalPages > 1 ? "pb-3" : "pb-0"
      )}
    >
      <div className="flex w-full flex-col gap-3 px-3 py-1 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col justify-center">
          <p className="text-body-medium whitespace-nowrap text-text-tertiary">
            {data.length.toLocaleString()} sales
          </p>
          {isLoading ? (
            <span className="flex h-5 items-center">
              <Skeleton shape="text" className="h-3.5 w-24" />
            </span>
          ) : (
            <p className="text-body-medium whitespace-nowrap text-text-primary">
              {formatMoney(netTotal)} net of refunds
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <SegmentedControl
            aria-label="Sale type"
            selectedKeys={new Set([kind])}
            onSelectionChange={(keys) => {
              const next = [...keys][0]
              if (next) {
                setKind(next as "all" | SaleKind)
                resetPage()
              }
            }}
          >
            {KIND_FILTERS.map((k) => (
              <SegmentedControlItem key={k} id={k}>
                {k === "all" ? "All" : SALE_KIND_LABEL[k]}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
          <InputBase
            aria-label="Search sales"
            placeholder="Search customer or details"
            leadingIcon={RiSearchLine}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              resetPage()
            }}
            fieldClassName="min-w-[220px] flex-1 rounded-full bg-background-secondary-default"
            className="text-body-medium"
          />
        </div>
      </div>

      <div className="mt-2 border-t border-separator-border">
        <Table
          aria-label="Sales"
          selectionMode="none"
          className="min-w-[1150px]"
        >
          <TableHeader>
            {table.getHeaderGroups()[0].headers.map((header) => {
              const id = header.column.id
              const label = flexRender(
                header.column.columnDef.header,
                header.getContext()
              )
              const dir = header.column.getIsSorted()
              return (
                <TableColumn
                  key={header.id}
                  id={header.id}
                  isRowHeader={id === "customer"}
                  className={COL_WIDTHS[id]}
                >
                  {header.column.getCanSort() ? (
                    <button
                      type="button"
                      onClick={header.column.getToggleSortingHandler()}
                      className="flex cursor-pointer items-center gap-0.5"
                    >
                      {label}
                      <ChevronSortDown
                        className={cx(
                          "size-6 shrink-0 transition-[transform,color] duration-150",
                          dir === "asc" && "rotate-180",
                          dir ? "text-text-secondary" : "text-text-tertiary"
                        )}
                      />
                    </button>
                  ) : (
                    label
                  )}
                </TableColumn>
              )
            })}
          </TableHeader>
          <TableBody
            renderEmptyState={() => (
              <div className="flex h-40 items-center justify-center text-body-medium text-text-tertiary">
                No sales match these filters.
              </div>
            )}
          >
            {isLoading
              ? Array.from({ length: LOADING_ROWS }, (_, i) => (
                  // Cells carry no ids: one shared with a column replaces that
                  // column in React Aria's collection.
                  <TableRow key={`loading-${i}`} id={`loading-${i}`}>
                    {COLUMNS.map((_, c) => (
                      <TableCell key={c}>
                        <Skeleton shape="text" className="h-3.5 w-20" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} id={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={COL_WIDTHS[cell.column.id]}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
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

function NextChargeCell({ sale }: { sale: Sale }) {
  const date = sale.nextChargeAt ? formatShortDate(sale.nextChargeAt) : null
  switch (sale.subscriptionState) {
    case "active":
      return (
        <span className="whitespace-nowrap text-body-medium text-text-primary">
          {date}
        </span>
      )
    case "cancelling":
      return (
        <span className="whitespace-nowrap text-body-medium text-text-error-primary">
          Ends {date}
        </span>
      )
    case "paused":
      return (
        <span className="whitespace-nowrap text-body-medium text-text-secondary">
          {date ? `Paused · resumes ${date}` : "Paused"}
        </span>
      )
    case "ended":
      return <span className="text-body-medium text-text-tertiary">Ended</span>
    default:
      return <span className="text-body-medium text-text-tertiary">—</span>
  }
}
