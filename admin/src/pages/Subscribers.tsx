import { useState, useMemo, useEffect, useRef } from "react"
import { toast } from "@/lib/toast"
import { useAssistantPanel } from "@/context/AssistantContext"
import {
  MoreHorizontalIcon,
  SearchIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { IconButton } from "@/components/ui/icon-button"
import { useQuerySearch } from "@/hooks/use-query-search"
import { SearchInput } from "@/components/ui/search-input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  planColors,
  planLabels,
  subscriberStatusColors,
  type Subscriber,
  type SubscriberStatus,
} from "@/data/subscribers"
import { LIVE_TIERS } from "@/data/products"
import { supabase } from "@/lib/supabase"
import { fetchLastPayments, fetchPlanPrices, formatEuro } from "@/lib/plan-prices"

import {
  DataTable,
  SortableHeader,
  selectionColumn,
} from "@/components/DataTable"
import { DeleteDialog } from "@/components/DeleteDialog"
import { SubscriberProfileSheet } from "@/components/SubscriberProfileSheet"

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function Subscribers() {
  const { openWith: openAssistant } = useAssistantPanel()
  const [items, setItems] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useQuerySearch()
  const [planFilter, setPlanFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [deleteTarget, setDeleteTarget] = useState<Subscriber | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [profileTarget, setProfileTarget] = useState<Subscriber | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [syncState, setSyncState] = useState<string | null>(null)
  // A ref, not state: the table's memoized columns call handleSetStatus from
  // an earlier render and must still see the loaded prices.
  const planPrices = useRef<Record<string, number>>({})

  useEffect(() => {
    async function load() {
      const [{ data: subs }, { data: orderRows }, prices, payments] = await Promise.all([
        supabase
          .from("subscribers")
          .select("*")
          .order("joined_at", { ascending: false }),
        supabase.from("orders").select("subscriber_id"),
        fetchPlanPrices(),
        fetchLastPayments(),
      ])
      planPrices.current = prices

      const countMap: Record<string, number> = {}
      for (const o of orderRows ?? []) {
        countMap[o.subscriber_id] = (countMap[o.subscriber_id] ?? 0) + 1
      }

      if (subs) {
        setItems(
          subs.map((s) => ({
            id: s.id,
            name: s.name,
            email: s.email,
            plan: s.plan as Subscriber["plan"],
            status: s.status as SubscriberStatus,
            joined: s.joined_at.split("T")[0],
            // What they actually pay (codes, gift cards); plan price until a
            // paid invoice is recorded.
            monthlySpend:
              s.status === "active"
                ? (payments[s.id]?.monthly ?? prices[s.plan] ?? 0)
                : 0,
            setsRented: countMap[s.id] ?? 0,
            lastPayment: payments[s.id],
          }))
        )
      }
      setLoading(false)
    }
    load()
  }, [])

  const filtered = useMemo(
    () =>
      items.filter((s) => {
        const q = search.toLowerCase()
        return (
          (s.name.toLowerCase().includes(q) ||
            s.email.toLowerCase().includes(q)) &&
          (planFilter === "all" || s.plan === planFilter) &&
          (statusFilter === "all" || s.status === statusFilter)
        )
      }),
    [items, search, planFilter, statusFilter]
  )

  const active = items.filter((s) => s.status === "active").length
  const mrr = items
    .filter((s) => s.status === "active")
    .reduce((sum, s) => sum + s.monthlySpend, 0)
  const churn = items.filter((s) => s.status === "cancelled").length

  // Copies paid invoices from Stripe (incl. ones from before the webhook
  // recorded them), then reloads so the amounts show.
  async function handleSyncPayments() {
    setSyncState("Syncing…")
    const { data, error } = await supabase.functions.invoke<{
      invoices?: number
      error?: string
    }>("sync-subscription-invoices")
    if (error || data?.error) {
      setSyncState(`Sync failed: ${error?.message ?? data?.error}`)
      return
    }
    setSyncState(`Synced ${data?.invoices ?? 0} invoices`)
    window.location.reload()
  }

  function openProfile(sub: Subscriber) {
    setProfileTarget(sub)
    setProfileOpen(true)
  }

  async function handleSetStatus(ids: string[], status: SubscriberStatus) {
    // Cancelling has to end the Stripe subscription too; a status-only update
    // leaves it billing and blocks the member from picking a new plan.
    if (status === "cancelled") {
      const { data, error } = await supabase.functions.invoke<{
        success?: boolean
        errors?: { id: string; message: string }[]
        error?: string
      }>("admin-cancel-subscription", { body: { ids } })
      if (error || data?.error || data?.errors) {
        console.error(
          "Cancel failed:",
          error?.message ??
            data?.error ??
            data?.errors?.map((e) => e.message).join(", ")
        )
        return
      }
    } else {
      const { error } = await supabase
        .from("subscribers")
        .update({ status, updated_at: new Date().toISOString() })
        .in("id", ids)
      if (error) {
        console.error("Status update failed:", error.message)
        return
      }
    }
    setItems((prev) =>
      prev.map((s) =>
        ids.includes(s.id)
          ? {
              ...s,
              status,
              monthlySpend:
                status === "cancelled" || status === "paused"
                  ? 0
                  : (s.lastPayment?.monthly ?? planPrices.current[s.plan] ?? 0),
            }
          : s
      )
    )
    setProfileTarget((prev) =>
      prev && ids.includes(prev.id)
        ? {
            ...prev,
            status,
            monthlySpend:
              status === "cancelled" || status === "paused"
                ? 0
                : (prev.lastPayment?.monthly ?? planPrices.current[prev.plan] ?? 0),
          }
        : prev
    )
  }

  async function handleDelete(ids: string[]) {
    const { data, error } = await supabase.functions.invoke<{
      success?: boolean
      errors?: { id: string; message: string }[]
      error?: string
    }>("delete-subscriber", { body: { ids } })
    if (error || data?.error || data?.errors) {
      console.error(
        "Delete failed:",
        error?.message ??
          data?.error ??
          data?.errors?.map((e) => e.message).join(", ")
      )
      toast.error("Could not delete the customer. Try again.")
      return
    }
    setItems((prev) => prev.filter((s) => !ids.includes(s.id)))
    toast.success(ids.length === 1 ? "Customer deleted" : `${ids.length} customers deleted`)
  }

  function openDelete(sub: Subscriber) {
    setDeleteTarget(sub)
    setDeleteOpen(true)
  }

  const columns = useMemo<ColumnDef<Subscriber, unknown>[]>(
    () => [
      selectionColumn<Subscriber>((s) => s.name),
      {
        id: "subscriber",
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Subscriber</SortableHeader>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarFallback className="text-xs">
                {initials(row.original.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{row.original.name}</span>
              <span className="text-xs text-muted-foreground">
                {row.original.email}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "plan",
        header: "Plan",
        cell: ({ getValue }) => {
          const v = getValue<Subscriber["plan"]>()
          return (
            <Badge className={cn("capitalize", planColors[v])}>
              {planLabels[v]}
            </Badge>
          )
        },
        size: 100,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ getValue }) => {
          const v = getValue<SubscriberStatus>()
          return (
            <Badge className={cn("capitalize", subscriberStatusColors[v])}>
              {v}
            </Badge>
          )
        },
        size: 100,
      },
      {
        accessorKey: "joined",
        header: ({ column }) => (
          <SortableHeader column={column}>Joined</SortableHeader>
        ),
        cell: ({ getValue }) => (
          <span className="text-sm text-muted-foreground">
            {getValue<string>()}
          </span>
        ),
        size: 120,
      },
      {
        accessorKey: "monthlySpend",
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Monthly
          </SortableHeader>
        ),
        cell: ({ getValue }) => {
          const v = getValue<number>()
          return (
            <span className="block text-right text-sm tabular-nums">
              {v > 0 ? (
                formatEuro(v)
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </span>
          )
        },
        size: 90,
      },
      {
        id: "lastPayment",
        accessorFn: (s) => s.lastPayment?.amount ?? -1,
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Last paid
          </SortableHeader>
        ),
        cell: ({ row }) => {
          const p = row.original.lastPayment
          if (!p) {
            return (
              <span className="block text-right text-sm text-muted-foreground">
                —
              </span>
            )
          }
          const notes = [
            p.couponName,
            p.discount > 0 ? `−${formatEuro(p.discount)}` : null,
            p.credit > 0 ? `credit ${formatEuro(p.credit)}` : null,
          ].filter(Boolean)
          return (
            <span className="flex flex-col items-end text-sm tabular-nums">
              <span>
                {formatEuro(p.amount)}
                {p.interval === "year" && (
                  <span className="text-muted-foreground">/yr</span>
                )}
              </span>
              {notes.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  {notes.join(" · ")}
                </span>
              )}
            </span>
          )
        },
        size: 120,
      },
      {
        accessorKey: "setsRented",
        header: ({ column }) => (
          <SortableHeader column={column} className="w-full justify-end">
            Sets
          </SortableHeader>
        ),
        cell: ({ getValue }) => (
          <span className="block text-right text-sm tabular-nums">
            {getValue<number>()}
          </span>
        ),
        size: 70,
      },
      {
        id: "actions",
        size: 50,
        cell: ({ row }) => {
          const sub = row.original
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  label={`Actions for ${sub.email}`}
                  className="size-8"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontalIcon className="size-4" />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={() => openProfile(sub)}>
                    View profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => window.open(`mailto:${sub.email}`)}
                  >
                    Send email
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  {sub.status !== "active" && (
                    <DropdownMenuItem
                      onSelect={() => handleSetStatus([sub.id], "active")}
                    >
                      Mark as active
                    </DropdownMenuItem>
                  )}
                  {sub.status !== "paused" && (
                    <DropdownMenuItem
                      onSelect={() => handleSetStatus([sub.id], "paused")}
                    >
                      Pause subscription
                    </DropdownMenuItem>
                  )}
                  {sub.status !== "cancelled" && (
                    <DropdownMenuItem
                      onSelect={() => handleSetStatus([sub.id], "cancelled")}
                    >
                      Cancel subscription
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => openDelete(sub)}
                >
                  Delete account
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
    ],
    []
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Customers &amp; Subscribers
          </h1>
          <p className="text-sm text-muted-foreground">
            {loading ? "Loading…" : `${items.length} total members`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {syncState && (
            <span className="text-xs text-muted-foreground">{syncState}</span>
          )}
          <Button
            variant="outline"
            size="sm"
            disabled={syncState === "Syncing…"}
            onClick={handleSyncPayments}
          >
            Sync payments
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openAssistant("Find a client named ")}
          >
            <SparklesIcon className="size-4" />
            Ask assistant
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              MRR
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatEuro(mrr)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Churned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{churn}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-sm min-w-[200px] flex-1">
          <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <SearchInput
            label="Search subscribers" placeholder="Search subscribers…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger aria-label="Filter by plan" className="w-[140px]">
            <SelectValue placeholder="Plan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All plans</SelectItem>
            {LIVE_TIERS.map((t) => (
              <SelectItem key={t} value={t}>
                {planLabels[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger aria-label="Filter by status" className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        caption="Customers and subscribers"
        data={filtered}
        columns={columns}
        onRowClick={openProfile}
        renderBulkActions={(rows, clear) => (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                handleSetStatus(
                  rows.map((r) => r.id),
                  "active"
                )
                clear()
              }}
            >
              Mark active
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                handleSetStatus(
                  rows.map((r) => r.id),
                  "paused"
                )
                clear()
              }}
            >
              Pause
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                handleSetStatus(
                  rows.map((r) => r.id),
                  "cancelled"
                )
                clear()
              }}
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-destructive/30 text-destructive hover:bg-destructive/5"
              onClick={() => {
                handleDelete(rows.map((r) => r.id))
                clear()
              }}
            >
              <Trash2Icon className="mr-1 size-3.5" />
              Delete
            </Button>
          </>
        )}
      />

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {items.length} subscribers
      </p>

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        itemName={deleteTarget?.name ?? ""}
        description="The customer account and its data will be permanently removed."
        onConfirm={() => {
          if (deleteTarget) {
            handleDelete([deleteTarget.id])
            setDeleteTarget(null)
          }
        }}
      />
      <SubscriberProfileSheet
        subscriber={profileTarget}
        open={profileOpen}
        onOpenChange={setProfileOpen}
        onStatusChange={(sub, status) => handleSetStatus([sub.id], status)}
      />
    </div>
  )
}
