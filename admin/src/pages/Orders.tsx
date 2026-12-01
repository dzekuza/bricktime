import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAssistantPanel } from '@/context/AssistantContext'
import { MoreHorizontalIcon, PlusIcon, RefreshCwIcon, SearchIcon, SparklesIcon } from 'lucide-react'
import type { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { IconButton } from "@/components/ui/icon-button"
import { useQuerySearch } from "@/hooks/use-query-search"
import { SearchInput } from "@/components/ui/search-input"
import { Badge } from '@/components/ui/badge'
import { StatCards } from '@/components/application/dashboard/stat-cards'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { orderStatusColors, type Order, type OrderStatus } from '@/data/orders'
import { tierLabels, type Tier } from '@/data/products'
import { planLabels, type Plan } from '@/data/subscribers'
import { supabase } from '@/lib/supabase'
import type { ParcelSize } from '@/lib/lpexpress'
import { DataTable, SortableHeader, selectionColumn } from '@/components/DataTable'
import { OrderDetailSheet } from '@/components/OrderDetailSheet'
import { OrderLabelCell } from '@/components/OrderLabelCell'
import { ShipTogetherDialog } from '@/components/ShipTogetherDialog'
import { CreateOrderDialog } from '@/components/CreateOrderDialog'
import { MerchOrdersPanel } from '@/components/MerchOrdersPanel'
import { MissingPartsPanel } from '@/components/orders/MissingPartsPanel'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// Orders created together from one cart. Keyed by cart AND customer: the id is
// only a grouping label, so it never links two different customers.
function getCartKey(order: Order): string | null {
  return order.cartId ? `${order.cartId}|${order.subscriberEmail}` : null
}

export function Orders() {
  const { openWith: openAssistant } = useAssistantPanel()
  const [items, setItems] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useQuerySearch()
  const [statusFilter, setStatusFilter] = useState('all')
  const [themeFilter, setThemeFilter] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [detailTarget, setDetailTarget] = useState<Order | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [shipTogether, setShipTogether] = useState<Order[]>([])
  const [shipTogetherOpen, setShipTogetherOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab')
  const activeTab = tabParam === 'merch' || tabParam === 'missing-parts' ? tabParam : 'rentals'
  const [missingByOrder, setMissingByOrder] = useState<Record<string, number>>({})
  const missingRequestId = useRef(0)
  const pendingMissingTotal = Object.values(missingByOrder).reduce((sum, n) => sum + n, 0)
  // The table columns are memoised, so their status handler reads the latest orders through a ref.
  const itemsRef = useRef(items)
  useEffect(() => { itemsRef.current = items }, [items])

  const load = useCallback(async () => {
    const [
      { data: orderRows },
      { data: subRows },
      { data: productRows },
    ] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('subscribers').select('id, name, email, plan'),
      supabase.from('products').select('id, title, category, shipping_size'),
    ])

    const subMap = Object.fromEntries((subRows ?? []).map((s) => [s.id, s]))
    const productMap = Object.fromEntries((productRows ?? []).map((p) => [p.id, p]))

    if (orderRows) {
      setItems(orderRows.map((o) => ({
        id: o.id,
        subscriberName: subMap[o.subscriber_id]?.name ?? o.subscriber_id,
        subscriberEmail: subMap[o.subscriber_id]?.email ?? '',
        subscriberId: o.subscriber_id,
        planName: subMap[o.subscriber_id]?.plan,
        productTitle:
          o.product_id === null
            ? 'Mystery Box (no set yet)'
            : (productMap[o.product_id]?.title ?? `Product #${o.product_id}`),
        productId: o.product_id,
        productTheme: o.product_id === null ? undefined : productMap[o.product_id]?.category,
        productShippingSize:
          o.product_id === null
            ? undefined
            : (productMap[o.product_id]?.shipping_size as ParcelSize | undefined),
        cartId: o.cart_id,
        status: o.status as OrderStatus,
        startDate: o.start_date,
        dueDate: o.due_date,
        amount: o.amount,
        returnNote: o.return_note ?? undefined,
        homeDelivery: o.home_delivery ?? false,
        terminalName: o.lp_terminal_name,
        deliveryAddress: o.delivery_street
          ? [
              [o.delivery_street, o.delivery_house_no].filter(Boolean).join(' ') +
                (o.delivery_flat ? `-${o.delivery_flat}` : ''),
              [o.delivery_postal_code, o.delivery_city].filter(Boolean).join(' '),
            ].join(', ')
          : null,
        deliveryPhone: o.delivery_phone,
        deliveryName: o.delivery_name,
        deliveryStreet: o.delivery_street,
        deliveryHouseNo: o.delivery_house_no,
        deliveryFlat: o.delivery_flat,
        deliveryPostalCode: o.delivery_postal_code,
        deliveryCity: o.delivery_city,
        barcode: o.lp_barcode,
        parcelId: o.lp_parcel_id,
        trackingState: o.lp_tracking_state,
        returnBarcode: o.lp_return_barcode,
        returnTrackingState: o.lp_return_tracking_state,
        createdAt: o.created_at,
        labelCreatedAt: o.lp_label_created_at,
        returnRequestedAt: o.return_requested_at,
        returnLabelCreatedAt: o.lp_return_label_created_at,
        returnedAt: o.returned_at,
        isMystery: o.is_mystery,
      })))
    }
    setLoading(false)
  }, [])

  // Poll LP EXPRESS tracking; delivered parcels auto-activate server-side, so
  // reload when anything flipped. Also runs automatically via pg_cron.
  const syncTracking = useCallback(async () => {
    setSyncing(true)
    const { data, error } = await supabase.functions.invoke('lpexpress-sync')
    setSyncing(false)
    if (error) { console.error('Tracking sync failed:', error.message); return }
    if (data?.activated > 0) await load()
  }, [load])

  // Re-read when the tab changes: resolving a request in the Missing parts tab
  // must clear its badge in the rentals table.
  const loadMissing = useCallback(async () => {
    const requestId = ++missingRequestId.current
    const { data, error } = await supabase
      .from('missing_part_requests')
      .select('order_id')
      .eq('status', 'pending')
    // A failed read keeps the previous counts, and an older response never overwrites a newer one.
    if (error || requestId !== missingRequestId.current) return
    const counts: Record<string, number> = {}
    for (const r of data ?? []) counts[r.order_id] = (counts[r.order_id] ?? 0) + 1
    setMissingByOrder(counts)
  }, [])

  function handleTabChange(tab: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (tab === 'rentals') next.delete('tab')
        else next.set('tab', tab)
        return next
      },
      { replace: true }
    )
    void loadMissing()
  }

  useEffect(() => { void load() }, [load])
  useEffect(() => { void loadMissing() }, [loadMissing])
  useEffect(() => { void syncTracking() }, [syncTracking])

  const filtered = useMemo(() => items.filter((o) => {
    const q = search.toLowerCase()
    return (
      (o.subscriberName.toLowerCase().includes(q) ||
        o.productTitle.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q)) &&
      (statusFilter === 'all' || o.status === statusFilter) &&
      (themeFilter === 'all' || o.productTheme === themeFilter) &&
      (planFilter === 'all' || o.planName === planFilter)
    )
  }), [items, search, statusFilter, themeFilter, planFilter])

  const themeOptions = useMemo(
    () => [...new Set(items.map((o) => o.productTheme).filter((t): t is string => !!t))].sort(),
    [items],
  )
  const planOptions = useMemo(
    () => [...new Set(items.map((o) => o.planName).filter((p): p is string => !!p))].sort(),
    [items],
  )

  const cartGroups = useMemo(() => {
    const groups = new Map<string, Order[]>()
    for (const o of items) {
      const key = getCartKey(o)
      if (key) groups.set(key, [...(groups.get(key) ?? []), o])
    }
    return groups
  }, [items])

  function getCartOrders(order: Order): Order[] {
    const key = getCartKey(order)
    return key ? (cartGroups.get(key) ?? []) : []
  }

  function openShipCart(cartOrders: Order[]) {
    setShipTogether(cartOrders)
    setShipTogetherOpen(true)
  }

  const awaitingSet = items.filter((o) => o.status === 'requested').length
  const active = items.filter((o) => o.status === 'active').length
  const overdue = items.filter((o) => o.status === 'overdue').length
  const pendingReturns = items.filter((o) => o.status === 'return_requested').length
  // Rentals carry no charge of their own (the subscription pays), so the old
  // per-order "amount" was the plan's list price and summed to a fake revenue.
  // Still waiting for a label; a labelled order stays processing while in transit.
  const courierToShip = items.filter((o) => o.homeDelivery && o.status === 'processing' && !o.barcode).length

  function openDetail(order: Order) {
    setDetailTarget(order)
    setDetailOpen(true)
  }

  async function handleSetStatus(requestedIds: string[], status: OrderStatus, note?: string) {
    // A Mystery Box request has no set yet; it only moves on once a set is assigned.
    const ids = requestedIds.filter((id) => itemsRef.current.find((o) => o.id === id)?.status !== 'requested')
    if (ids.length === 0) return
    const { error } = await supabase
      .from('orders')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .update({ status, updated_at: new Date().toISOString(), ...(note !== undefined ? { return_note: note } : {}) } as any)
      .in('id', ids)
    if (error) { console.error('Status update failed:', error.message); return }
    setItems((prev) => prev.map((o) => ids.includes(o.id) ? { ...o, status, ...(note !== undefined ? { returnNote: note } : {}) } : o))
    setDetailTarget((prev) => prev && ids.includes(prev.id) ? { ...prev, status, ...(note !== undefined ? { returnNote: note } : {}) } : prev)
  }

  function handleShippingUpdate(orderId: string, patch: Partial<Order>) {
    setItems((prev) => prev.map((o) => o.id === orderId ? { ...o, ...patch } : o))
    setDetailTarget((prev) => prev && prev.id === orderId ? { ...prev, ...patch } : prev)
  }

  function handleShippedTogether(orderIds: string[], patch: Partial<Order>) {
    setItems((prev) => prev.map((o) => orderIds.includes(o.id) ? { ...o, ...patch } : o))
    setDetailTarget((prev) => prev && orderIds.includes(prev.id) ? { ...prev, ...patch } : prev)
  }

  const columns = useMemo<ColumnDef<Order, unknown>[]>(() => [
    selectionColumn<Order>(),
    {
      id: 'subscriber',
      accessorKey: 'subscriberName',
      header: ({ column }) => <SortableHeader column={column}>Subscriber</SortableHeader>,
      cell: ({ row }) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">{row.original.subscriberName}</span>
          <span className="text-xs text-muted-foreground">{row.original.subscriberEmail}</span>
          {row.original.planName && (
            <span className="text-xs text-muted-foreground">{tierLabels[row.original.planName as Tier] ?? row.original.planName}</span>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'productTitle',
      header: ({ column }) => <SortableHeader column={column}>Product</SortableHeader>,
      cell: ({ row }) => {
        const key = getCartKey(row.original)
        const others = (key ? (cartGroups.get(key) ?? []) : []).filter((o) => o.id !== row.original.id)
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-sm">{row.original.productTitle}</span>
            {others.length > 0 && (
              <span className="text-xs text-muted-foreground">
                Ordered together with {others.map((o) => o.productTitle).join(', ')}
              </span>
            )}
          </div>
        )
      },
    },
    {
      id: 'cart',
      header: 'Cart',
      cell: ({ row }) => {
        const key = getCartKey(row.original)
        const size = key ? (cartGroups.get(key)?.length ?? 0) : 0
        return size > 1 ? (
          <Badge variant="outline" title="Placed together in one cart">
            Cart · {size} sets
          </Badge>
        ) : null
      },
      size: 110,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ getValue }) => {
        const v = getValue<OrderStatus>()
        return <Badge className={cn('capitalize', orderStatusColors[v])}>{v}</Badge>
      },
      size: 110,
    },
    {
      id: 'shipping',
      header: 'Shipping',
      cell: ({ row }) => <OrderLabelCell order={row.original} />,
      size: 170,
    },
    {
      accessorKey: 'startDate',
      header: ({ column }) => <SortableHeader column={column}>Start</SortableHeader>,
      cell: ({ getValue }) => <span className="text-sm text-muted-foreground">{getValue<string>()}</span>,
      size: 110,
    },
    {
      accessorKey: 'dueDate',
      header: ({ column }) => <SortableHeader column={column}>Due</SortableHeader>,
      cell: ({ row }) => {
        const due = row.original.dueDate
        const daysLeft = Math.ceil((new Date(due).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        const isOverdue = row.original.status === 'overdue' || (row.original.status !== 'returned' && daysLeft < 0)
        return (
          <span className={cn('text-sm', isOverdue && 'text-destructive font-medium')}>
            {due}
          </span>
        )
      },
      size: 110,
    },
    {
      id: 'missingParts',
      header: 'Missing parts',
      cell: ({ row }) => {
        const count = missingByOrder[row.original.id] ?? 0
        return count > 0 ? (
          <Badge variant="secondary">{count} pending</Badge>
        ) : null
      },
      size: 120,
    },
    {
      id: 'actions',
      size: 50,
      cell: ({ row }) => {
        const order = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton className="size-8" onClick={(e) => e.stopPropagation()} label={`Actions for order ${order.id}`}>
                <MoreHorizontalIcon className="size-4" />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuItem onSelect={() => openDetail(order)}>View details</DropdownMenuItem>
              </DropdownMenuGroup>
              {order.status === 'return_requested' && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem onSelect={() => handleSetStatus([order.id], 'returned')}>
                      Accept return
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => openDetail(order)}>
                      Decline return…
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </>
              )}
              {order.status !== 'requested' && <DropdownMenuSeparator />}
              <DropdownMenuGroup>
                {order.status !== 'requested' && order.status !== 'active' && (
                  <DropdownMenuItem onSelect={() => handleSetStatus([order.id], 'active')}>Mark as active</DropdownMenuItem>
                )}
                {order.status !== 'requested' && order.status !== 'returned' && (
                  <DropdownMenuItem onSelect={() => handleSetStatus([order.id], 'returned')}>Mark as returned</DropdownMenuItem>
                )}
                {order.status !== 'requested' && order.status !== 'overdue' && (
                  <DropdownMenuItem onSelect={() => handleSetStatus([order.id], 'overdue')}>Mark as overdue</DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ], [cartGroups, missingByOrder])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
          <p className="text-muted-foreground text-sm">{loading ? 'Loading…' : `${items.length} total rentals`}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => openAssistant('Which rentals need attention?')}
          >
            <SparklesIcon className="size-4" />
            Ask assistant
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <PlusIcon className="size-4" />
            Create order
          </Button>
          <Button variant="outline" size="sm" onClick={() => void syncTracking()} disabled={syncing}>
            <RefreshCwIcon className={cn('size-4', syncing && 'animate-spin')} />
            Sync tracking
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="flex flex-col gap-6">
        <TabsList>
          <TabsTrigger value="rentals">Rentals</TabsTrigger>
          <TabsTrigger value="merch">Merch</TabsTrigger>
          <TabsTrigger value="missing-parts">
            Missing parts
            {pendingMissingTotal > 0 && (
              <Badge variant="secondary" className="ms-1.5">{pendingMissingTotal}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="rentals" className="flex flex-col gap-6">
      {/* Stats */}
      <StatCards
        columns={5}
        stats={[
          { label: 'Awaiting set', value: String(awaitingSet), valueColor: awaitingSet > 0 ? 'purple' : undefined },
          { label: 'Active rentals', value: String(active) },
          { label: 'Overdue', value: String(overdue), valueColor: overdue > 0 ? 'rose' : undefined },
          { label: 'Pending returns', value: String(pendingReturns), valueColor: pendingReturns > 0 ? 'orange' : undefined },
          { label: 'Courier to ship', value: String(courierToShip) },
        ]}
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <SearchInput
            label="Search orders" placeholder="Search orders…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]" aria-label="Filter by status"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="requested">Awaiting set</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="returned">Returned</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
            <SelectItem value="return_requested">Return requested</SelectItem>
            <SelectItem value="return_declined">Return declined</SelectItem>
          </SelectContent>
        </Select>
        <Select value={themeFilter} onValueChange={setThemeFilter}>
          <SelectTrigger className="w-[160px]" aria-label="Filter by theme"><SelectValue placeholder="Theme" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All themes</SelectItem>
            {themeOptions.map((t) => (
              <SelectItem key={t} value={t}>{t}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-[170px]" aria-label="Filter by subscription"><SelectValue placeholder="Subscription" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All subscriptions</SelectItem>
            {planOptions.map((p) => (
              <SelectItem key={p} value={p}>{planLabels[p as Plan] ?? p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        caption="Orders"
        data={filtered}
        columns={columns}
        onRowClick={openDetail}
        renderBulkActions={(rows, clear) => (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setShipTogether(rows); setShipTogetherOpen(true); clear() }}
            >
              Ship together
            </Button>
            <Button variant="outline" size="sm" onClick={() => { handleSetStatus(rows.map(r => r.id), 'active'); clear() }}>
              Mark active
            </Button>
            <Button variant="outline" size="sm" onClick={() => { handleSetStatus(rows.map(r => r.id), 'returned'); clear() }}>
              Mark returned
            </Button>
            <Button variant="outline" size="sm" onClick={() => { handleSetStatus(rows.map(r => r.id), 'overdue'); clear() }}>
              Mark overdue
            </Button>
          </>
        )}
      />

      <p className="text-xs text-muted-foreground">
        Showing {filtered.length} of {items.length} orders
      </p>

      <CreateOrderDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={() => void load()}
      />

      <ShipTogetherDialog
        orders={shipTogether}
        open={shipTogetherOpen}
        onOpenChange={setShipTogetherOpen}
        onShipped={handleShippedTogether}
      />

      <OrderDetailSheet
        order={detailTarget}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onStatusChange={(order, status, note) => handleSetStatus([order.id], status, note)}
        onShippingUpdate={handleShippingUpdate}
        cartOrders={detailTarget ? getCartOrders(detailTarget) : []}
        onShipCart={(cartOrders) => { setDetailOpen(false); openShipCart(cartOrders) }}
      />
        </TabsContent>

        <TabsContent value="merch">
          <MerchOrdersPanel />
        </TabsContent>

        <TabsContent value="missing-parts">
          <MissingPartsPanel onResolved={() => void loadMissing()} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
