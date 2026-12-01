import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DataTable, SortableHeader } from "@/components/DataTable"
import {
  planColors,
  planLabels,
  subscriberStatusColors,
  type Plan,
  type SubscriberStatus,
} from "@/data/subscribers"
import { formatEuro } from "@/lib/plan-prices"
import { cn } from "@/lib/utils"

export interface CustomerOverviewRow {
  email: string
  name: string
  subscriberId: string | null
  plan: Plan | null
  status: SubscriberStatus | null
  rentals: number
  merchOrders: number
  giftCards: number
  totalSpentCents: number
  lastActivity: string | null
}

interface CustomersOverviewTableProps {
  rows: CustomerOverviewRow[]
  onSelect: (row: CustomerOverviewRow) => void
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

function NumberCell({ value }: { value: number }) {
  return (
    <span className="block text-right text-sm tabular-nums">
      {value > 0 ? value : <span className="text-muted-foreground">—</span>}
    </span>
  )
}

export function CustomersOverviewTable({
  rows,
  onSelect,
}: CustomersOverviewTableProps) {
  const columns = useMemo<ColumnDef<CustomerOverviewRow, unknown>[]>(
    () => [
      {
        id: "customer",
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Customer</SortableHeader>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarFallback className="text-xs">
                {initials(row.original.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-0.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelect(row.original)
                }}
                className="cursor-pointer rounded-sm text-left text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {row.original.name}
              </button>
              <span className="text-xs text-muted-foreground">
                {row.original.email}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: "type",
        header: "Type",
        accessorFn: (r) => (r.subscriberId ? "subscriber" : "guest"),
        cell: ({ row }) => {
          const { plan, status, subscriberId } = row.original
          if (!subscriberId || !plan || !status) {
            return <Badge variant="outline">Guest</Badge>
          }
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className={cn("capitalize", planColors[plan])}>
                {planLabels[plan]}
              </Badge>
              <Badge
                className={cn("capitalize", subscriberStatusColors[status])}
              >
                {status}
              </Badge>
            </div>
          )
        },
        size: 200,
      },
      {
        accessorKey: "rentals",
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Rentals
          </SortableHeader>
        ),
        cell: ({ getValue }) => <NumberCell value={getValue<number>()} />,
        size: 90,
      },
      {
        accessorKey: "merchOrders",
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Merch
          </SortableHeader>
        ),
        cell: ({ getValue }) => <NumberCell value={getValue<number>()} />,
        size: 80,
      },
      {
        accessorKey: "giftCards",
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Gift cards
          </SortableHeader>
        ),
        cell: ({ getValue }) => <NumberCell value={getValue<number>()} />,
        size: 100,
      },
      {
        accessorKey: "totalSpentCents",
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Total spent
          </SortableHeader>
        ),
        cell: ({ getValue }) => {
          const cents = getValue<number>()
          return (
            <span className="block text-right text-sm tabular-nums">
              {cents > 0 ? (
                formatEuro(cents / 100)
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </span>
          )
        },
        size: 110,
      },
      {
        accessorKey: "lastActivity",
        header: ({ column }) => (
          <SortableHeader column={column}>Last activity</SortableHeader>
        ),
        cell: ({ getValue }) => {
          const v = getValue<string | null>()
          return (
            <span className="text-sm text-muted-foreground">
              {v ? v.split("T")[0] : "—"}
            </span>
          )
        },
        size: 120,
      },
    ],
    [onSelect]
  )

  return (
    <DataTable
      caption="Customers"
      data={rows}
      columns={columns}
      onRowClick={onSelect}
      emptyMessage="No customers match."
    />
  )
}
