"use client"

import { useState } from "react"
import {
  Bar,
  Cell,
  ComposedChart,
  Line,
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
  type ChartPeriod,
  chartColor,
  describeDelta,
  describeTrend,
  formatCompact,
  formatCount,
} from "@/components/application/charts/chart-utils"

import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { cx } from "@/utils/cx"

/**
 * Combo Chart Card: bars on the left axis (a volume, e.g. clicks) and a line
 * on an independent right axis (another measure, e.g. impressions). Hovering a
 * period dims the other bars and pulses a dot on the line.
 */

export type ComboPoint = { label: string; bars: number; line: number }

function PulseDot({
  cx: x,
  cy: y,
  isAnimated,
}: {
  cx?: number
  cy?: number
  isAnimated: boolean
}) {
  if (x === undefined || y === undefined) return null
  const color = chartColor(2, true)
  return (
    <g>
      <circle cx={x} cy={y} r={9} fill={color} opacity={0.2}>
        {isAnimated && (
          <animate
            attributeName="r"
            values="5;10;5"
            dur="1.6s"
            repeatCount="indefinite"
          />
        )}
      </circle>
      <circle
        cx={x}
        cy={y}
        r={4}
        fill={color}
        stroke="var(--color-background-secondary-default)"
        strokeWidth={2}
      />
    </g>
  )
}

export function ComboChartCard({
  periods,
  title,
  barLabel,
  lineLabel,
  formatBar = formatCount,
  formatLine = formatCount,
  tiles = false,
  className,
}: {
  periods: ChartPeriod<ComboPoint[]>[]
  title: string
  barLabel: string
  lineLabel: string
  formatBar?: (value: number) => string
  formatLine?: (value: number) => string
  /** Show total, average and peak tiles under the chart. */
  tiles?: boolean
  className?: string
}) {
  const [periodId, setPeriodId] = useState(periods[0]?.id ?? "")
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  const period = periods.find((p) => p.id === periodId) ?? periods[0]
  if (!period) return null
  const data = period.data
  const total = data.reduce((s, p) => s + p.bars, 0)
  const avgLine =
    data.reduce((s, p) => s + p.line, 0) / Math.max(data.length, 1)
  const peak = data.reduce(
    (best, p) => (p.bars > best.bars ? p : best),
    data[0]
  )
  const point = activeIndex !== null ? data[activeIndex] : null
  const prev = point && activeIndex! > 0 ? data[activeIndex! - 1] : null
  const delta = point
    ? prev
      ? describeDelta(point.bars, prev.bars)
      : null
    : describeTrend(data.map((p) => p.bars))

  return (
    <ChartCard
      className={cx(tiles ? "h-[440px]" : "h-[364px]", className)}
      aria-label={title}
    >
      <ChartHeader
        label={point ? point.label : title}
        value={formatBar(point ? point.bars : total)}
        valueKey={`${period.id}-${activeIndex ?? "all"}`}
        chip={delta}
        caption={
          point
            ? `${lineLabel}: ${formatLine(point.line)}`
            : `${lineLabel}: ${formatLine(Math.round(avgLine))} per dieną`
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
        items={[
          { key: "bars", label: barLabel, color: chartColor(3) },
          { key: "line", label: lineLabel, color: chartColor(2, true) },
        ]}
      />
      {/* The page offers the same numbers as a table for screen readers. */}
      <div aria-hidden="true" className="min-h-0 w-full flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
            onMouseMove={(state) => {
              const index = Number(state?.activeTooltipIndex)
              if (state?.isTooltipActive && Number.isFinite(index))
                setActiveIndex(index)
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <YAxis
              yAxisId="bars"
              width={44}
              tickCount={4}
              tickFormatter={formatCompact}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
            />
            <YAxis
              yAxisId="line"
              orientation="right"
              width={40}
              tickCount={4}
              tickFormatter={(v: number) => formatCompact(v)}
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
            <Tooltip content={() => null} cursor={false} />
            <Bar
              yAxisId="bars"
              dataKey="bars"
              radius={[6, 6, 6, 6]}
              maxBarSize={28}
              isAnimationActive={!reducedMotion}
              animationDuration={450}
            >
              {data.map((p, i) => (
                <Cell
                  key={`${p.label}-${i}`}
                  fill={activeIndex === i ? chartColor(3, true) : chartColor(3)}
                  fillOpacity={
                    activeIndex === null || activeIndex === i ? 1 : 0.35
                  }
                  className="transition-[fill-opacity] duration-150"
                />
              ))}
            </Bar>
            <Line
              yAxisId="line"
              type="monotone"
              dataKey="line"
              stroke={chartColor(2, true)}
              strokeWidth={2.5}
              // A single point has no line to draw.
              dot={data.length === 1}
              activeDot={<PulseDot isAnimated={!reducedMotion} />}
              isAnimationActive={!reducedMotion}
              animationDuration={450}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      {tiles ? (
        <StatTiles
          tiles={[
            {
              key: "total",
              label: `Iš viso: ${barLabel.toLowerCase()}`,
              value: formatBar(total),
              color: chartColor(3),
            },
            {
              key: "line",
              label: `Vid.: ${lineLabel.toLowerCase()}`,
              value: formatLine(Math.round(avgLine)),
              color: chartColor(2, true),
            },
            {
              key: "peak",
              label: "Geriausia diena",
              value: peak ? `${peak.label} · ${formatCompact(peak.bars)}` : "–",
            },
          ]}
        />
      ) : null}
    </ChartCard>
  )
}
