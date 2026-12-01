import { useState, useEffect } from 'react'
import { PackageIcon, UsersIcon, CreditCardIcon, TrendingUpIcon } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { StatCards, type Stat } from '@/components/application/dashboard/stat-cards'
import { supabase } from '@/lib/supabase'
import { fetchLastPayments, fetchPlanPricing, formatEuro, getMonthlyRevenue } from '@/lib/plan-prices'
import { PlanBreakdownTable } from '@/components/dashboard/PlanBreakdownTable'
import { RecentCustomersTable } from '@/components/dashboard/RecentCustomersTable'
import { RecentOrdersTable } from '@/components/dashboard/RecentOrdersTable'
import { useDashboardTables } from '@/hooks/use-dashboard-tables'

const recentActivity = [
  { text: 'Mailbox row added to catalogue', time: '2 hours ago', type: 'product' },
  { text: '48 new subscribers this week', time: '1 day ago', type: 'subscribers' },
  { text: 'Donut diner marked as sold out', time: '3 days ago', type: 'status' },
  { text: 'Pro plan price updated to €34/mo', time: '5 days ago', type: 'plan' },
  { text: 'Lander №7 received 14 new ratings', time: '1 week ago', type: 'rating' },
]

export function Dashboard() {
  const [stats, setStats] = useState<Stat[]>([
    { label: 'Total Products', value: '—', icon: PackageIcon },
    { label: 'Active Subscribers', value: '—', icon: UsersIcon },
    { label: 'Monthly Revenue', value: '—', icon: CreditCardIcon },
    { label: 'Avg. Rating (all sets)', value: '—', icon: TrendingUpIcon },
  ])

  const tables = useDashboardTables()

  useEffect(() => {
    async function load() {
      const [
        { count: productCount },
        { data: activeSubs },
        { data: ratedProducts },
        planPricing,
        payments,
      ] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        // A signup without a Stripe subscription has a default plan row but
        // pays nothing, so only subscribed rows are members.
        supabase
          .from('subscribers')
          .select('id, plan, current_period_start, current_period_end')
          .eq('status', 'active')
          .not('stripe_subscription_id', 'is', null),
        supabase.from('products').select('rating').not('rating', 'is', null),
        fetchPlanPricing(),
        fetchLastPayments(),
      ])

      const mrr = planPricing
        ? (activeSubs ?? []).reduce(
            // What they actually pay; plan price until a paid invoice is recorded.
            (sum, s) => sum + (payments[s.id]?.monthly ?? getMonthlyRevenue(s, planPricing)),
            0
          )
        : null
      const ratings = (ratedProducts ?? [])
        .map((p) => parseFloat(p.rating ?? '0'))
        .filter((r) => r > 0)
      const avgRating = ratings.length
        ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2)
        : '—'

      setStats([
        { label: 'Total Products', value: String(productCount ?? 0), icon: PackageIcon },
        { label: 'Active Subscribers', value: (activeSubs?.length ?? 0).toLocaleString(), icon: UsersIcon },
        { label: 'Monthly Revenue', value: mrr === null ? '—' : formatEuro(mrr), icon: CreditCardIcon },
        { label: 'Avg. Rating (all sets)', value: avgRating, icon: TrendingUpIcon },
      ])
    }
    load()
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Welcome back. Here's what's happening.</p>
      </div>

      <StatCards stats={stats} />

      <RecentOrdersTable orders={tables.orders} loading={tables.loading} />

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentCustomersTable customers={tables.customers} loading={tables.loading} />
        <PlanBreakdownTable plans={tables.plans} loading={tables.loading} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest updates across your catalogue and subscribers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            {recentActivity.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-4">
                <span className="text-sm">{item.text}</span>
                <Badge variant="outline" className="shrink-0 text-xs font-normal text-muted-foreground">
                  {item.time}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
