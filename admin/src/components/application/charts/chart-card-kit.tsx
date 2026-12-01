"use client"

import type { ReactNode } from "react"

import { Chip, type ChipColor } from "@/components/base/badges/chip"
import type { ChartPeriod } from "@/components/application/charts/chart-utils"
import { Select, SelectItem } from "@/components/base/select/select"
import { cx } from "@/utils/cx"

/**
 * Chart kit: the frame, header, period dropdown, legend and stat tiles shared
 * by every chart card in `components/application/charts/`. Built only on free
 * BoardUI pieces (Chip, Select, cx, tokens), so the cards need no Pro license.
 * The look follows the free Revenue / Orders / Funnel cards.
 */

/* ---------- frame ---------- */

export function ChartCard({
  className,
  children,
  "aria-label": ariaLabel,
}: {
  className?: string
  children: ReactNode
  "aria-label"?: string
}) {
  return (
    <section
      aria-label={ariaLabel}
      className={cx(
        "flex min-w-0 flex-1 flex-col gap-5 rounded-2xl bg-background-secondary-default px-4 pt-4 pb-4",
        className
      )}
    >
      {children}
    </section>
  )
}

/**
 * Header: a label over the headline and its chip, a caption under it, and an
 * optional control (period dropdown, switcher) on the right. `valueKey`
 * re-runs the number fade whenever the headline swaps (hover, period).
 */
export function ChartHeader({
  label,
  value,
  valueKey,
  chip,
  caption,
  action,
}: {
  label: ReactNode
  value: ReactNode
  valueKey?: string | number
  chip?: { label: ReactNode; color?: ChipColor } | null
  caption?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="w-full truncate text-body-medium text-text-secondary">
          {label}
        </p>
        <div className="flex w-full items-center gap-2">
          <p
            key={valueKey}
            className="animate-number-fade text-title-1-medium whitespace-nowrap text-text-primary tabular-nums"
          >
            {value}
          </p>
          {chip ? (
            <Chip variant="bold" color={chip.color ?? "neutral"}>
              {chip.label}
            </Chip>
          ) : null}
        </div>
        {caption ? (
          <p className="text-body-2-medium text-text-tertiary tabular-nums">
            {caption}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className="flex shrink-0 items-center gap-2">{action}</div>
      ) : null}
    </div>
  )
}

/** Hidden with a single period: the Analytics page already owns the range picker. */
export function PeriodSelect<T>({
  periods,
  value,
  onChange,
}: {
  periods: ChartPeriod<T>[]
  value: string
  onChange: (id: string) => void
}) {
  if (periods.length < 2) return null
  return (
    <Select
      aria-label="Laikotarpis"
      size="sm"
      selectedKey={value}
      onSelectionChange={(key) => onChange(String(key))}
      className="shrink-0"
    >
      {periods.map((p) => (
        <SelectItem key={p.id} id={p.id}>
          {p.label}
        </SelectItem>
      ))}
    </Select>
  )
}

/** Coloured-dot legend. Hovering an entry can isolate its series. */
export function ChartLegend({
  items,
  activeKey,
  onHover,
  className,
}: {
  items: { key: string; label: ReactNode; color: string }[]
  activeKey?: string | null
  onHover?: (key: string | null) => void
  className?: string
}) {
  return (
    <ul
      className={cx(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-body-2-medium text-text-secondary",
        className
      )}
    >
      {items.map((item) => (
        <li
          key={item.key}
          className={cx(
            "flex items-center gap-1.5 transition-opacity duration-150",
            activeKey && activeKey !== item.key && "opacity-40"
          )}
        >
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-full"
            style={{ background: item.color }}
          />
          <span>
            {onHover ? (
              <button
                type="button"
                aria-pressed={activeKey === item.key}
                onMouseEnter={() => onHover(item.key)}
                onMouseLeave={() => onHover(null)}
                onFocus={() => onHover(item.key)}
                onBlur={() => onHover(null)}
                className="cursor-default rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                {item.label}
              </button>
            ) : (
              item.label
            )}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Row of small stat tiles under a chart (`tiles` prop on the cards). */
export function StatTiles({
  tiles,
  activeKey,
}: {
  tiles: {
    key: string
    label: ReactNode
    value: ReactNode
    color?: string
    delta?: { label: string; color: ChipColor }
  }[]
  activeKey?: string | null
}) {
  return (
    <div
      className="grid w-full gap-2"
      style={{
        gridTemplateColumns: `repeat(${Math.min(tiles.length, 4)}, minmax(0, 1fr))`,
      }}
    >
      {tiles.map((tile) => (
        <div
          key={tile.key}
          className={cx(
            "flex min-w-0 flex-col gap-1 rounded-xl bg-background-primary-default px-3 py-2.5 transition-opacity duration-150",
            activeKey && activeKey !== tile.key && "opacity-50"
          )}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            {tile.color ? (
              <span
                aria-hidden
                className="size-2 shrink-0 rounded-full"
                style={{ background: tile.color }}
              />
            ) : null}
            <p className="truncate text-caption-1-medium text-text-tertiary">
              {tile.label}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <p className="text-body-semibold text-text-primary tabular-nums">
              {tile.value}
            </p>
            {tile.delta ? (
              <Chip variant="subtle" color={tile.delta.color}>
                {tile.delta.label}
              </Chip>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  )
}
