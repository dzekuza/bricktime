import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import type { User } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"
import type { AuthProfile } from "@/hooks/useAuth"

interface AuthContextValue {
  user: User | null
  profile: AuthProfile | null
  loading: boolean
  error: string | null
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<AuthProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadProfile = useCallback(async (userId: string) => {
    const { data, error: err } = await supabase
      .from("subscribers")
      .select("id, name, avatar_id, avatar_bg, plan, status, cancel_at")
      .eq("id", userId)
      .single()
    if (err) {
      setError(err.message)
    } else if (data) {
      setProfile({
        id: data.id,
        name: data.name,
        avatarId: data.avatar_id,
        avatarBg: data.avatar_bg,
        plan: data.plan ?? null,
        status: data.status ?? null,
        cancelAt: data.cancel_at ?? null,
      })
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!user) {
      setProfile(null)
      setLoading(false)
      return
    }
    loadProfile(user.id)
  }, [user, loadProfile])

  // The newsletter box on registration subscribes only once the email is
  // confirmed, so it runs on the first sign-in after that, not at sign-up.
  // The function reads the address from the session and marks it done.
  const shouldSyncNewsletter =
    user?.user_metadata?.newsletter_opt_in === true &&
    !user.user_metadata.newsletter_synced_at &&
    Boolean(user.email_confirmed_at)
  const syncUserId = shouldSyncNewsletter ? user?.id : undefined
  useEffect(() => {
    if (!syncUserId) return
    supabase.functions
      .invoke("omnisend-subscribe", { body: { source: "registration" } })
      .then(({ error: syncError }) => {
        if (syncError) console.error("Newsletter opt-in failed:", syncError)
      })
  }, [syncUserId])

  // Keyed on the id, not the user object: Supabase hands out a new object for
  // the same person at load, which would otherwise cancel callers' effects.
  const userId = user?.id
  const refreshProfile = useCallback(async () => {
    if (userId) await loadProfile(userId)
  }, [userId, loadProfile])

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, error, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuthContext must be used inside AuthProvider")
  return ctx
}
