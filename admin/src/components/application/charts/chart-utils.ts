import type { ChipColor } from "@/components/base/badges/chip";

/** Formatting, colour and axis helpers shared by the chart cards. */

/* ---------- data shapes ---------- */

/** One dataset behind the period dropdown. */
export type ChartPeriod<T> = { id: string; label: string; data: T }

/* ---------- formatting ---------- */

export const formatCount = (value: number) =>
  Math.round(value).toLocaleString("en-US")

export const formatCompact = (value: number) =>
  Math.abs(value) >= 1_000_000
    ? `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`
    : Math.abs(value) >= 1000
      ? `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`
      : `${Math.round(value)}`

/** Change from `previous` to `current` as a chip label and colour. */
export function describeDelta(
  current: number,
  previous: number
): { label: string; color: ChipColor } {
  if (previous === 0) {
    return current === 0
      ? { label: "0%", color: "neutral" }
      : { label: "Nauja", color: "neutral" }
  }
  const rounded = Math.round(((current - previous) / previous) * 1000) / 10
  if (rounded === 0) return { label: "0%", color: "neutral" }
  return {
    label: `${rounded > 0 ? "+" : ""}${rounded}%`,
    color: rounded > 0 ? "lime" : "rose",
  }
}

/**
 * Second half of a series against the first, compared as averages so an odd
 * length loses no row. Null when there is nothing to compare.
 */
export function describeTrend(values: number[]) {
  if (values.length < 2) return null
  const mid = Math.ceil(values.length / 2)
  const mean = (xs: number[]) => xs.reduce((sum, v) => sum + v, 0) / xs.length
  return describeDelta(mean(values.slice(mid)), mean(values.slice(0, mid)))
}

/* ---------- colour ---------- */

/** Chart palette token `chart-1`…`chart-9`, optionally the `-active` (hover) shade. */
export const chartColor = (index: number, active = false) =>
  `var(--color-chart-${(index % 9) + 1}${active ? "-active" : ""})`

/** Shared recharts axis tick style. */
export const AXIS_TICK = {
  fontSize: 12,
  fill: "var(--color-text-tertiary)",
} as const
export const CHART_CURSOR = {
  stroke: "var(--color-chart-cursor)",
  strokeWidth: 1,
  strokeDasharray: "4 4",
} as const
