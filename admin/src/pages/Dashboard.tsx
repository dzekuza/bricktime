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
import { usePlanBreakdown, useRecentTables } from '@/hooks/use-dashboard-tables'
import { DateRangeFilter } from '@/components/DateRangeFilter'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { getVilniusToday, resolvePeriod, type Period } from '@/lib/date-range'
import { describePeriod } from '@/lib/date-range-copy'

const recentActivity = [
  { text: 'Mailbox row added to catalogue', time: '2 hours ago', type: 'product' },
  { text: '48 new subscribers this week', time: '1 day ago', type: 'subscribers' },
  { text: 'Donut diner marked as sold out', time: '3 days ago', type: 'status' },
  { text: 'Pro plan price updated to €34/mo', time: '5 days ago', type: 'plan' },
  { text: 'Lander №7 received 14 new ratings', time: '1 week ago', type: 'rating' },
]

export function Dashboard() {
  const [stats, setStats] = useState<Stat[]>([
    { label: 'Total Products (now)', value: '—', icon: PackageIcon },
    { label: 'Active Subscribers (now)', value: '—', icon: UsersIcon },
    { label: 'Monthly Revenue (now)', value: '—', icon: CreditCardIcon },
    { label: 'Avg. Rating (all sets, now)', value: '—', icon: TrendingUpIcon },
  ])

  const [period, setPeriod] = useState<Period>({ preset: 'all' })
  const recent = useRecentTables(resolvePeriod(period, getVilniusToday()))
  const breakdown = usePlanBreakdown()
  const periodLabel = describePeriod(period, 'en')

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
        { label: 'Total Products (now)', value: String(productCount ?? 0), icon: PackageIcon },
        { label: 'Active Subscribers (now)', value: (activeSubs?.length ?? 0).toLocaleString(), icon: UsersIcon },
        { label: 'Monthly Revenue (now)', value: mrr === null ? '—' : formatEuro(mrr), icon: CreditCardIcon },
        { label: 'Avg. Rating (all sets, now)', value: avgRating, icon: TrendingUpIcon },
      ])
    }
    load()
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            The date range applies to orders and new customers. Anything marked “now” is a current
            total with no history to filter.
          </p>
        </div>
        <DateRangeFilter value={period} onChange={setPeriod} />
      </div>

      <StatCards stats={stats} />

      {recent.error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load orders and customers</AlertTitle>
          <AlertDescription>{recent.error}</AlertDescription>
        </Alert>
      ) : (
        <RecentOrdersTable
          orders={recent.orders.rows}
          description={describeRows('orders placed', recent.orders, periodLabel)}
          loading={recent.loading}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {!recent.error && (
          <RecentCustomersTable
            customers={recent.customers.rows}
            description={describeRows('sign-ups', recent.customers, periodLabel)}
            loading={recent.loading}
          />
        )}
        <PlanBreakdownTable plans={breakdown.plans} loading={breakdown.loading} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Sample entries, not live data, so the date range does not apply</CardDescription>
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

function describeRows(noun: string, { rows, total }: { rows: unknown[]; total: number }, period: string) {
  return `${period}: newest ${rows.length} of ${total} ${noun}`
}
