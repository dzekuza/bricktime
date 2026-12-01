import { createContext, useContext, type ReactNode } from "react"

import { useNotifications } from "@/hooks/use-notifications"

type NotificationsValue = ReturnType<typeof useNotifications>

const NotificationsContext = createContext<NotificationsValue | null>(null)

// One poller shared by the bell and the sidebar badges.
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const value = useNotifications()
  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminNotifications() {
  const value = useContext(NotificationsContext)
  if (!value) {
    throw new Error("useAdminNotifications needs a NotificationsProvider")
  }
  return value
}
