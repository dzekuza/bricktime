import { useState, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { useReveal } from "@/hooks/useReveal"
import { useAuth } from "@/hooks/useAuth"
import { supabase } from "@/lib/supabase"
import { avatarSrc } from "@/lib/avatars"
import { getReadableTextColor } from "@/lib/readable-text-color"
import { optimiseImage } from "@/lib/optimise-image"
import {
  getAnonSessionId,
  getAnonLikedIds,
  toggleAnonLikedId,
} from "@/lib/anonSession"
import { ImageIcon, Heart, MessageCircle, Trash2, Flag } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { AuthForm } from "@/components/AuthForm"
import { Seo } from "@/components/Seo"
import { StatusBadge } from "@/components/community/StatusBadge"
import { DailyCheckinBanner } from "@/components/community/DailyCheckinBanner"
import {
  getRelativeTime,
  type AchievementDef,
  type FeedEventType,
} from "@/data/community"
import { useAchievements } from "@/hooks/useAchievements"
import { useDailyCheckin, type DailyCheckin } from "@/hooks/useDailyCheckin"
import {
  getSubscriptionDisplayName,
  getSubscriptionTheme,
} from "@/lib/subscription-branding"

// ── Types ────────────────────────────────────────────────────────────────────

interface LiveFeedItem {
  id: string
  subscriber_id: string
  type: FeedEventType
  body: string | null
  image_url: string | null
  drop_num: number | null
  achievement_id: string | null
  like_count: number
  created_at: string
  user_name: string
  avatar_id: number
  avatar_bg: string
  plan: string | null
  parent_id: string | null
  status: "pending" | "approved" | "rejected"
  likedByCurrentUser?: boolean
  replies?: LiveFeedItem[]
}

// ── Constants ─────────────────────────────────────────────────────────────────

const studPattern = {
  backgroundImage:
    "radial-gradient(circle at 12px 12px, rgba(255,255,255,.18) 3px, transparent 4px)",
  backgroundSize: "24px 24px",
}

const REPORT_REASONS = [
  "Netinkamas turinys",
  "Šlamštas",
  "Įžeidžiantis elgesys",
  "Kita",
]

function eventLabel(
  type: FeedEventType,
  name: string,
  dropTitle?: string | null,
  body?: string | null
): string {
  switch (type) {
    case "checkin":
      return `${name} aplankė šiandien`
    case "build_photo":
      return `${name} pasidalino nuotrauka`
    case "comment":
      return `${name} komentavo${dropTitle ? ` „${dropTitle}"` : ""}`
    case "like":
      return `${name} pamėgo statybą`
    case "achievement":
      return `${name} atrakino pažymėjimą`
    case "first_drop":
      return `${name} gavo pirmąjį produktą!`
    case "streak":
      return `${name} surinko ${body} dienų seriją 🔥`
  }
}

// ── LikeButton ────────────────────────────────────────────────────────────────

function LikeButton({
  liked,
  count,
  onToggle,
}: {
  liked: boolean
  count: number
  onToggle: () => void
}) {
  return (
    <button
      onClick={onToggle}
      aria-label={count > 0 ? `${count} patinka` : "Patinka"}
      aria-pressed={liked}
      className={`flex items-center gap-1.5 font-mono text-[13px] transition-all hover:scale-105 active:scale-95 ${liked ? "text-brand-orange" : "text-ink/65"}`}
    >
      <Heart size={15} fill={liked ? "#FB4903" : "none"} strokeWidth={2} />
      {count > 0 && <span>{count}</span>}
    </button>
  )
}

// ── FeedCard ──────────────────────────────────────────────────────────────────

function FeedCard({
  item,
  liked,
  onLike,
  onComment,
  isOwn,
  onDelete,
  onDeleteReply,
  currentUserId,
  isLoggedIn,
  onOpenAuth,
  onReport,
  reported,
  achievements,
}: {
  item: LiveFeedItem
  liked: boolean
  onLike: () => void
  onComment: (text: string) => Promise<void>
  isOwn: boolean
  onDelete: () => void
  onDeleteReply: (reply: LiveFeedItem) => void
  currentUserId?: string
  isLoggedIn: boolean
  onOpenAuth: () => void
  onReport: (reason: string) => Promise<void>
  reported: boolean
  achievements: AchievementDef[]
}) {
  const [showComment, setShowComment] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [showReportDialog, setShowReportDialog] = useState(false)
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0])

  async function submitComment() {
    if (!commentText.trim()) return
    setSubmitting(true)
    try {
      await onComment(commentText.trim())
      setCommentText("")
      setShowComment(false)
    } finally {
      setSubmitting(false)
    }
  }

  function handleCommentClick() {
    if (!isLoggedIn) {
      onOpenAuth()
      return
    }
    setShowComment((v) => !v)
  }

  function handleReportClick() {
    if (!isLoggedIn) {
      onOpenAuth()
      return
    }
    setShowReportDialog(true)
  }

  async function submitReport() {
    setReporting(true)
    try {
      await onReport(reportReason)
      setShowReportDialog(false)
    } finally {
      setReporting(false)
    }
  }
  const def = item.achievement_id
    ? achievements.find((a) => a.id === item.achievement_id)
    : null

  const accentColor =
    item.type === "checkin"
      ? "#5DDB9C"
      : item.type === "first_drop"
        ? "#FFD731"
        : item.type === "streak"
          ? "#FB4903"
          : item.type === "achievement" && def
            ? def.color
            : "#001B21"

  return (
    <div
      className="brick-card overflow-hidden"
      style={item.type === "first_drop" ? { background: "#FFFBE6" } : undefined}
    >
      {(item.type === "checkin" || item.type === "streak") && (
        <div className="h-1 w-full" style={{ background: accentColor }} />
      )}

      <div className="p-3 md:p-5">
        <div className="flex items-center gap-3">
          <Link to={`/profilis/${item.subscriber_id}`} className="shrink-0">
            <div
              className="size-9 overflow-hidden rounded-full border-2 border-ink transition-opacity hover:opacity-80"
              style={{ background: item.avatar_bg }}
            >
              <img
                src={avatarSrc(item.avatar_id)}
                alt={item.user_name}
                className="h-full w-full object-cover"
              />
            </div>
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[14px] leading-tight font-bold text-ink">
                <Link
                  to={`/profilis/${item.subscriber_id}`}
                  className="underline-offset-2 hover:underline"
                >
                  {eventLabel(item.type, item.user_name, null, item.body)}
                </Link>
              </p>
              {item.plan && (
                <span
                  className="shrink-0 rounded-full border border-ink/20 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[.1em] uppercase"
                  style={{
                    background:
                      getSubscriptionTheme(item.plan)?.bg ?? "#F5F1EB",
                    color:
                      getSubscriptionTheme(item.plan)?.textColor ?? "#001B21",
                  }}
                >
                  {getSubscriptionDisplayName(item.plan)}
                </span>
              )}
              {isOwn && <StatusBadge status={item.status} />}
            </div>
            <p className="mt-0.5 font-mono text-[11px] text-ink/65">
              {getRelativeTime(item.created_at)}
            </p>
          </div>
        </div>

        {item.type === "comment" && item.body && (
          <blockquote className="mt-3 border-l-4 border-brand-mint pl-3 text-[14px] text-ink/70 italic">
            {item.body}
          </blockquote>
        )}

        {item.type === "build_photo" && item.body && (
          <p className="mt-3 text-[14px] text-ink/70">{item.body}</p>
        )}

        {item.type === "build_photo" && item.image_url && (
          <div
            className="mt-3 overflow-hidden rounded-2xl border-2 border-ink"
            style={{ aspectRatio: "16/9" }}
          >
            <img
              src={item.image_url}
              alt=""
              className="h-full w-full object-cover"
              onError={(e) => {
                const el = e.currentTarget.parentElement!
                el.style.background = "#5DDB9C"
                Object.assign(el.style, studPattern)
                e.currentTarget.remove()
              }}
            />
          </div>
        )}

        {item.type === "achievement" && def && (
          <div
            className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-ink px-3 py-1.5 shadow-[3px_3px_0_#001B21]"
            style={{ background: def.color }}
          >
            {def.image ? (
              <img
                src={def.image}
                alt={def.label}
                className="h-5 w-5 object-contain"
              />
            ) : (
              <span>{def.icon}</span>
            )}
            <span className="text-[13px] font-bold text-ink">{def.label}</span>
            <span className="font-mono text-[11px] text-ink/60">
              +{def.points} taškai
            </span>
          </div>
        )}

        {item.type === "first_drop" && item.drop_num && (
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-d-md font-display leading-none text-ink/20">
              №{item.drop_num}
            </span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LikeButton
              liked={liked}
              count={item.like_count}
              onToggle={onLike}
            />
            <button
              onClick={handleCommentClick}
              aria-label="Komentuoti"
              className={`flex items-center gap-1.5 font-mono text-[13px] transition-all hover:scale-105 active:scale-95 ${showComment ? "text-ink" : "text-ink/65"}`}
            >
              <MessageCircle size={15} strokeWidth={2} />
            </button>
            {isOwn ? (
              <button
                onClick={onDelete}
                aria-label="Ištrinti įrašą"
                className="flex items-center text-ink/25 transition-all hover:scale-105 hover:text-[#FB4903] active:scale-95"
              >
                <Trash2 size={14} strokeWidth={2} />
              </button>
            ) : (
              <button
                onClick={handleReportClick}
                disabled={reported}
                title={reported ? "Pranešta" : "Pranešti"}
                className={`flex items-center transition-all hover:scale-105 active:scale-95 disabled:hover:scale-100 ${reported ? "text-brand-orange" : "text-ink/25 hover:text-[#FB4903]"}`}
              >
                <Flag
                  size={14}
                  strokeWidth={2}
                  fill={reported ? "#FB4903" : "none"}
                />
              </button>
            )}
          </div>
          {item.drop_num && (
            <span className="font-mono text-[10px] tracking-widest text-ink/65 uppercase">
              Produktas № {item.drop_num}
            </span>
          )}
        </div>

        {item.replies && item.replies.length > 0 && (
          <div className="mt-3 flex flex-col gap-2.5 border-t border-dashed border-ink/10 pt-3">
            {item.replies.map((reply) => (
              <div key={reply.id} className="flex gap-2.5">
                <div
                  className="mt-0.5 size-6 shrink-0 overflow-hidden rounded-full border border-ink/20"
                  style={{ background: reply.avatar_bg }}
                >
                  <img
                    src={avatarSrc(reply.avatar_id)}
                    alt={reply.user_name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[12px] font-bold text-ink">
                    {reply.user_name}{" "}
                  </span>
                  <span className="text-[13px] text-ink/70">{reply.body}</span>
                  <p className="mt-0.5 font-mono text-[10px] text-ink/65">
                    {getRelativeTime(reply.created_at)}
                  </p>
                </div>
                {currentUserId && reply.subscriber_id === currentUserId && (
                  <button
                    onClick={() => onDeleteReply(reply)}
                    aria-label="Ištrinti komentarą"
                    className="flex h-fit items-center text-ink/25 transition-all hover:scale-105 hover:text-[#FB4903] active:scale-95"
                  >
                    <Trash2 size={13} strokeWidth={2} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {showComment && (
          <div className="mt-3 flex gap-2 border-t border-dashed border-ink/10 pt-3">
            <input
              autoFocus
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  submitComment()
                }
              }}
              placeholder="Parašyk komentarą…"
              className="flex-1 rounded-xl border border-ink/20 bg-transparent px-3 py-1.5 font-mono text-[13px] text-ink outline-none placeholder:text-ink/30 focus:border-ink/50"
            />
            <button
              onClick={submitComment}
              disabled={submitting || !commentText.trim()}
              className="rounded-xl border-2 border-ink bg-ink px-3 py-1.5 font-mono text-[12px] font-bold text-paper transition-all disabled:opacity-30"
            >
              {submitting ? "…" : "↑"}
            </button>
          </div>
        )}
      </div>

      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent className="max-w-sm rounded-2xl border-2 border-ink bg-paper shadow-[6px_6px_0_#001B21]">
          <DialogHeader>
            <DialogTitle className="heading-display text-d-xs text-ink">
              Pranešti apie įrašą
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {REPORT_REASONS.map((reason) => (
              <button
                key={reason}
                type="button"
                onClick={() => setReportReason(reason)}
                className={`rounded-xl border px-3 py-2 text-left font-mono text-[13px] transition-colors ${reportReason === reason ? "border-ink bg-ink text-paper" : "border-ink/20 text-ink/70 hover:border-ink/40"}`}
              >
                {reason}
              </button>
            ))}
          </div>
          <button
            onClick={submitReport}
            disabled={reporting}
            className="brick-hover-sm mt-2 rounded-xl border-2 border-ink bg-ink px-4 py-2 font-mono text-[12px] font-bold text-paper transition-all disabled:opacity-30"
          >
            {reporting ? "…" : "Pranešti"}
          </button>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ── ComposeBox ────────────────────────────────────────────────────────────────

interface ComposeBoxProps {
  avatarId: number
  avatarBg: string
  onPost: (text: string, imageFile?: File, dropNum?: number) => Promise<void>
}

function ComposeBox({ avatarId, avatarBg, onPost }: ComposeBoxProps) {
  const [text, setText] = useState("")
  const [focused, setFocused] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [posting, setPosting] = useState(false)
  const [dropNum, setDropNum] = useState<string>("")
  const [showDropPicker, setShowDropPicker] = useState(false)
  const [drops, setDrops] = useState<
    { id: number; title: string; bg: string }[]
  >([])
  const [isDragging, setIsDragging] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    supabase
      .from("products")
      .select("id, title, bg")
      .order("id", { ascending: false })
      .then(({ data }) => {
        if (data) setDrops(data)
      })
  }, [])

  function attachImage(file: File) {
    if (!file.type.startsWith("image/")) return
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setFocused(true)
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) attachImage(file)
  }

  function handleDragOver(e: React.DragEvent) {
    if (!e.dataTransfer.types.includes("Files")) return
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    // Ignore leave events fired when moving over child elements
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
    setIsDragging(false)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    const file = Array.from(e.dataTransfer.files).find((f) =>
      f.type.startsWith("image/")
    )
    if (file) attachImage(file)
  }

  function removeImage() {
    setImageFile(null)
    setPreviewUrl(null)
    if (fileRef.current) fileRef.current.value = ""
  }

  async function submit() {
    if (!text.trim() && !imageFile) return
    setPosting(true)
    try {
      await onPost(
        text.trim(),
        imageFile ?? undefined,
        dropNum ? parseInt(dropNum) : undefined
      )
      setText("")
      removeImage()
      setDropNum("")
      setFocused(false)
    } finally {
      setPosting(false)
    }
  }

  const expanded = focused || !!text || !!previewUrl

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`brick-card relative p-4 transition-all ${expanded ? "shadow-[6px_6px_0_#001B21]" : ""}`}
    >
      {isDragging && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl border-2 border-dashed border-ink bg-cream/90 md:rounded-3xl">
          <p className="flex items-center gap-2 font-mono text-[12px] font-bold text-ink">
            <ImageIcon size={16} /> Paleisk nuotrauką čia
          </p>
        </div>
      )}
      <div className="flex gap-3">
        <div
          className="size-9 shrink-0 overflow-hidden rounded-full border-2 border-ink"
          style={{ background: avatarBg }}
        >
          <img
            src={avatarSrc(avatarId)}
            alt="Aš"
            className="h-full w-full object-cover"
          />
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => !text && !previewUrl && setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit()
          }}
          placeholder="Parodyk, ką sukonstravai, pasidalink mintimis ar užduok klausimą"
          rows={3}
          className="w-full flex-1 resize-none bg-transparent font-mono text-[14px] leading-relaxed text-ink outline-none placeholder:text-ink/30"
        />
      </div>

      {previewUrl && (
        <div
          className="relative mt-3 overflow-hidden rounded-2xl border-2 border-ink"
          style={{ aspectRatio: "16/9" }}
        >
          <img
            src={previewUrl}
            alt="preview"
            className="h-full w-full object-cover"
          />
          <button
            onClick={removeImage}
            className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full border-2 border-ink bg-paper text-[12px] font-bold transition-all hover:bg-ink hover:text-paper"
          >
            ×
          </button>
          <p className="absolute bottom-2 left-2 rounded-full border border-ink/20 bg-paper/90 px-2 py-0.5 font-mono text-[9px] text-ink/65">
            Nuotrauka bus peržiūrėta prieš paskelbimą
          </p>
        </div>
      )}

      <input
        id="compose-file"
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />

      {expanded && (
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowDropPicker((v) => !v)}
                className={`flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11px] transition-colors ${dropNum ? "border-ink bg-ink text-paper" : "border-ink/20 text-ink/65 hover:border-ink/40 hover:text-ink"}`}
              >
                {dropNum ? `№ ${dropNum}` : "№ produktas"}
              </button>
              {showDropPicker && (
                <div className="absolute bottom-full left-0 z-50 mb-2 w-64 rounded-2xl border-2 border-ink bg-paper p-3 shadow-[4px_4px_0_#001B21]">
                  <p className="mb-2 font-mono text-[9px] tracking-widest text-ink/65 uppercase">
                    Pasirink produktą
                  </p>
                  <div className="flex flex-col gap-1">
                    {drops.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setDropNum(String(d.id))
                          setShowDropPicker(false)
                        }}
                        className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left transition-all hover:scale-[1.01] ${String(d.id) === dropNum ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink/40"}`}
                      >
                        <span
                          className="size-5 shrink-0 rounded-md border border-ink/20"
                          style={{ background: d.bg }}
                        />
                        <span
                          className="flex-1 truncate text-[12px] font-bold"
                          style={{
                            color:
                              String(d.id) === dropNum ? "#F5F1EB" : "#001B21",
                          }}
                        >
                          {d.title}
                        </span>
                        <span
                          className="shrink-0 font-mono text-[10px]"
                          style={{
                            color:
                              String(d.id) === dropNum
                                ? "rgba(245,241,235,.5)"
                                : "rgba(0,27,33,.3)",
                          }}
                        >
                          №{d.id}
                        </span>
                      </button>
                    ))}
                  </div>
                  {dropNum && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setDropNum("")
                        setShowDropPicker(false)
                      }}
                      className="mt-2 w-full rounded-lg border border-dashed border-ink/20 py-1 font-mono text-[10px] text-ink/65 transition-colors hover:border-ink/40 hover:text-ink"
                    >
                      Išvalyti
                    </button>
                  )}
                </div>
              )}
            </div>
            <label
              htmlFor="compose-file"
              className="flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-ink/65 transition-colors hover:text-ink"
              onMouseDown={(e) => e.preventDefault()}
            >
              <ImageIcon size={14} /> Pridėti nuotrauką
            </label>
            <p className="font-mono text-[10px] text-ink/65">⌘+Enter siųsti</p>
          </div>
          <button
            onClick={submit}
            disabled={posting || (!text.trim() && !imageFile)}
            className="brick-hover-sm rounded-xl border-2 border-ink bg-ink px-4 py-1.5 font-mono text-[12px] font-bold text-paper transition-all disabled:cursor-not-allowed disabled:opacity-30"
          >
            {posting ? "…" : "Skelbti"}
          </button>
        </div>
      )}
    </div>
  )
}

// ── FeedPanel ─────────────────────────────────────────────────────────────────

function FeedPanel({
  onOpenAuth,
  checkin,
}: {
  onOpenAuth: () => void
  checkin: DailyCheckin
}) {
  const { user, profile } = useAuth()
  const { achievements } = useAchievements()
  const [items, setItems] = useState<LiveFeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [reportedIds, setReportedIds] = useState<Set<string>>(new Set())
  const [anonLikedIds, setAnonLikedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!user) setAnonLikedIds(getAnonLikedIds())
  }, [user])

  useEffect(() => {
    fetchFeed()

    const channel = supabase
      .channel("community_feed_changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "feed_items" },
        () => fetchFeed()
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "feed_items" },
        (payload) => {
          setItems((prev) =>
            prev.map((i) =>
              i.id === payload.new.id
                ? { ...i, ...(payload.new as LiveFeedItem) }
                : i
            )
          )
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  async function fetchFeed() {
    const { data } = await supabase
      .from("community_feed")
      .select("*")
      .neq("type", "checkin")
      .order("created_at", { ascending: true })
      .limit(200)

    if (data) {
      const all = data as LiveFeedItem[]
      const top = all.filter((i) => !i.parent_id).reverse()
      const replies = all.filter((i) => i.parent_id)
      const withReplies = top.map((post) => ({
        ...post,
        replies: replies.filter((r) => r.parent_id === post.id),
      }))
      setItems(withReplies)
    }
    setLoading(false)
  }

  async function toggleLike(item: LiveFeedItem) {
    const wasLiked = user
      ? !!item.likedByCurrentUser
      : anonLikedIds.has(item.id)

    // Optimistic update first, then atomic RPC (no race condition on like_count)
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? {
              ...i,
              likedByCurrentUser: user ? !wasLiked : i.likedByCurrentUser,
              like_count: i.like_count + (wasLiked ? -1 : 1),
            }
          : i
      )
    )

    if (user) {
      await supabase.rpc("toggle_like", {
        p_feed_item_id: item.id,
        p_subscriber_id: user.id,
      })
    } else {
      setAnonLikedIds(toggleAnonLikedId(item.id))
      await supabase.rpc("toggle_like_anon", {
        p_feed_item_id: item.id,
        p_session_id: getAnonSessionId(),
      })
    }
  }

  async function addPost(text: string, imageFile?: File, dropNum?: number) {
    if (!user || !profile) return

    let imageUrl: string | null = null

    if (imageFile) {
      // Phone photos are shrunk before upload; feed images are shown small.
      const photo = await optimiseImage(imageFile)
      const ext = photo.name.split(".").pop()
      const path = `${user.id}/${Date.now()}.${ext}`
      const { data: uploaded } = await supabase.storage
        .from("community-images")
        .upload(path, photo, {
          cacheControl: "31536000",
          contentType: photo.type || undefined,
        })
      if (uploaded) {
        const {
          data: { publicUrl },
        } = supabase.storage.from("community-images").getPublicUrl(path)
        imageUrl = publicUrl
      }
    }

    await supabase.from("feed_items").insert({
      subscriber_id: user.id,
      type: imageFile ? "build_photo" : "comment",
      body: text || null,
      image_url: imageUrl,
      drop_num: dropNum ?? null,
    })

    await fetchFeed()
  }

  async function deletePost(item: LiveFeedItem) {
    await supabase.from("feed_items").delete().eq("id", item.id)
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  async function deleteReply(reply: LiveFeedItem) {
    await supabase.from("feed_items").delete().eq("id", reply.id)
    setItems((prev) =>
      prev.map((i) =>
        i.id === reply.parent_id
          ? { ...i, replies: i.replies?.filter((r) => r.id !== reply.id) }
          : i
      )
    )
  }

  async function addComment(text: string, parentId: string) {
    if (!user || !profile) return
    await supabase.from("feed_items").insert({
      subscriber_id: user.id,
      type: "comment",
      body: text,
      image_url: null,
      drop_num: null,
      parent_id: parentId,
    })
    await fetchFeed()
  }

  async function reportItem(item: LiveFeedItem, reason: string) {
    if (!user) return
    const { error } = await supabase
      .from("reports")
      .insert({ feed_item_id: item.id, reporter_id: user.id, reason })
    // Unique (feed_item_id, reporter_id) violation just means "already reported" — treat as success.
    if (!error || error.code === "23505") {
      setReportedIds((prev) => new Set(prev).add(item.id))
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="brick-card animate-pulse p-5">
            <div className="flex gap-3">
              <div className="size-9 shrink-0 rounded-full bg-ink/10" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/3 rounded bg-ink/10" />
                <div className="h-3 w-1/3 rounded bg-ink/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <DailyCheckinBanner {...checkin} />
      {user && profile ? (
        <ComposeBox
          avatarId={profile.avatarId}
          avatarBg={profile.avatarBg}
          onPost={addPost}
        />
      ) : (
        <button
          onClick={onOpenAuth}
          className="brick-card brick-hover-sm w-full p-4 text-center"
        >
          <p className="font-mono text-[13px] text-ink/65">
            Prisijunk norėdamas rašyti komentarą →
          </p>
        </button>
      )}
      {items.map((item) => (
        <FeedCard
          key={item.id}
          item={item}
          liked={user ? !!item.likedByCurrentUser : anonLikedIds.has(item.id)}
          onLike={() => toggleLike(item)}
          onComment={(text) => addComment(text, item.id)}
          isOwn={!!user && item.subscriber_id === user.id}
          onDelete={() => deletePost(item)}
          onDeleteReply={deleteReply}
          currentUserId={user?.id}
          isLoggedIn={!!user}
          onOpenAuth={onOpenAuth}
          onReport={(reason) => reportItem(item, reason)}
          reported={reportedIds.has(item.id)}
          achievements={achievements}
        />
      ))}
      {items.length === 0 && (
        <p className="py-8 text-center font-mono text-[13px] text-ink/65">
          Kol kas tuščia. Būk pirmas!
        </p>
      )}
    </div>
  )
}

// ── ChallengesPanel ───────────────────────────────────────────────────────────

interface LiveChallenge {
  id: string
  title: string
  description: string | null
  metric: string
  target_value: number
  reward_label: string | null
  starts_at: string
  ends_at: string
}

async function computeOwnProgress(
  challenge: LiveChallenge,
  userId: string
): Promise<number> {
  if (challenge.metric === "likes_received") {
    const { data: ownItems } = await supabase
      .from("feed_items")
      .select("id")
      .eq("subscriber_id", userId)
    const ids = (ownItems ?? []).map((i) => i.id)
    if (ids.length === 0) return 0
    const { count } = await supabase
      .from("feed_likes")
      .select("*", { count: "exact", head: true })
      .in("feed_item_id", ids)
      .gte("created_at", challenge.starts_at)
      .lte("created_at", challenge.ends_at)
    return count ?? 0
  }

  const typeForMetric: Record<string, FeedEventType> = {
    checkins: "checkin",
    checkin_streak: "checkin",
    comments_written: "comment",
    photos_shared: "build_photo",
  }
  const type = typeForMetric[challenge.metric]
  if (!type) return 0

  let query = supabase
    .from("feed_items")
    .select("*", { count: "exact", head: true })
    .eq("subscriber_id", userId)
    .eq("type", type)
    .gte("created_at", challenge.starts_at)
    .lte("created_at", challenge.ends_at)
  if (challenge.metric === "photos_shared") {
    query = query.eq("status", "approved")
  }
  const { count } = await query
  return count ?? 0
}

function ChallengesPanel({ refreshKey }: { refreshKey: number }) {
  const { user } = useAuth()
  const [challenges, setChallenges] = useState<LiveChallenge[]>([])
  const [progress, setProgress] = useState<Record<string, number>>({})
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("challenges")
        .select(
          "id, title, description, metric, target_value, reward_label, starts_at, ends_at"
        )
        .eq("is_active", true)
        .gte("ends_at", new Date().toISOString())
        .order("ends_at", { ascending: true })

      const list = (data ?? []) as LiveChallenge[]
      setChallenges(list)

      if (user) {
        const [{ data: completions }, progressEntries] = await Promise.all([
          supabase
            .from("challenge_completions")
            .select("challenge_id")
            .eq("subscriber_id", user.id),
          Promise.all(
            list.map(
              async (c) => [c.id, await computeOwnProgress(c, user.id)] as const
            )
          ),
        ])
        setCompletedIds(new Set((completions ?? []).map((c) => c.challenge_id)))
        setProgress(Object.fromEntries(progressEntries))
      }
      setLoading(false)
    }
    load()
  }, [user, refreshKey])

  if (loading || challenges.length === 0) return null

  return (
    <div className="mb-8">
      <h2 className="label-mono mb-6 text-ink/65">Iššūkiai</h2>
      <div className="flex flex-col gap-3">
        {challenges.map((c) => {
          const own = progress[c.id] ?? 0
          const done = completedIds.has(c.id)
          return (
            <div key={c.id} className="brick-card p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[14px] font-bold text-ink">{c.title}</p>
                {done && (
                  <span className="shrink-0 rounded-full border border-brand-mint/40 bg-brand-mint/10 px-2 py-0.5 font-mono text-[9px] font-bold tracking-[.1em] text-brand-mint uppercase">
                    Įskaityta! 🎉
                  </span>
                )}
              </div>
              {c.description && (
                <p className="mt-1 text-[12px] text-ink/60">{c.description}</p>
              )}
              {user ? (
                <div className="mt-3">
                  <div className="h-2 overflow-hidden rounded-full border border-ink/20 bg-ink/5">
                    <div
                      className="h-full bg-brand-indigo"
                      style={{
                        width: `${Math.min(100, (own / c.target_value) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-ink/65">
                    {own} / {c.target_value}
                    {c.reward_label ? ` · ${c.reward_label}` : ""}
                  </p>
                </div>
              ) : (
                <p className="mt-2 font-mono text-[10px] text-ink/65">
                  Prisijunk, kad matytum savo progresą
                </p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── LeaderboardPanel ──────────────────────────────────────────────────────────

interface LeaderboardRow {
  rank: number
  subscriber_id: string
  name: string
  avatar_id: number | null
  avatar_bg: string | null
  tier: string
  total_points: number
}

function useLeaderboard(refreshKey: number) {
  const [rows, setRows] = useState<LeaderboardRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from("leaderboard")
      .select("rank,subscriber_id,name,avatar_id,avatar_bg,tier,total_points")
      .order("rank", { ascending: true })
      .limit(20)
      .then(({ data }) => {
        if (data) setRows(data as LeaderboardRow[])
        setLoading(false)
      })
  }, [refreshKey])

  return { rows, loading }
}

function LeaderboardPanel({
  rows,
  loading,
  refreshKey,
}: {
  rows: LeaderboardRow[]
  loading: boolean
  refreshKey: number
}) {
  const { user } = useAuth()
  const [myStats, setMyStats] = useState<{
    rank: number | null
    total_points: number
  } | null>(null)

  useEffect(() => {
    if (!user) {
      setMyStats(null)
      return
    }
    // The top-20 `rows` fetch above may not include the current member if
    // they're ranked lower — look their own row up directly so "your points"
    // is accurate regardless of rank.
    supabase
      .from("leaderboard")
      .select("rank, total_points")
      .eq("subscriber_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        setMyStats(
          data
            ? { rank: data.rank, total_points: data.total_points ?? 0 }
            : { rank: null, total_points: 0 }
        )
      })
  }, [user, refreshKey])

  if (loading) {
    return (
      <div className="py-8 text-center font-mono text-[12px] text-ink/65">
        Kraunama…
      </div>
    )
  }

  const rest = rows.slice(3)

  return (
    <div className="pr-2 pb-2">
      {user && myStats && (
        <div className="brick-card mb-4 bg-ink p-4 text-paper">
          <p className="font-display text-[40px] leading-none text-paper">
            {myStats.total_points}
          </p>
          <p className="mt-1 font-mono text-[10px] tracking-widest text-paper/40 uppercase">
            Tavo taškai
          </p>
          <div className="mt-3 flex items-center justify-between rounded-xl border border-paper/15 px-3 py-2">
            <span className="font-mono text-[10px] tracking-widest text-paper/40 uppercase">
              Vieta
            </span>
            <span className="text-[16px] font-bold text-paper">
              {myStats.rank ? `#${myStats.rank}` : "–"}
            </span>
          </div>
          <Link
            to="/paskyra"
            className="mt-4 flex items-center justify-center rounded-full border-2 border-paper bg-brand-yellow px-4 py-2.5 text-[13px] font-bold text-ink transition-colors hover:bg-paper"
          >
            Kaip gauti taškų? →
          </Link>
          <Link
            to={`/profilis/${user.id}`}
            className="mt-2 flex items-center justify-center rounded-full border-2 border-paper/30 px-4 py-2.5 text-[13px] font-bold text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
          >
            Peržiūrėti savo profilį →
          </Link>
        </div>
      )}

      <div className="brick-card overflow-hidden">
        <div className="grid grid-cols-[28px_1fr_128px_44px] gap-3 bg-ink px-4 py-2.5">
          {["#", "Narys", "Prenumerata", "pts"].map((col) => (
            <p
              key={col}
              className="font-mono text-[9px] tracking-widest text-paper/50 uppercase"
            >
              {col}
            </p>
          ))}
        </div>
        {rest.map((entry) => {
          const tierName = getSubscriptionDisplayName(entry.tier)
          const tierTheme = getSubscriptionTheme(entry.tier)
          const isMe = user && entry.subscriber_id === user.id
          return (
            <div
              key={entry.subscriber_id}
              className={`grid grid-cols-[28px_1fr_128px_44px] items-center gap-3 border-b border-dashed border-ink/10 px-4 py-3 transition-colors last:border-b-0 hover:bg-ink/[.03] ${isMe ? "bg-brand-yellow/12" : ""}`}
            >
              <p className="font-display text-[16px] leading-none text-ink/65">
                {entry.rank}
              </p>
              <Link
                to={`/profilis/${entry.subscriber_id}`}
                className="flex min-w-0 items-center gap-2 hover:underline"
              >
                <div
                  className="size-6 shrink-0 overflow-hidden rounded-full border border-ink/20"
                  style={{ background: entry.avatar_bg ?? "#FFD731" }}
                >
                  <img
                    src={avatarSrc(entry.avatar_id ?? 0)}
                    alt={entry.name ?? ""}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="truncate text-[12px] font-bold text-ink">
                  {entry.name}
                  {isMe && (
                    <span className="ml-1 font-mono text-[9px] text-ink/65">
                      → Tu
                    </span>
                  )}
                </span>
              </Link>
              <div>
                <span
                  className="inline-block rounded-full border border-ink/15 px-1.5 py-px text-[9px] font-bold whitespace-nowrap"
                  style={{
                    background: tierTheme?.bg ?? "#F5F1EB",
                    color: tierTheme?.textColor ?? "#001B21",
                  }}
                >
                  {tierName}
                </span>
              </div>
              <p className="font-display text-[16px] leading-none text-ink">
                {entry.total_points}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function LeaderboardPodium({
  rows,
  loading,
}: {
  rows: LeaderboardRow[]
  loading: boolean
}) {
  if (loading) {
    // Holds the podium's height so the page below does not jump when it arrives.
    return (
      <div className="flex min-h-90 items-center justify-center font-mono text-[12px] text-ink/65">
        Kraunama…
      </div>
    )
  }

  const top3 = rows.slice(0, 3)

  return (
    <div className="pr-2 pb-2">
      <div className="mb-4 grid grid-cols-3 gap-3">
        {[top3[1], top3[0], top3[2]].filter(Boolean).map((entry, podiumIdx) => {
          const isCenter = podiumIdx === 1
          const tierName = getSubscriptionDisplayName(entry.tier)
          const tierTheme = getSubscriptionTheme(entry.tier)
          return (
            <Link
              key={entry.subscriber_id}
              to={`/profilis/${entry.subscriber_id}`}
              className={`studs-sm flex flex-col items-center rounded-2xl border-2 border-ink p-3 text-center shadow-[4px_4px_0_#001B21] ${isCenter ? "mt-0" : "mt-5"}`}
              style={{
                background: entry.avatar_bg ?? "#001B21",
                color: getReadableTextColor(entry.avatar_bg ?? "#001B21"),
              }}
            >
              <p className="text-d-xs mb-2 font-display leading-none">
                #{entry.rank}
              </p>
              <div className="mb-2 size-9 overflow-hidden rounded-full border-2 border-paper/30">
                <img
                  src={avatarSrc(entry.avatar_id ?? 0)}
                  alt={entry.name ?? ""}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="text-[12px] leading-tight font-bold">
                {entry.name}
              </p>
              <div
                className="mt-1.5 max-w-full rounded-full border-2 border-ink px-2 py-0.5 text-[10px] leading-none font-bold whitespace-nowrap"
                style={{
                  background: tierTheme?.bg ?? "#FFD731",
                  color: tierTheme?.textColor ?? "#001B21",
                }}
              >
                {tierName}
              </div>
              <p className="mt-2 font-display text-[16px] leading-none">
                {entry.total_points}
              </p>
              <p className="mt-0.5 font-mono text-[10px] font-semibold tracking-widest uppercase">
                taškai
              </p>
            </Link>
          )
        })}
      </div>

      {/* Prizes — displayed in podium order (2nd, 1st, 3rd) to line up with the cards above */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        {(
          [
            {
              rank: "#2",
              emoji: "🧥",
              prize: "BRICKTIME džemperis",
            },
            {
              rank: "#1",
              emoji: "🧱",
              prize: "LEGO® rinkinys",
            },
            {
              rank: "#3",
              emoji: "🎟",
              prize: "BRICKTIME 20€ vertės dovanų kuponas",
            },
          ] as const
        ).map(({ rank, emoji, prize }) => (
          <div
            key={rank}
            className="flex flex-col items-center gap-0.5 rounded-xl border-2 border-ink/10 bg-ink/[.03] px-2 py-2.5 text-center"
          >
            <span className="label-mono text-ink/70">{rank}</span>
            <span className="mt-0.5 text-[18px] leading-none">{emoji}</span>
            <p className="mt-1 text-[10px] leading-tight font-bold text-ink">
              {prize}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Community() {
  const heroRef = useReveal<HTMLDivElement>()
  const contentRef = useReveal<HTMLDivElement>()
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const checkin = useDailyCheckin()
  const leaderboard = useLeaderboard(checkin.version)

  return (
    <>
      <Seo
        title="Bendruomenė"
        description="Prisijunk prie Brick Time bendruomenės – dalinkis savo LEGO® statiniais, sek naujausius numerius ir rink pasiekimus."
        path="/bendruomene"
      />
      <Nav />

      <section className="bg-paper">
        <div ref={heroRef} className="mx-auto max-w-[1320px] px-4 md:px-7">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            <div>
              <h1 className="heading-display text-d-xl tracking-[-0.015em] text-ink">
                Statyk. Dalinkis.
                <br />
                <span className="inline-block -rotate-[1.5deg] border-[3px] border-ink bg-brand-yellow px-2 shadow-[5px_5px_0_rgba(0,27,33,0.12)]">
                  Laimėk.
                </span>
              </h1>
              <p className="mt-6 max-w-[52ch] text-[17px] leading-[1.65] text-ink/65">
                Prisijunk prie Brick Time bendruomenės, dalinkis savo kūriniais,
                dalyvauk iššūkiuose, rink bendruomenės taškus ir varžykis dėl
                prizų. Kuo aktyvesnis esi, tuo daugiau galimybių laimėti LEGO®
                rinkinius ir kitus apdovanojimus.
              </p>
            </div>
            <LeaderboardPodium
              rows={leaderboard.rows}
              loading={leaderboard.loading}
            />
          </div>
        </div>
      </section>

      <section className="bg-paper pt-4 pb-20">
        <div ref={contentRef} className="mx-auto max-w-[1320px] px-4 md:px-7">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_3fr]">
            <div className="top-[148px] lg:sticky lg:max-h-[calc(100dvh-148px)] lg:self-start lg:overflow-y-auto">
              <ChallengesPanel refreshKey={checkin.version} />
              <h2 className="label-mono mb-6 text-ink/65">Lyderiai</h2>
              <LeaderboardPanel
                rows={leaderboard.rows}
                loading={leaderboard.loading}
                refreshKey={checkin.version}
              />
            </div>

            <div>
              <h2 className="label-mono mb-6 text-ink/65">⬢ Komentarai</h2>
              <FeedPanel
                onOpenAuth={() => setShowAuthDialog(true)}
                checkin={checkin}
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />

      <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
        <DialogContent className="max-w-sm rounded-2xl border-2 border-ink bg-paper shadow-[6px_6px_0_#001B21]">
          <DialogHeader>
            <DialogTitle className="heading-display text-d-xs text-ink">
              Prisijungti
            </DialogTitle>
          </DialogHeader>
          <AuthForm onClose={() => setShowAuthDialog(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}
