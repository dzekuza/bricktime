import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { CircleHelpIcon } from "lucide-react"
import { calculatePoints, type AchievementDef } from "@/data/community"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import type { PlanTier } from "@/lib/db-enums"

import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { waitForSubscriberBilling } from "@/lib/wait-for-subscriber"
import { useSubscriptions } from "@/hooks/useSubscriptions"
import { useAchievements } from "@/hooks/useAchievements"
import { CreditsResetNotice } from "@/components/CreditsResetNotice"
import { useCredits } from "@/hooks/useCredits"
import { MissingPartDialog } from "@/components/MissingPartDialog"
import { ReturnDialog } from "@/components/ReturnDialog"
import { ReviewPromptDialog } from "@/components/reviews/ReviewPromptDialog"
import { isMysteryHidden } from "@/components/account/mystery"
import { ProfileEditDialog } from "@/components/ProfileEditDialog"
import { DeleteAccountDialog } from "@/components/DeleteAccountDialog"
import { fetchLabelPdf, downloadPdf } from "@/lib/lpexpress"
import { Seo } from "@/components/Seo"
import { AuthForm } from "@/components/AuthForm"
import { GiftCardTile } from "@/components/account/GiftCardTile"
import { PaymentHistory } from "@/components/account/PaymentHistory"
import {
  RentedOrderCard,
  type RentedOrder,
} from "@/components/account/RentedOrderCard"
import { MysteryBoxRequest } from "@/components/account/MysteryBoxRequest"
import { MYSTERY_ORDERS_ANCHOR, notifyOrdersChanged } from "@/lib/mystery-box"
import { RentalHistory } from "@/components/account/RentalHistory"
import { PauseSubscription } from "@/components/account/PauseSubscription"
import { readFunctionError } from "@/lib/function-error"
import { SubscriptionNotices } from "@/components/account/SubscriptionNotices"
import { CancelSubscriptionDialog } from "@/components/account/CancelSubscriptionDialog"

const SUBSCRIBER_STATUS_LABELS: Record<string, string> = {
  active: "Aktyvi",
  paused: "Pristabdyta",
  cancelled: "Atšaukta",
}

// Intl's Lithuanian short months vary by browser, so the abbreviations are fixed.
const MONTHS_SHORT = [
  "saus.",
  "vas.",
  "kov.",
  "bal.",
  "geg.",
  "birž.",
  "liep.",
  "rugp.",
  "rugs.",
  "spal.",
  "lapkr.",
  "gruod.",
]
const formatMemberSince = (date: Date) =>
  `${date.getFullYear()} m. ${MONTHS_SHORT[date.getMonth()]}`

// ── predefined avatars ──────────────────────────────────────────────────────
const avatarOptions = [
  {
    id: 0,
    src: "/avatars/avatar-classic.png",
    label: "Klasikinis",
    bg: "#FFD731",
  },
  {
    id: 1,
    src: "/avatars/avatar-beanie.png",
    label: "Kepurėtas",
    bg: "#FB4903",
  },
  { id: 2, src: "/avatars/avatar-ninja.png", label: "Nindzė", bg: "#001B21" },
  { id: 3, src: "/avatars/avatar-robot.png", label: "Robotas", bg: "#4DA2FF" },
  {
    id: 4,
    src: "/avatars/avatar-wizard.png",
    label: "Burtininkas",
    bg: "#5C4ADE",
  },
]

const SUBSCRIBER_COLUMNS =
  "plan, status, email, joined_at, penalty_amount, penalty_reason, name, last_name, phone, street, house_no, flat, city, postal_code, country, home_delivery, pending_plan, pending_schedule_id, cancel_requested, cancel_at, paused_until, current_period_start, current_period_end"

interface ReviewCandidate {
  productId: number
  title: string
}

interface SubscriberData {
  plan: string
  status: string
  email: string
  joined_at: string
  penalty_amount: number | null
  penalty_reason: string | null
  name?: string | null
  last_name?: string | null
  phone?: string | null
  street?: string | null
  house_no?: string | null
  flat?: string | null
  city?: string | null
  postal_code?: string | null
  country?: string | null
  lp_terminal_id?: string | null
  lp_terminal_name?: string | null
  home_delivery?: boolean
  pending_plan?: string | null
  pending_schedule_id?: string | null
  cancel_requested?: boolean
  cancel_at?: string | null
  paused_until?: string | null
  current_period_start?: string | null
  current_period_end?: string | null
}

interface AchievementRecord {
  achievement_id: string
}

// ── Achievements section ────────────────────────────────────────────────────
function AchievementsSection({
  unlockedIds,
  totalPoints,
  achievements,
  userId,
  leaderboardRank,
}: {
  unlockedIds: Set<string>
  totalPoints: number
  achievements: AchievementDef[]
  userId: string
  leaderboardRank: number | null
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <section className="bg-paper pt-4 pb-12 md:pb-16">
      <div className="mx-auto max-w-[1320px] px-4 md:px-7">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Points summary */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border-2 border-ink bg-ink p-3 shadow-[6px_6px_0_#FFD731] md:rounded-3xl md:p-8">
              <p className="font-display text-[72px] leading-none text-paper">
                {totalPoints}
              </p>
              <p className="mt-1 font-mono text-[11px] tracking-widest text-paper/40 uppercase">
                Taškai iš viso
              </p>
              <div className="mt-6 rounded-2xl border border-paper/15 px-4 py-3">
                <p className="font-mono text-[11px] tracking-widest text-paper/40 uppercase">
                  Lyderių lentelė
                </p>
                <p className="mt-1 text-[22px] font-bold text-paper">
                  {leaderboardRank ? `#${leaderboardRank}` : "# –"}
                </p>
              </div>
              <a
                href="/bendruomene"
                className="mt-4 block rounded-full border-2 border-paper bg-paper px-3 py-2 text-center text-[14px] font-bold text-ink transition-colors hover:bg-transparent hover:text-paper"
              >
                Lyderių lentelė →
              </a>
              <a
                href={`/profilis/${userId}`}
                className="mt-2 block rounded-full border-2 border-paper/40 px-3 py-2 text-center text-[14px] font-bold text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
              >
                Mano profilis →
              </a>
            </div>
          </div>

          {/* Badge grid */}
          <div className="lg:col-span-9">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {achievements.map((def) => {
                const unlocked = unlockedIds.has(def.id)
                const hovered = hoveredId === def.id
                return (
                  <div
                    key={def.id}
                    className="relative cursor-default overflow-visible rounded-2xl border-2 p-3 transition-all md:p-4"
                    style={{
                      background: unlocked ? def.color : "transparent",
                      borderStyle: unlocked ? "solid" : "dashed",
                      borderColor: unlocked ? "#001B21" : "rgba(0,27,33,.25)",
                      boxShadow: unlocked
                        ? hovered
                          ? "6px 6px 0 #001B21"
                          : "4px 4px 0 #001B21"
                        : "none",
                      transform:
                        hovered && unlocked ? "translateY(-3px)" : "none",
                    }}
                    onMouseEnter={() => setHoveredId(def.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <div
                      style={{
                        opacity: unlocked ? 1 : 0.4,
                        filter: unlocked ? "none" : "grayscale(1)",
                      }}
                    >
                      {def.image ? (
                        <img
                          src={def.image}
                          alt={def.label}
                          className="h-10 w-10 object-contain"
                        />
                      ) : (
                        <p className="text-2xl">{def.icon}</p>
                      )}
                      <p className="mt-2 text-[12px] leading-tight font-bold text-ink">
                        {def.label}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-ink/50">
                        +{def.points} taškai
                      </p>
                    </div>
                    {hovered && (
                      <div className="absolute bottom-full left-1/2 z-50 mb-2 w-48 -translate-x-1/2 rounded-xl border-2 border-ink bg-paper px-3 py-2 shadow-[4px_4px_0_#001B21]">
                        <p className="text-[12px] font-bold text-ink">
                          {def.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink/60">
                          {def.description}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-ink/40">
                          +{def.points} taškai
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ── page ───────────────────────────────────────────────────────────────────
export default function Account() {
  const navigate = useNavigate()
  const { hash } = useLocation()
  const {
    user,
    profile,
    loading: authLoading,
    signOut,
    refreshProfile,
  } = useAuth()
  const userId = user?.id
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false)
  const { subscriptions: dbPlans } = useSubscriptions()
  const { totalCredits, remainingCredits, overBudgetCredits, usedCredits } =
    useCredits()
  const { achievements } = useAchievements()
  const tierOptions = useMemo(
    () =>
      dbPlans.map((p, i) => ({
        key: p.id as PlanTier,
        name: p.name,
        price: p.price,
        annualPrice: p.annual_price ?? p.price,
        bg: p.bg_color,
        textColor: p.text_color,
        level: i + 1,
      })),
    [dbPlans]
  )
  const [subscriber, setSubscriber] = useState<SubscriberData | null>(null)
  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(new Set())
  const [dbPoints, setDbPoints] = useState<number | null>(null)
  const [leaderboardRank, setLeaderboardRank] = useState<number | null>(null)
  const [postCount, setPostCount] = useState(0)
  const [subscriptionBusy, setSubscriptionBusy] = useState(false)
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false)
  const [rentedOrders, setRentedOrders] = useState<RentedOrder[]>([])
  // Every rental incl. returned ones, newest first.
  const [rentalHistory, setRentalHistory] = useState<RentedOrder[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)
  const [ordersVersion, setOrdersVersion] = useState(0)
  // The section mounts after the orders load, so a plain #hash can't find it earlier.
  useEffect(() => {
    if (hash !== `#${MYSTERY_ORDERS_ANCHOR}` || ordersLoading) return
    document
      .getElementById(MYSTERY_ORDERS_ANCHOR)
      ?.scrollIntoView({ behavior: "smooth" })
  }, [hash, ordersLoading])
  const handleMysteryRequested = useCallback(() => {
    setOrdersVersion((v) => v + 1)
    notifyOrdersChanged()
  }, [])
  const [returnDialogOrder, setReturnDialogOrder] =
    useState<RentedOrder | null>(null)
  // Sets covered by a just-made return, offered for a review once its dialog closes.
  const pendingReviewsRef = useRef<ReviewCandidate[]>([])
  const [reviewQueue, setReviewQueue] = useState<ReviewCandidate[]>([])
  const [profileOpen, setProfileOpen] = useState(false)
  const [penaltyHistory, setPenaltyHistory] = useState<
    Array<{
      id: string
      amount: number
      reason: string | null
      status: string
      created_at: string | null
      resolved_at: string | null
    }>
  >([])
  const [stripeInvoices, setStripeInvoices] = useState<
    Array<{
      id: string
      amount: number
      total?: number
      creditApplied?: number
      currency: string
      description: string
      date: number
      status: string | null
      pdf: string | null
    }>
  >([])
  const [billingLoading, setBillingLoading] = useState(false)
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalError, setPortalError] = useState("")
  const [missingPartOrder, setMissingPartOrder] = useState<RentedOrder | null>(
    null
  )
  const [selectedAvatarId, setSelectedAvatarId] = useState(
    profile?.avatarId ?? 0
  )
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [giftCards, setGiftCards] = useState<
    Array<{
      id: string
      code: string
      amount_cents: number
      balance_cents: number
      recipient_email: string
      buyer_email: string
      message: string | null
      status: string
      expires_at: string
      created_at: string
    }>
  >([])
  const [giftCardsLoading, setGiftCardsLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [penaltyConfirming, setPenaltyConfirming] = useState(false)

  async function payPenalty() {
    if (!user?.email || !subscriber?.penalty_amount) return
    const origin = window.location.origin
    const { data, error } = await supabase.functions.invoke(
      "create-penalty-checkout",
      {
        body: {
          userId: user.id,
          userEmail: user.email,
          amount: subscriber.penalty_amount,
          reason: subscriber.penalty_reason ?? undefined,
          successUrl: `${origin}/paskyra?penalty_paid=true`,
          cancelUrl: `${origin}/paskyra`,
        },
      }
    )
    if (error || !data?.url) {
      console.error("Penalty checkout failed:", error?.message)
      return
    }
    window.location.href = data.url
  }

  // handle Stripe penalty-paid redirect: ?penalty_paid=true
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.get("penalty_paid") !== "true" || !userId) return
    window.history.replaceState({}, "", "/paskyra")
    // Hides the pay button until the webhook clears the penalty, so a slow
    // webhook can't lead to a second payment.
    setPenaltyConfirming(true)
    const controller = new AbortController()
    waitForSubscriberBilling(
      userId,
      (s) => s.penalty_amount == null,
      controller.signal
    ).then((row) => {
      if (controller.signal.aborted) return
      if (row) {
        setSubscriber((s) =>
          s ? { ...s, penalty_amount: null, penalty_reason: null } : s
        )
      }
      setPenaltyConfirming(false)
    })
    return () => controller.abort()
  }, [userId])

  // handle Stripe plan-change redirect: ?plan_changed=true&plan=xxx
  // Keyed on the user id: the user object is replaced once at load, and that
  // would cancel this wait after the URL parameter is already gone.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    if (q.get("plan_changed") !== "true" || !userId) return
    const planKey = q.get("plan") as PlanTier | null
    if (!planKey) return
    window.history.replaceState({}, "", "/paskyra")
    const controller = new AbortController()
    waitForSubscriberBilling(
      userId,
      (s) => s.status === "active" && s.plan === planKey,
      controller.signal
    ).then(async (row) => {
      if (!row) return
      // The first load can predate the webhook, so refetch the whole row
      // (status, billing period) rather than patching two fields. The nav
      // pill and budget read the auth profile, so refresh that too.
      const [{ data }] = await Promise.all([
        supabase
          .from("subscribers")
          .select(SUBSCRIBER_COLUMNS)
          .eq("id", userId)
          .single(),
        refreshProfile(),
      ])
      if (controller.signal.aborted) return
      if (data) setSubscriber(data as SubscriberData)
    })
    return () => controller.abort()
  }, [userId, refreshProfile])

  useEffect(() => {
    if (profile) setSelectedAvatarId(profile.avatarId)
  }, [profile])

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase
        .from("subscribers")
        .select(SUBSCRIBER_COLUMNS)
        .eq("id", user.id)
        .single(),
      supabase
        .from("user_achievements")
        .select("achievement_id")
        .eq("subscriber_id", user.id),
      supabase
        .from("feed_items")
        .select("id", { count: "exact" })
        .eq("subscriber_id", user.id)
        .is("parent_id", null),
      supabase
        .from("user_profile_view")
        .select("total_points")
        .eq("id", user.id)
        .maybeSingle(),
    ]).then(([{ data: sub }, { data: ach }, { count }, { data: pts }]) => {
      // Same source as the community leaderboard, so daily check-in points
      // (not derivable from unlocked achievements) match on both pages.
      setDbPoints(pts?.total_points ?? null)
      if (sub) {
        setSubscriber(sub as SubscriberData)
      }
      if (ach)
        setUnlockedIds(
          new Set((ach as AchievementRecord[]).map((a) => a.achievement_id))
        )
      setPostCount(count ?? 0)
    })
  }, [user])

  useEffect(() => {
    if (!user) return
    supabase
      .from("leaderboard")
      .select("rank")
      .eq("subscriber_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setLeaderboardRank(data?.rank ?? null)
      })
  }, [user])

  useEffect(() => {
    if (!user?.email) return
    supabase
      .from("subscriber_penalties")
      .select("id, amount, reason, status, created_at, resolved_at")
      .eq("subscriber_email", user.email)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setPenaltyHistory(data)
      })

    setBillingLoading(true)
    supabase.functions
      .invoke("get-billing-history", {
        body: { userId: user.id, userEmail: user.email },
      })
      .then(({ data }) => {
        if (data?.invoices) setStripeInvoices(data.invoices)
        setBillingLoading(false)
      })
  }, [user])

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase
        .from("orders")
        .select("*")
        .eq("subscriber_id", user.id)
        .order("created_at", { ascending: false }),
      supabase.from("products").select("id, title, image_url"),
    ]).then(([{ data: orders }, { data: products }]) => {
      const productMap = Object.fromEntries(
        (products ?? []).map((p) => [p.id, p])
      )
      const allOrders: RentedOrder[] = (orders ?? []).map((o) => ({
        id: o.id,
        productId: o.product_id,
        productTitle:
          o.product_id === null
            ? "Mystery Box"
            : (productMap[o.product_id]?.title ?? `Produktas #${o.product_id}`),
        productImage:
          o.product_id === null
            ? null
            : (productMap[o.product_id]?.image_url ?? null),
        isMystery: o.is_mystery,
        createdAt: o.created_at,
        status: o.status,
        startDate: o.start_date,
        dueDate: o.due_date,
        amount: o.amount,
        returnNote: (o as Record<string, unknown>).return_note as
          | string
          | undefined,
        homeDelivery: o.home_delivery ?? false,
        terminalName: o.lp_terminal_name,
        barcode: o.lp_barcode,
        returnBarcode: o.lp_return_barcode,
        returnRequestedAt: o.return_requested_at,
        returnedAt: o.returned_at,
      }))
      setRentedOrders(allOrders.filter((o) => o.status !== "returned"))
      setRentalHistory(allOrders)
      setOrdersLoading(false)
    })
  }, [user, ordersVersion])

  useEffect(() => {
    if (!user?.email) return
    Promise.all([
      supabase
        .from("gift_cards")
        .select(
          "id, code, amount_cents, balance_cents, recipient_email, buyer_email, message, status, expires_at, created_at"
        )
        .or(
          `recipient_email.ilike.${user.email},buyer_email.ilike.${user.email}`
        )
        .order("created_at", { ascending: false }),
      // A card spent from this account shows here even if it was sent to
      // another address; that view carries no buyer or recipient details.
      supabase.rpc("get_my_gift_cards"),
    ]).then(([byEmail, owned]) => {
      const cards = (byEmail.data as typeof giftCards) ?? []
      const knownIds = new Set(cards.map((card) => card.id))
      const ownedOnly = (owned.data ?? [])
        .filter((card) => !knownIds.has(card.id))
        .map((card) => ({
          ...card,
          recipient_email: "",
          buyer_email: "",
          message: null,
        }))
      setGiftCards(
        [...cards, ...ownedOnly].sort((a, b) =>
          b.created_at.localeCompare(a.created_at)
        )
      )
      setGiftCardsLoading(false)
    })
  }, [user])

  function copyCode(code: string) {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    })
  }

  const FALLBACK_TIER = {
    key: "" as PlanTier,
    name: "–",
    price: 0,
    bg: "#F5F1EB",
    textColor: "#001B21",
    level: 0,
  }
  const hasSubscription = subscriber?.status === "active"
  const activeTier = subscriber
    ? (tierOptions.find((t) => t.key === subscriber.plan) ??
      tierOptions[0] ??
      FALLBACK_TIER)
    : (tierOptions[0] ?? FALLBACK_TIER)
  // Stripe's billing period tells monthly from annual; a period over ~40 days
  // is a yearly one. Unknown (not synced yet) counts as monthly.
  const isAnnualBilling =
    subscriber?.current_period_start != null &&
    subscriber.current_period_end != null &&
    Date.parse(subscriber.current_period_end) -
      Date.parse(subscriber.current_period_start) >
      40 * 86_400_000
  const pendingTier = subscriber?.pending_plan
    ? tierOptions.find((t) => t.key === subscriber.pending_plan)
    : undefined
  const subscriptionNotices = (
    <SubscriptionNotices
      pendingPlanName={pendingTier?.name ?? null}
      isPlanScheduled={Boolean(subscriber?.pending_schedule_id)}
      renewalAt={subscriber?.current_period_end ?? null}
      pendingCredits={
        pendingTier
          ? (dbPlans.find((p) => p.id === pendingTier.key)?.credits ?? null)
          : null
      }
      cancelRequested={subscriber?.cancel_requested ?? false}
      cancelAt={subscriber?.cancel_at ?? null}
      busy={subscriptionBusy}
      onWithdrawPlan={withdrawPendingPlan}
      onUndoCancel={() => cancelSubscription(true)}
    />
  )
  const cancelPending =
    Boolean(subscriber?.cancel_requested) || Boolean(subscriber?.cancel_at)
  const activeAvatar = avatarOptions[selectedAvatarId] ?? avatarOptions[0]
  const totalPoints =
    dbPoints ??
    calculatePoints(
      [...unlockedIds].map((id) => ({ achievementId: id, unlockedAt: "" })),
      achievements
    )
  const memberSince = subscriber?.joined_at
    ? formatMemberSince(new Date(subscriber.joined_at))
    : "–"

  async function saveAvatar(id: number) {
    setSelectedAvatarId(id)
    setShowAvatarPicker(false)
    if (!user) return
    await supabase
      .from("subscribers")
      .update({ avatar_id: id, avatar_bg: avatarOptions[id].bg })
      .eq("id", user.id)
  }

  async function withdrawPendingPlan() {
    setSubscriptionBusy(true)
    setPortalError("")
    const { data, error } = await supabase.functions.invoke(
      "change-subscription",
      { body: { withdrawPending: true } }
    )
    setSubscriptionBusy(false)
    if (error || data?.error) {
      setPortalError(
        data?.error ??
          (await readFunctionError(error, "Nepavyko. Bandyk dar kartą."))
      )
      return
    }
    setSubscriber((s) =>
      s ? { ...s, pending_plan: null, pending_schedule_id: null } : s
    )
  }

  async function cancelSubscription(undo = false) {
    setSubscriptionBusy(true)
    setPortalError("")
    const { data, error } = await supabase.functions.invoke(
      "cancel-subscription",
      { body: { undo } }
    )
    setSubscriptionBusy(false)
    setCancelConfirmOpen(false)
    if (error || data?.error) {
      setPortalError(
        data?.error ??
          (await readFunctionError(error, "Nepavyko. Bandyk dar kartą."))
      )
      return
    }
    setSubscriber((s) =>
      s
        ? {
            ...s,
            pending_plan: data.status === "scheduled" ? null : s.pending_plan,
            cancel_requested: data.status === "pending_returns",
            cancel_at:
              data.status === "scheduled" ? (data.cancelAt as string) : null,
          }
        : s
    )
  }

  async function pauseSubscription(months: number | null) {
    setSubscriptionBusy(true)
    setPortalError("")
    const { data, error } = await supabase.functions.invoke(
      "pause-subscription",
      { body: months == null ? { undo: true } : { months } }
    )
    setSubscriptionBusy(false)
    if (error || data?.error) {
      setPortalError(
        data?.error ??
          (await readFunctionError(error, "Nepavyko. Bandyk dar kartą."))
      )
      return
    }
    setSubscriber((s) =>
      s
        ? {
            ...s,
            // After resuming, a skipped (voided) month still blocks rentals
            // until the next paid renewal, rentalsFrom.
            paused_until:
              data.status === "paused"
                ? (data.pausedUntil as string)
                : ((data.rentalsFrom as string | null) ?? null),
          }
        : s
    )
  }

  // A member changes plan on the checkout page, which has the plan picker;
  // start on the next plan up and let them choose another there.
  function goToPlanCheckout() {
    const nextUp = tierOptions
      .filter((t) => t.price > activeTier.price)
      .sort((a, b) => a.price - b.price)[0]
    const planKey = nextUp?.key ?? activeTier.key
    navigate(`/apmokejimas?plan=${planKey}&billing=monthly`)
  }

  async function openBillingPortal() {
    if (!user?.email) return
    setPortalLoading(true)
    setPortalError("")
    const { data, error } = await supabase.functions.invoke(
      "create-billing-portal",
      {
        body: {
          userId: user.id,
          userEmail: user.email,
          returnUrl: window.location.href,
        },
      }
    )
    setPortalLoading(false)
    if (error || !data?.url) {
      setPortalError(
        data?.error ?? error?.message ?? "Nepavyko atidaryti. Bandyk dar kartą."
      )
      return
    }
    window.location.href = data.url
  }

  // The return label + status change is handled server-side by the lpexpress
  // `create-return-label` action (via ReturnDialog). This just syncs local state.
  function onReturnComplete(orderIds: string[], barcode: string | null) {
    pendingReviewsRef.current = [...rentedOrders, ...rentalHistory]
      .filter(
        (o): o is RentedOrder & { productId: number } =>
          orderIds.includes(o.id) && o.productId !== null && !isMysteryHidden(o)
      )
      .map((o) => ({ productId: o.productId, title: o.productTitle }))
    const markRequested = (o: RentedOrder) =>
      orderIds.includes(o.id)
        ? {
            ...o,
            status: "return_requested",
            returnBarcode: barcode,
            returnRequestedAt: new Date().toISOString(),
          }
        : o
    setRentedOrders((prev) => prev.map(markRequested))
    setRentalHistory((prev) => prev.map(markRequested))
  }

  // Runs once the return dialog is closed, so the review prompt never stacks on it.
  async function queueReviewPrompts() {
    const candidates = pendingReviewsRef.current
    pendingReviewsRef.current = []
    if (!user || candidates.length === 0) return
    // Tried twice: a failed lookup must not drop the prompt for a good return,
    // and without an answer asking could prompt for a set already reviewed.
    let data: { product_id: number }[] | null = null
    for (let attempt = 1; attempt <= 2 && data === null; attempt++) {
      const result = await supabase
        .from("product_reviews")
        .select("product_id")
        .eq("subscriber_id", user.id)
        .in(
          "product_id",
          candidates.map((c) => c.productId)
        )
      if (!result.error) data = result.data
      else console.error("Review check failed:", result.error.message)
    }
    // Still no answer: keep them for the next time the return dialog closes.
    if (data === null) {
      pendingReviewsRef.current = [...candidates, ...pendingReviewsRef.current]
      return
    }
    const reviewed = new Set(data.map((r) => r.product_id))
    setReviewQueue(candidates.filter((c) => !reviewed.has(c.productId)))
  }

  const [downloadingLabel, setDownloadingLabel] = useState<string | null>(null)
  async function downloadReturnLabel(orderId: string) {
    setDownloadingLabel(orderId)
    try {
      const base64 = await fetchLabelPdf(orderId, "return")
      downloadPdf(base64, `grazinimo-etikete-${orderId.slice(0, 8)}.pdf`)
    } catch (e) {
      console.error("Return label download failed:", (e as Error).message)
    } finally {
      setDownloadingLabel(null)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-paper">
        <Seo title="Prisijungti" path="/paskyra" noindex />
        <Nav />
        <div className="mx-auto flex max-w-[420px] flex-col gap-4 px-4 py-16 md:py-24">
          {!authLoading && (
            <div className="brick-card flex flex-col gap-4 bg-paper p-6 md:p-8">
              <h1 className="heading-display text-d-md">Prisijunk</h1>
              <p className="font-mono text-[13px] text-ink/60">
                Prisijunk arba susikurk paskyrą, kad matytum savo nuomas ir
                prenumeratą.
              </p>
              <AuthForm onClose={() => undefined} />
            </div>
          )}
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper">
      <Seo title="Paskyra" path="/paskyra" noindex />
      <Nav />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="bg-paper pb-4">
        <div className="mx-auto max-w-[1320px] px-4 md:px-7">
          {hasSubscription && (
            <div className="mb-4 flex flex-col gap-3">
              {subscriptionNotices}
              {portalError && (
                <p className="font-mono text-[11px] text-red-500">
                  {portalError}
                </p>
              )}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* User tile */}
            <div className="brick-card flex flex-col gap-7 bg-paper p-6 md:min-h-[340px] md:p-9 lg:col-span-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <button
                  onClick={() => setShowAvatarPicker((v) => !v)}
                  className="group relative size-20 shrink-0 overflow-hidden rounded-full border-2 border-ink/30 transition-all hover:scale-105 hover:border-ink/70"
                  style={{ background: activeAvatar.bg }}
                  aria-label="Keisti avataras"
                >
                  <img
                    src={activeAvatar.src}
                    alt={activeAvatar.label}
                    className="h-full w-full object-cover object-top"
                  />
                  <span className="absolute inset-0 flex items-end justify-center rounded-full bg-ink/0 pb-1.5 transition-colors group-hover:bg-ink/40">
                    <span className="font-mono text-[8px] font-bold tracking-[.1em] text-ink uppercase opacity-0 transition-opacity group-hover:opacity-100">
                      Keisti
                    </span>
                  </span>
                </button>
                <div className="min-w-0 flex-1">
                  <h1 className="heading-display text-d-lg leading-[.9] text-ink">
                    {[profile?.name, subscriber?.last_name]
                      .filter(Boolean)
                      .join(" ") || user.email?.split("@")[0]}
                  </h1>
                  <p className="mt-2 truncate text-[15px] text-ink/60">
                    {subscriber?.email ?? user.email}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
                  <Link
                    to="/lentyna"
                    className="brick-hover-sm inline-flex h-11 shrink-0 items-center rounded-full border-2 border-ink bg-brand-yellow px-5 font-mono text-[12px] font-bold text-ink transition-all"
                  >
                    Mano lentyna →
                  </Link>
                  <button
                    onClick={() => setProfileOpen(true)}
                    className="brick-hover-sm h-11 shrink-0 rounded-full border-2 border-ink bg-paper px-5 font-mono text-[12px] font-bold text-ink transition-all"
                  >
                    Redaguoti profilį →
                  </button>
                </div>
              </div>

              {showAvatarPicker && (
                <div className="rounded-2xl border border-ink/15 bg-ink/5 p-4">
                  <p className="mb-3 font-mono text-[10px] tracking-[.18em] text-ink/40 uppercase">
                    Pasirink avataras
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {avatarOptions.map((av) => (
                      <button
                        key={av.id}
                        onClick={() => saveAvatar(av.id)}
                        className="flex flex-col items-center gap-1.5 transition-all"
                      >
                        <span
                          className={[
                            "size-14 overflow-hidden rounded-full border-2 transition-all",
                            selectedAvatarId === av.id
                              ? "scale-110 border-ink shadow-[0_0_0_3px_rgba(0,27,33,.2)]"
                              : "border-ink/20 hover:scale-105 hover:border-ink/60",
                          ].join(" ")}
                          style={{ background: av.bg, display: "block" }}
                        >
                          <img
                            src={av.src}
                            alt={av.label}
                            className="h-full w-full object-cover object-top"
                          />
                        </span>
                        <span className="font-mono text-[9px] tracking-[.1em] text-ink/50 uppercase">
                          {av.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-x-6 gap-y-5 border-t-2 border-ink/10 pt-6 sm:grid-cols-4">
                {[
                  { val: postCount, label: "Įrašai" },
                  { val: memberSince, label: "Narys nuo" },
                  { val: totalPoints, label: "Taškai" },
                  {
                    val: `${remainingCredits}/${totalCredits}`,
                    label: "Briksiai",
                  },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="font-display text-[28px] leading-none text-ink uppercase">
                      {s.val}
                    </div>
                    <div className="label-mono mt-2 text-ink/50">{s.label}</div>
                  </div>
                ))}
              </div>

              {overBudgetCredits > 0 && (
                <p className="mt-4 text-[13px] text-ink/60">
                  Turimi rinkiniai viršija tavo plano biudžetą{" "}
                  {overBudgetCredits} briksių.
                </p>
              )}
              <CreditsResetNotice
                usedCredits={usedCredits}
                className="mt-4 text-[13px] font-bold text-ink/70"
              />

              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-2 border-ink/10 pt-5">
                <button
                  onClick={signOut}
                  className="brick-hover-sm h-11 rounded-full border-2 border-ink bg-paper px-5 text-[14px] font-bold text-ink transition-all"
                >
                  Atsijungti →
                </button>
                <button
                  onClick={() => setDeleteAccountOpen(true)}
                  className="font-mono text-[12px] text-ink/50 underline underline-offset-4 transition-colors hover:text-brand-orange"
                >
                  Ištrinti paskyrą
                </button>
              </div>
            </div>

            {/* Subscription tile */}
            {hasSubscription ? (
              <div
                className="brick-card flex flex-col p-6 md:min-h-[340px] md:p-9 lg:col-span-4"
                style={{ background: activeTier.bg }}
              >
                <div>
                  <h2
                    className="text-d-lg mt-3 font-display leading-[.88] uppercase"
                    style={{ color: activeTier.textColor }}
                  >
                    {activeTier.name}
                  </h2>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span
                      className="text-d-sm font-display leading-none"
                      style={{ color: activeTier.textColor }}
                    >
                      €{activeTier.price}
                    </span>
                    <span
                      className="font-mono text-[12px] tracking-[.06em] uppercase"
                      style={{ color: `${activeTier.textColor}70` }}
                    >
                      /mėn.
                    </span>
                  </div>
                  <p
                    className="mt-3 text-[14px]"
                    style={{ color: `${activeTier.textColor}80` }}
                  >
                    Statusas:{" "}
                    <b style={{ color: activeTier.textColor }}>
                      {subscriber?.status
                        ? (SUBSCRIBER_STATUS_LABELS[subscriber.status] ??
                          subscriber.status)
                        : "–"}
                    </b>
                  </p>
                </div>

                <div className="mt-auto flex gap-3 pt-6 md:hidden">
                  <button
                    className="flex-1 rounded-full border-2 border-ink bg-ink px-3 py-2 text-[14px] font-bold text-paper transition-colors hover:bg-paper hover:text-ink"
                    onClick={() => setCancelConfirmOpen(true)}
                    disabled={subscriptionBusy || cancelPending}
                  >
                    Atšaukti
                  </button>
                  <button
                    className="flex-1 rounded-full border-2 border-ink bg-paper px-3 py-2 text-[14px] font-bold text-ink transition-colors hover:bg-ink hover:text-paper"
                    onClick={goToPlanCheckout}
                  >
                    Keisti
                  </button>
                </div>
                <div className="mt-auto hidden flex-col gap-2.5 pt-6 md:flex">
                  <button
                    className="rounded-full border-2 border-ink bg-ink px-3 py-2 text-[14px] font-bold text-paper transition-all hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[5px_5px_0_#001B21]"
                    onClick={goToPlanCheckout}
                  >
                    Keisti prenumeratą
                  </button>
                  <button
                    className="rounded-full border-2 border-ink bg-paper px-3 py-2 text-[14px] font-bold text-ink transition-colors hover:bg-ink hover:text-paper"
                    onClick={() => setCancelConfirmOpen(true)}
                    disabled={subscriptionBusy || cancelPending}
                  >
                    Atšaukti
                  </button>
                </div>
              </div>
            ) : (
              <div className="brick-card flex flex-col justify-between gap-6 bg-cream p-6 md:min-h-[340px] md:p-9 lg:col-span-4">
                <div>
                  <h2 className="text-d-sm mt-3 font-display leading-[.88] text-ink uppercase">
                    Nėra prenumeratos
                  </h2>
                  <p className="mt-3 text-[14px] text-ink/70">
                    Pasirink planą ir pradėk nuomotis LEGO® rinkinius.
                  </p>
                </div>
                <button
                  className="w-full rounded-full border-2 border-ink bg-ink px-3 py-3 text-[14px] font-bold text-paper transition-all hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[5px_5px_0_#001B21]"
                  onClick={() => navigate("/prenumerata")}
                >
                  Pasirinkti planą
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Achievements ─────────────────────────────────────────────── */}
      <AchievementsSection
        unlockedIds={unlockedIds}
        totalPoints={totalPoints}
        achievements={achievements}
        userId={user?.id ?? ""}
        leaderboardRank={leaderboardRank}
      />

      {/* ── Penalty banner ───────────────────────────────────────────── */}
      {subscriber?.penalty_amount != null && (
        <section className="bg-paper pt-4 pb-12 md:pb-16">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            <div className="brick-card flex flex-col gap-4 border-red-500 bg-red-50 p-5 shadow-[6px_6px_0_#ef4444] md:flex-row md:items-center md:justify-between md:p-7">
              <div className="flex flex-col gap-1">
                <p className="label-mono text-red-600">Nesumokėta bauda</p>
                <p className="text-d-sm font-display text-red-700">
                  €{subscriber.penalty_amount.toFixed(2)}
                </p>
                {subscriber.penalty_reason && (
                  <p className="mt-1 text-[14px] text-red-600/80">
                    {subscriber.penalty_reason}
                  </p>
                )}
              </div>
              {penaltyConfirming ? (
                <p className="label-mono self-start text-red-600 md:self-auto">
                  Mokėjimas tvirtinamas…
                </p>
              ) : (
                <button
                  onClick={payPenalty}
                  className="brick-hover-sm self-start rounded-xl border-2 border-red-500 bg-red-500 px-6 py-3 font-semibold text-white transition-all hover:bg-red-600 md:self-auto"
                >
                  Sumokėti baudą
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── Mano produktai ───────────────────────────────────────────── */}
      <section
        id={MYSTERY_ORDERS_ANCHOR}
        className="scroll-mt-28 bg-paper pt-4 pb-12 md:pb-16"
      >
        <div className="mx-auto max-w-[1320px] px-4 md:px-7">
          <h2 className="heading-display text-d-lg leading-[.9] tracking-[-0.02em] text-ink">
            Užsakymų
            <br />
            <span
              className="inline-block rotate-[-1.5deg] border-[3px] border-ink bg-brand-yellow px-[.12em] text-ink shadow-[5px_5px_0_rgba(0,27,33,.12)]"
              style={{ transformOrigin: "center center" }}
            >
              istorija.
            </span>
          </h2>

          {user &&
            subscriber?.plan?.startsWith("mystery") &&
            subscriber.status === "active" &&
            !ordersLoading && (
              <MysteryBoxRequest
                userId={user.id}
                orders={rentalHistory}
                onRequested={handleMysteryRequested}
              />
            )}

          {ordersLoading ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="brick-card min-h-[200px] animate-pulse bg-ink/5 p-5 md:p-6"
                />
              ))}
            </div>
          ) : rentedOrders.length === 0 ? (
            <div className="brick-card mt-6 flex flex-col items-center gap-3 bg-paper p-8 text-center md:p-12">
              <p className="font-display text-[18px] text-ink/40 uppercase">
                Neturi aktyvaus rinkinio
              </p>
              <p className="font-mono text-[12px] text-ink/30">
                Pasirink LEGO® rinkinį iš katalogo ir pradėk konstruoti.
              </p>
              <a
                href="/rinkiniai"
                className="mt-2 rounded-full border-2 border-ink bg-ink px-5 py-2.5 text-[13px] font-bold text-paper transition-all hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[5px_5px_0_#001B21]"
              >
                Naršyti rinkinius →
              </a>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rentedOrders.map((order) => (
                <RentedOrderCard
                  key={order.id}
                  order={order}
                  isDownloadingLabel={downloadingLabel === order.id}
                  onRequestReturn={() => setReturnDialogOrder(order)}
                  onReportMissingPart={() => setMissingPartOrder(order)}
                  onDownloadLabel={() => downloadReturnLabel(order.id)}
                />
              ))}
            </div>
          )}

          {!ordersLoading && rentalHistory.length > 0 && (
            <RentalHistory orders={rentalHistory} />
          )}
          {!ordersLoading &&
            rentalHistory.some((o) => o.status === "returned") && (
              <Link
                to="/lentyna"
                className="brick-hover-sm mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-brand-yellow px-5 py-3 text-[14px] font-bold text-ink"
              >
                Mano lentyna
              </Link>
            )}
        </div>
      </section>

      {/* ── Mokėjimai ────────────────────────────────────────────────── */}
      <section className="bg-paper pt-4 pb-12 md:pb-16">
        <div className="mx-auto max-w-[1320px] px-4 md:px-7">
          <h2 className="heading-display text-d-lg leading-[.9] tracking-[-0.02em] text-ink">
            Mano
            <br />
            <span
              className="inline-block rotate-[-1.5deg] border-[3px] border-ink bg-brand-yellow px-[.12em] text-ink shadow-[5px_5px_0_rgba(0,27,33,.12)]"
              style={{ transformOrigin: "center center" }}
            >
              mokėjimai.
            </span>
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Current subscription card */}
            <div className="brick-card p-6 md:p-8 lg:col-span-5">
              <p className="label-mono text-ink/40">
                {hasSubscription ? "Aktyvi prenumerata" : "Prenumerata"}
              </p>
              {hasSubscription ? (
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="text-d-md font-display leading-none text-ink uppercase">
                      {activeTier.name}
                    </p>
                    <p className="mt-1 font-mono text-[13px] text-ink/60">
                      €{activeTier.price}/mėn. ·{" "}
                      {isAnnualBilling ? "kasmet" : "kas mėnesį"} atnaujinama
                    </p>
                  </div>
                  <span className="rounded-full border-2 border-ink bg-green-400 px-3 py-1 font-mono text-[10px] tracking-[.14em] text-ink uppercase">
                    {subscriber?.status
                      ? (SUBSCRIBER_STATUS_LABELS[subscriber.status] ??
                        subscriber.status)
                      : "–"}
                  </span>
                </div>
              ) : (
                <p className="mt-3 font-mono text-[13px] text-ink/60">
                  Šiuo metu neturi aktyvios prenumeratos.
                </p>
              )}
              <div className="mt-6 flex flex-col gap-2 border-t border-ink/10 pt-5">
                {portalError && (
                  <p className="font-mono text-[11px] text-red-500">
                    {portalError}
                  </p>
                )}
                {hasSubscription ? (
                  <>
                    <button
                      onClick={goToPlanCheckout}
                      className="brick-hover-sm w-full rounded-full border-2 border-ink bg-ink px-4 py-2.5 text-[14px] font-bold text-paper transition-all"
                    >
                      Keisti prenumeratą
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={openBillingPortal}
                        disabled={portalLoading}
                        className="brick-hover-sm rounded-full border-2 border-ink bg-paper px-3 py-2.5 text-[14px] font-bold text-ink transition-all disabled:pointer-events-none disabled:opacity-50"
                      >
                        {portalLoading ? "Kraunama…" : "Mano prenumerata →"}
                      </button>
                      <button
                        onClick={() => setCancelConfirmOpen(true)}
                        disabled={subscriptionBusy || cancelPending}
                        className="brick-hover-sm rounded-full border-2 border-ink bg-paper px-3 py-2.5 text-[14px] font-bold text-ink transition-all disabled:pointer-events-none disabled:opacity-50"
                      >
                        Atšaukti
                      </button>
                    </div>
                    {!isAnnualBilling && (
                      <PauseSubscription
                        pausedUntil={
                          subscriber?.paused_until &&
                          !(Date.parse(subscriber.paused_until) <= Date.now())
                            ? subscriber.paused_until
                            : null
                        }
                        currentPeriodEnd={
                          subscriber?.current_period_end ?? null
                        }
                        busy={subscriptionBusy}
                        onPause={(months) => pauseSubscription(months)}
                        onResume={() => pauseSubscription(null)}
                      />
                    )}
                    {subscriptionNotices}
                  </>
                ) : (
                  <button
                    onClick={() => navigate("/prenumerata")}
                    className="brick-hover-sm w-full rounded-full border-2 border-ink bg-ink px-4 py-2.5 text-[14px] font-bold text-paper transition-all"
                  >
                    Pasirinkti planą →
                  </button>
                )}
              </div>
            </div>

            {/* Payment history */}
            <div className="brick-card p-6 md:p-8 lg:col-span-7">
              <p className="label-mono text-ink/40">Mokėjimų istorija</p>
              <PaymentHistory
                invoices={stripeInvoices}
                penalties={penaltyHistory}
                loading={billingLoading}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Gift Cards ───────────────────────────────────────────────── */}
      {(giftCardsLoading || giftCards.length > 0) && (
        <section className="bg-paper pt-4 pb-12 md:pb-16">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            <h2 className="heading-display text-d-lg leading-[.9] tracking-[-0.02em] text-ink">
              Dovanų
              <br />
              <span
                className="inline-block rotate-[-1.5deg] border-[3px] border-ink bg-brand-yellow px-[.12em] text-ink shadow-[5px_5px_0_rgba(0,27,33,.12)]"
                style={{ transformOrigin: "center center" }}
              >
                kuponas.
              </span>
            </h2>

            <div className="mt-8">
              {giftCardsLoading ? (
                <div className="brick-card flex items-center justify-center py-10">
                  <p className="font-mono text-[11px] text-ink/30">Kraunama…</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {giftCards.map((gc) => (
                    <GiftCardTile
                      key={gc.id}
                      card={gc}
                      userEmail={user?.email}
                      copied={copiedCode === gc.code}
                      onCopy={() => copyCode(gc.code)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <Footer />

      <Link
        to="/duk"
        aria-label="Dažniausiai užduodami klausimai"
        className="brick-card brick-hover-sm fixed right-4 bottom-4 z-40 flex size-12 items-center justify-center rounded-full bg-brand-yellow text-ink md:right-6 md:bottom-6"
      >
        <CircleHelpIcon className="size-6" strokeWidth={2.5} />
      </Link>

      {missingPartOrder && missingPartOrder.productId !== null && user && (
        <MissingPartDialog
          open={missingPartOrder !== null}
          onOpenChange={(open) => {
            if (!open) setMissingPartOrder(null)
          }}
          orderId={missingPartOrder.id}
          productId={missingPartOrder.productId}
          productTitle={missingPartOrder.productTitle}
          subscriberId={user.id}
        />
      )}

      <ReturnDialog
        orderId={returnDialogOrder?.id ?? null}
        productTitle={returnDialogOrder?.productTitle}
        otherOrders={rentedOrders.filter(
          (o) =>
            o.id !== returnDialogOrder?.id &&
            ["active", "overdue"].includes(o.status) &&
            !o.returnBarcode
        )}
        defaultName={
          [profile?.name, subscriber?.last_name].filter(Boolean).join(" ") ||
          user?.email?.split("@")[0] ||
          "Klientas"
        }
        defaultPhone={subscriber?.phone ?? ""}
        open={returnDialogOrder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setReturnDialogOrder(null)
            void queueReviewPrompts()
          }
        }}
        onComplete={onReturnComplete}
      />

      {user && (
        <ReviewPromptDialog
          productId={reviewQueue[0]?.productId ?? null}
          productTitle={reviewQueue[0]?.title}
          subscriberId={user.id}
          onClose={() => setReviewQueue((prev) => prev.slice(1))}
        />
      )}

      {user && (
        <ProfileEditDialog
          userId={user.id}
          email={subscriber?.email ?? user.email ?? ""}
          open={profileOpen}
          onOpenChange={setProfileOpen}
          initial={{
            name: profile?.name ?? "",
            last_name: subscriber?.last_name ?? "",
            phone: subscriber?.phone ?? "",
            street: subscriber?.street ?? "",
            house_no: subscriber?.house_no ?? "",
            flat: subscriber?.flat ?? "",
            city: subscriber?.city ?? "",
            postal_code: subscriber?.postal_code ?? "",
            country: subscriber?.country ?? "",
          }}
          onSaved={(vals) => {
            setSubscriber((s) => (s ? { ...s, ...vals } : s))
            refreshProfile()
          }}
        />
      )}

      <CancelSubscriptionDialog
        open={cancelConfirmOpen}
        onOpenChange={setCancelConfirmOpen}
        periodEnd={subscriber?.current_period_end ?? null}
        busy={subscriptionBusy}
        onConfirm={() => cancelSubscription()}
      />
      <DeleteAccountDialog
        open={deleteAccountOpen}
        onOpenChange={setDeleteAccountOpen}
        onDeleted={() => navigate("/", { replace: true })}
      />
    </div>
  )
}
