import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"

import { DataTable } from "@/components/DataTable"
import { TableSection } from "@/components/TableSection"
import { Badge } from "@/components/ui/badge"
import {
  planColors,
  planLabels,
  subscriberStatusColors,
} from "@/data/subscribers"
import type { RecentCustomer } from "@/hooks/use-dashboard-tables"
import { formatShortDate } from "@/lib/format-date"
import { cn } from "@/lib/utils"

interface RecentCustomersTableProps {
  customers: RecentCustomer[]
  description: string
  loading: boolean
}

export function RecentCustomersTable({
  customers,
  description,
  loading,
}: RecentCustomersTableProps) {
  const columns = useMemo<ColumnDef<RecentCustomer, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Customer",
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.email}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "plan",
        header: "Plan",
        cell: ({ row }) =>
          row.original.hasSubscription ? (
            <Badge className={cn(planColors[row.original.plan])}>
              {planLabels[row.original.plan]}
            </Badge>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.hasSubscription ? (
            <Badge
              className={cn("capitalize", subscriberStatusColors[row.original.status])}
            >
              {row.original.status}
            </Badge>
          ) : (
            <Badge variant="outline">No plan</Badge>
          ),
      },
      {
        accessorKey: "joinedAt",
        header: "Joined",
        cell: ({ row }) => formatShortDate(row.original.joinedAt),
      },
    ],
    []
  )

  return (
    <TableSection
      title="New customers"
      description={description}
      href="/subscribers"
      linkLabel="View all customers"
      loading={loading}
    >
      <DataTable caption="New customers" columns={columns} data={customers}
        emptyMessage="No sign-ups in this period"
      />
    </TableSection>
  )
}
