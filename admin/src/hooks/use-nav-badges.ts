import { useEffect, useMemo, useState } from "react"

import { useAdminNotifications } from "@/context/NotificationsContext"
import type { NotificationKind } from "@/lib/notifications"

const STORAGE_KEY = "admin.nav.seen"
const FIRST_VISIT_WINDOW_MS = 24 * 60 * 60 * 1000

/** Sidebar routes each notification kind counts toward. */
const KIND_ROUTES: Record<NotificationKind, string[]> = {
  new_member: ["/subscribers"],
  subscription_cancelled: ["/subscribers"],
  rental: ["/orders"],
  mystery_request: ["/orders"],
  return_requested: ["/orders"],
  missing_part: ["/orders"],
  merch_order: ["/orders", "/sales"],
  gift_card: ["/sales"],
  review: ["/products"],
}

const BADGE_ROUTES = [...new Set(Object.values(KIND_ROUTES).flat())]

/** Pages reached from a notification that count as visiting a sidebar route. */
const ROUTE_ALIASES: Record<string, string> = { "/gift-cards": "/sales" }

function readSeen(): Record<string, string> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = stored ? JSON.parse(stored) : null
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, string>
    }
  } catch {
    // Storage can be blocked or hold junk; start from the first-visit window.
  }
  return {}
}

/**
 * Unseen notification count per sidebar route. Opening a page marks its items
 * seen, so the badge disappears until something newer arrives.
 */
export function useNavBadges(pathname: string) {
  const { items } = useAdminNotifications()
  const [seen, setSeen] = useState(readSeen)
  const aliasKey = Object.keys(ROUTE_ALIASES).find((r) => pathname.startsWith(r))
  const activeRoute =
    BADGE_ROUTES.find((r) => pathname.startsWith(r)) ??
    (aliasKey ? ROUTE_ALIASES[aliasKey] : null)

  // Re-runs on every refresh so items arriving while the page is open count as seen too.
  useEffect(() => {
    if (!activeRoute) return
    const now = new Date().toISOString()
    setSeen((prev) => {
      const next = { ...prev, [activeRoute]: now }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Seen state just won't persist across reloads.
      }
      return next
    })
  }, [activeRoute, items])

  return useMemo(() => {
    const counts: Record<string, number> = {}
    for (const item of items) {
      for (const route of KIND_ROUTES[item.kind]) {
        const since =
          Date.parse(seen[route] ?? "") || Date.now() - FIRST_VISIT_WINDOW_MS
        if (Date.parse(item.createdAt) > since) {
          counts[route] = (counts[route] ?? 0) + 1
        }
      }
    }
    return counts
  }, [items, seen])
}
