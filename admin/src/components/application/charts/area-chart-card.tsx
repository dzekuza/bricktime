"use client"

import { useId, useState } from "react"
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartCard,
  ChartHeader,
  ChartLegend,
  PeriodSelect,
  StatTiles,
} from "@/components/application/charts/chart-card-kit"
import {
  AXIS_TICK,
  CHART_CURSOR,
  type ChartPeriod,
  chartColor,
  describeDelta,
  formatCompact,
  formatCount,
} from "@/components/application/charts/chart-utils"

import { cx } from "@/utils/cx"

/**
 * Area Chart Card: several series over time as gradient areas. `variant`
 * stacks them (totals read off the top edge), overlaps them (each from zero),
 * or normalises them to 100% (shares). Hover a point to swap the headline for
 * that point's value; hover a legend entry to isolate one series. `tiles`
 * adds a stat tile per series under the chart.
 *
 * Overlapping series are views of the same thing (sessions and users), so
 * their values must not be added: the headline follows the first series.
 */

export type AreaSeries = { key: string; label: string }
export type AreaPoint = { label: string } & Record<string, number | string>
export type AreaDataset = { series: AreaSeries[]; points: AreaPoint[] }

export function AreaChartCard({
  periods,
  title,
  variant = "stacked",
  tiles = false,
  className,
}: {
  /** Datasets for the period dropdown; the first is selected initially. */
  periods: ChartPeriod<AreaDataset>[]
  /** Headline label when no point is hovered. */
  title: string
  /** Stack the series, overlap them from zero, or show each as a share of 100%. */
  variant?: "stacked" | "overlap" | "percent"
  /** Show a stat tile per series under the chart. */
  tiles?: boolean
  className?: string
}) {
  const [periodId, setPeriodId] = useState(periods[0]?.id ?? "")
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [isolated, setIsolated] = useState<string | null>(null)
  const gradientPrefix = useId()

  const period = periods.find((p) => p.id === periodId) ?? periods[0]
  const { series, points } = period.data
  const valueOf = (point: AreaPoint, key: string) => Number(point[key] ?? 0)
  const totalOf = (point: AreaPoint) =>
    variant === "overlap"
      ? valueOf(point, series[0]?.key ?? "")
      : series.reduce((sum, s) => sum + valueOf(point, s.key), 0)

  const half = Math.floor(points.length / 2)
  const grand = points.reduce((sum, p) => sum + totalOf(p), 0)
  const firstHalf = points
    .slice(0, half)
    .reduce((sum, p) => sum + totalOf(p), 0)
  const secondHalf = points
    .slice(points.length - half)
    .reduce((sum, p) => sum + totalOf(p), 0)

  const point = activeIndex !== null ? points[activeIndex] : null
  const headline = point ? totalOf(point) : grand
  const delta =
    point && activeIndex! > 0
      ? describeDelta(totalOf(point), totalOf(points[activeIndex! - 1]))
      : describeDelta(secondHalf, firstHalf)

  const stackId = variant === "overlap" ? undefined : "a"

  return (
    <ChartCard
      className={cx(tiles ? "h-[460px]" : "h-[384px]", className)}
      aria-label={title}
    >
      <ChartHeader
        label={point ? point.label : title}
        value={formatCount(headline)}
        valueKey={`${period.id}-${activeIndex ?? "all"}`}
        chip={delta}
        caption={
          point
            ? activeIndex! > 0
              ? `vs ${points[activeIndex! - 1].label}`
              : "Pirmas taškas"
            : period.label
        }
        action={
          <PeriodSelect
            periods={periods}
            value={period.id}
            onChange={(id) => {
              setPeriodId(id)
              setActiveIndex(null)
            }}
          />
        }
      />
      <ChartLegend
        items={series.map((s, i) => ({
          key: s.key,
          label: s.label,
          color: chartColor(i),
        }))}
        activeKey={isolated}
        onHover={setIsolated}
      />
      <div className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={points}
            stackOffset={variant === "percent" ? "expand" : "none"}
            margin={{ top: 4, right: 6, bottom: 0, left: 0 }}
            onMouseMove={(state) => {
              const index = Number(state?.activeTooltipIndex)
              if (state?.isTooltipActive && Number.isFinite(index))
                setActiveIndex(index)
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <defs>
              {series.map((s, i) => (
                <linearGradient
                  key={s.key}
                  id={`${gradientPrefix}-${s.key}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={chartColor(i)}
                    stopOpacity={variant === "overlap" ? 0.35 : 0.55}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartColor(i)}
                    stopOpacity={variant === "overlap" ? 0 : 0.15}
                  />
                </linearGradient>
              ))}
            </defs>
            <YAxis
              width={44}
              tickCount={4}
              tickFormatter={(v: number) =>
                variant === "percent"
                  ? `${Math.round(v * 100)}%`
                  : formatCompact(v)
              }
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
            />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={12}
              interval="preserveStartEnd"
              tick={AXIS_TICK}
            />
            <Tooltip content={() => null} cursor={CHART_CURSOR} />
            {series.map((s, i) => {
              const dimmed = isolated !== null && isolated !== s.key
              return (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stackId={stackId}
                  stroke={chartColor(i, true)}
                  strokeWidth={2}
                  strokeOpacity={dimmed ? 0.2 : 1}
                  fill={`url(#${gradientPrefix}-${s.key})`}
                  fillOpacity={dimmed ? 0.15 : 1}
                  activeDot={{
                    r: 4,
                    fill: chartColor(i, true),
                    stroke: "var(--color-background-secondary-default)",
                    strokeWidth: 2,
                  }}
                  isAnimationActive
                  animationDuration={450}
                />
              )
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      {tiles ? (
        <StatTiles
          activeKey={isolated}
          tiles={series.map((s, i) => {
            const total = points.reduce((sum, p) => sum + valueOf(p, s.key), 0)
            return {
              key: s.key,
              label: s.label,
              color: chartColor(i),
              value: point
                ? formatCount(valueOf(point, s.key))
                : formatCompact(total),
              delta: point
                ? undefined
                : {
                    label: `${Math.round((total / Math.max(grand, 1)) * 100)}%`,
                    color: "neutral",
                  },
            }
          })}
        />
      ) : null}
    </ChartCard>
  )
}
