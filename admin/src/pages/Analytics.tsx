import { useEffect, useState } from "react"
import { TableSection } from "@/components/TableSection"
import {
  MousePointerClickIcon,
  EyeIcon,
  UsersIcon,
  TargetIcon,
} from "lucide-react"
import { StatCards } from "@/components/application/dashboard/stat-cards"
import { AreaChartCard } from "@/components/application/charts/area-chart-card"
import { ComboChartCard } from "@/components/application/charts/combo-chart-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ChartDataTable } from "@/components/ChartDataTable"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable } from "@/components/DataTable"
import { supabase } from "@/lib/supabase"
import type { ColumnDef } from "@tanstack/react-table"

interface GaChannelRow {
  channel: string
  sessions: number
  users: number
  newUsers: number
  conversions: number
  engagementRate: number
}

interface GaData {
  totals: { sessions: number; users: number; conversions: number }
  series: { date: string; sessions: number; users: number }[]
  // Missing from an older get-analytics; null when the channels report failed.
  channels?: GaChannelRow[] | null
}

interface GscRow {
  query?: string
  page?: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

interface GscData {
  totals: { clicks: number; impressions: number; ctr: number; position: number }
  series: { date: string; clicks: number; impressions: number }[]
  topQueries: GscRow[]
  topPages: GscRow[]
}

interface AnalyticsResponse {
  ga: GaData | null
  gaError: string | null
  gsc: GscData | null
  gscError: string | null
  error?: string
}

const queryColumns: ColumnDef<GscRow>[] = [
  { accessorKey: "query", header: "Užklausa" },
  { accessorKey: "clicks", header: "Paspaudimai" },
  { accessorKey: "impressions", header: "Rodymai" },
  {
    accessorKey: "ctr",
    header: "CTR",
    cell: ({ row }) => `${(row.original.ctr * 100).toFixed(1)}%`,
  },
  {
    accessorKey: "position",
    header: "Pozicija",
    cell: ({ row }) => row.original.position.toFixed(1),
  },
]

// GA4's default channel group names, shown in Lithuanian.
const CHANNEL_LABELS: Record<string, string> = {
  "Paid Social": "Mokamas socialinis",
  "Organic Social": "Socialiniai tinklai",
  "Organic Search": "Organinė paieška",
  "Paid Search": "Mokama paieška",
  Direct: "Tiesioginis",
  Referral: "Nuorodos",
  Email: "El. paštas",
  "Organic Shopping": "Organinis apsipirkimas",
  "Paid Shopping": "Mokamas Shopping",
  "Organic Video": "Video",
  "Paid Video": "Mokamas video",
  Display: "Reklaminiai skydeliai",
  Affiliates: "Partneriai",
  "Cross-network": "Kelių tinklų",
  Unassigned: "Nepriskirta",
}

const channelColumns: ColumnDef<GaChannelRow>[] = [
  {
    accessorKey: "channel",
    header: "Kanalas",
    cell: ({ row }) => CHANNEL_LABELS[row.original.channel] ?? row.original.channel,
  },
  { accessorKey: "sessions", header: "Sesijos" },
  { accessorKey: "users", header: "Vartotojai" },
  { accessorKey: "newUsers", header: "Nauji" },
  { accessorKey: "conversions", header: "Konversijos" },
  {
    accessorKey: "engagementRate",
    header: "Įsitraukimas",
    cell: ({ row }) => `${(row.original.engagementRate * 100).toFixed(0)}%`,
  },
]

const pageColumns: ColumnDef<GscRow>[] = [
  {
    accessorKey: "page",
    header: "Puslapis",
    cell: ({ row }) => (
      <span className="block max-w-md truncate">{row.original.page}</span>
    ),
  },
  { accessorKey: "clicks", header: "Paspaudimai" },
  { accessorKey: "impressions", header: "Rodymai" },
  {
    accessorKey: "ctr",
    header: "CTR",
    cell: ({ row }) => `${(row.original.ctr * 100).toFixed(1)}%`,
  },
]

function formatDate(dateStr: string) {
  // GA4/GSC return dates as YYYYMMDD or YYYY-MM-DD
  const normalized = dateStr.includes("-")
    ? dateStr
    : `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`
  return new Date(normalized).toLocaleDateString("lt-LT", {
    month: "short",
    day: "numeric",
  })
}

export function Analytics() {
  const [days, setDays] = useState("28")
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      const { data: result, error: invokeError } =
        await supabase.functions.invoke<AnalyticsResponse>("get-analytics", {
          body: { days: Number(days) },
        })
      if (cancelled) return
      if (invokeError) {
        // The generic "non-2xx" message hides the function's own error body.
        const body: unknown = await invokeError.context
          ?.json?.()
          .catch(() => null)
        const detail =
          body && typeof body === "object" && "error" in body
            ? String(body.error)
            : null
        if (cancelled) return
        setError(detail ?? invokeError.message)
      } else if (result?.error) {
        setError(result.error)
      } else {
        setData(result ?? null)
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [days])

  return (
    <div lang="lt" className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analitika</h1>
          <p className="text-sm text-muted-foreground">
            Srautas ir paieškos rezultatai iš Google Analytics ir Search Console
          </p>
        </div>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger aria-label="Date range" className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Paskutinės 7 d.</SelectItem>
            <SelectItem value="28">Paskutinės 28 d.</SelectItem>
            <SelectItem value="90">Paskutinės 90 d.</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Nepavyko įkelti duomenų</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!error && data?.gaError && (
        <Alert variant="destructive">
          <AlertTitle>Google Analytics</AlertTitle>
          <AlertDescription>{data.gaError}</AlertDescription>
        </Alert>
      )}

      {!error && data?.gscError && (
        <Alert variant="destructive">
          <AlertTitle>Search Console</AlertTitle>
          <AlertDescription>{data.gscError}</AlertDescription>
        </Alert>
      )}

      <StatCards
        stats={[
          { label: "Sesijos", value: loading ? "—" : (data?.ga?.totals.sessions ?? 0).toLocaleString(), icon: UsersIcon },
          { label: "Konversijos", value: loading ? "—" : (data?.ga?.totals.conversions ?? 0).toLocaleString(), icon: TargetIcon },
          { label: "Paspaudimai (GSC)", value: loading ? "—" : (data?.gsc?.totals.clicks ?? 0).toLocaleString(), icon: MousePointerClickIcon },
          { label: "Rodymai (GSC)", value: loading ? "—" : (data?.gsc?.totals.impressions ?? 0).toLocaleString(), icon: EyeIcon },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0">
          {loading ? (
            <Skeleton className="h-[460px] w-full rounded-2xl" />
          ) : data?.ga ? (
            <>
              <ChartDataTable
                caption="Srautas per laikotarpį"
                columns={[
                  { key: "date", label: "Data" },
                  { key: "sessions", label: "Sesijos" },
                  { key: "users", label: "Vartotojai" },
                ]}
                rows={data.ga.series}
              />
              <AreaChartCard
                title="Srautas"
                variant="overlap"
                tiles
                className="h-[460px]"
                periods={[
                  {
                    id: days,
                    label: `Paskutinės ${days} d.`,
                    data: {
                      series: [
                        { key: "sessions", label: "Sesijos" },
                        { key: "users", label: "Vartotojai" },
                      ],
                      points: data.ga.series.map((p) => ({
                        label: formatDate(p.date),
                        sessions: p.sessions,
                        users: p.users,
                      })),
                    },
                  },
                ]}
              />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Nėra duomenų</p>
          )}
        </div>

        <div className="flex min-w-0">
          {loading ? (
            <Skeleton className="h-[460px] w-full rounded-2xl" />
          ) : data?.gsc ? (
            <>
              <ChartDataTable
                caption="Paieškos rodikliai per laikotarpį"
                columns={[
                  { key: "date", label: "Data" },
                  { key: "clicks", label: "Paspaudimai" },
                  { key: "impressions", label: "Rodymai" },
                ]}
                rows={data.gsc.series}
              />
              <ComboChartCard
                title="Paieška"
                barLabel="Paspaudimai"
                lineLabel="Rodymai"
                tiles
                className="h-[460px]"
                periods={[
                  {
                    id: days,
                    label: `Paskutinės ${days} d.`,
                    data: data.gsc.series.map((p) => ({
                      label: formatDate(p.date),
                      bars: p.clicks,
                      line: p.impressions,
                    })),
                  },
                ]}
              />
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Nėra duomenų</p>
          )}
        </div>
      </div>

      <TableSection
        title="Kanalai"
        description="Iš kur ateina lankytojai (Google Analytics)"
        loading={loading}
      >
        {data?.ga && !data.ga.channels ? (
          <p className="text-sm text-muted-foreground">
            Kanalų duomenys nepasiekiami
          </p>
        ) : (
          <DataTable
            caption="Lankytojų kanalai"
            columns={channelColumns}
            data={data?.ga?.channels ?? []}
            emptyMessage="Nėra duomenų"
          />
        )}
      </TableSection>

      <div className="grid gap-4 lg:grid-cols-2">
        <TableSection
          title="Populiariausios užklausos"
          description="Top 10 paieškos frazių pagal paspaudimus"
          loading={loading}
        >
          <DataTable
                caption="Populiariausios paieškos užklausos"
                columns={queryColumns}
                data={data?.gsc?.topQueries ?? []}
              />
        </TableSection>

        <TableSection
          title="Populiariausi puslapiai"
          description="Top 10 puslapių pagal paspaudimus"
          loading={loading}
        >
          <DataTable
                caption="Populiariausi puslapiai"
                columns={pageColumns}
                data={data?.gsc?.topPages ?? []}
              />
        </TableSection>
      </div>
    </div>
  )
}
