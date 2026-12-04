import { useState } from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { translateAuthError } from "@/lib/auth-errors"
import { trackEvent } from "@/lib/analytics"
import { NewsletterOptIn } from "@/components/NewsletterOptIn"

export function AuthForm({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<"signin" | "register" | "forgot">("signin")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isNewsletterOptIn, setIsNewsletterOptIn] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      setLoading(false)
      if (error) setError(translateAuthError(error.message))
      else {
        trackEvent("login", { method: "email" })
        onClose()
      }
    } else if (mode === "forgot") {
      // Supabase answers "sent" even for an unknown email, which left people
      // waiting for a link that never came. A failed lookup falls through to
      // the reset itself rather than blocking it.
      const { data: hasAccount } = await supabase.rpc("account_exists", {
        p_email: email,
      })
      if (hasAccount === false) {
        setLoading(false)
        setError(
          "Paskyra su šiuo el. pašto adresu nerasta. Patikrink adresą arba užsiregistruok."
        )
        return
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/nustatyti-slaptazodi`,
      })
      setLoading(false)
      if (error) setError(translateAuthError(error.message))
      else setSuccess("Nuoroda slaptažodžiui atstatyti išsiųsta į el. paštą.")
    } else {
      // The matching `subscribers` row is created by the on_auth_user_created
      // trigger — the client cannot insert one (no insert policy on the table).
      // The consent and its time live in the user metadata as proof of opt-in.
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            newsletter_opt_in: isNewsletterOptIn,
            newsletter_opt_in_at: isNewsletterOptIn
              ? new Date().toISOString()
              : null,
          },
        },
      })
      if (error) {
        setLoading(false)
        setError(translateAuthError(error.message))
      }
      // With email confirmation on, Supabase hides duplicates by returning a
      // fake user with no identities instead of an "already registered" error.
      else if (data.user?.identities?.length === 0) {
        setLoading(false)
        setError(
          "Paskyra su šiuo el. paštu jau egzistuoja. Prisijunk arba atstatyk slaptažodį."
        )
      } else {
        // The newsletter subscription itself happens on the first sign-in
        // after the email is confirmed (see AuthContext).
        trackEvent("sign_up", { method: "email" })
        setLoading(false)
        setSuccess(
          "Paskyra sukurta! Atidaryk gautą laišką ir paspausk patvirtinimo nuorodą – tada galėsi prisijungti."
        )
        setPassword("")
        setMode("signin")
      }
    }
  }

  if (mode === "forgot") {
    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-1">
        <p className="font-mono text-[12px] text-ink/60">
          Įvesk el. paštą – atsiųsime nuorodą naujam slaptažodžiui susikurti.
        </p>
        <input
          type="email"
          placeholder="El. paštas"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-[13px] text-ink transition-colors outline-none focus:border-ink"
        />

        {error && <p className="font-mono text-[11px] text-red-500">{error}</p>}
        {success && (
          <p className="font-mono text-[11px] text-green-600">{success}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl border-2 border-ink bg-ink py-2 font-mono text-[12px] font-bold text-paper transition-all hover:opacity-80 disabled:opacity-40"
        >
          {loading ? "…" : "Siųsti nuorodą"}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signin")
            setError("")
            setSuccess("")
          }}
          className="font-mono text-[11px] text-ink/65 transition-colors hover:text-ink"
        >
          ← Grįžti į prisijungimą
        </button>
      </form>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-1">
      <div className="flex overflow-hidden rounded-xl border-2 border-ink/15">
        {(["signin", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m)
              setError("")
              setSuccess("")
            }}
            className={`flex-1 py-1.5 font-mono text-[11px] font-bold transition-colors ${mode === m ? "bg-ink text-paper" : "text-ink/65 hover:text-ink"}`}
          >
            {m === "signin" ? "Prisijungti" : "Registruotis"}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateRows: mode === "register" ? "1fr" : "0fr",
          opacity: mode === "register" ? 1 : 0,
          transition: "grid-template-rows 0.2s ease-out, opacity 0.2s ease-out",
        }}
      >
        <div style={{ overflow: "hidden" }}>
          <input
            type="text"
            placeholder="Vardas"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required={mode === "register"}
            className="mb-0 w-full rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-[13px] text-ink transition-colors outline-none focus:border-ink"
          />
        </div>
      </div>
      <input
        type="email"
        placeholder="El. paštas"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-[13px] text-ink transition-colors outline-none focus:border-ink"
      />
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          placeholder="Slaptažodis"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 pr-9 font-mono text-[13px] text-ink transition-colors outline-none focus:border-ink"
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          aria-label={showPassword ? "Slėpti slaptažodį" : "Rodyti slaptažodį"}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-ink/65 transition-colors hover:text-ink"
        >
          {showPassword ? (
            <EyeOffIcon className="size-4" />
          ) : (
            <EyeIcon className="size-4" />
          )}
        </button>
      </div>
      {mode === "register" && (
        <NewsletterOptIn
          id="register-newsletter"
          checked={isNewsletterOptIn}
          onCheckedChange={setIsNewsletterOptIn}
        />
      )}
      {mode === "signin" && (
        <button
          type="button"
          onClick={() => {
            setMode("forgot")
            setError("")
            setSuccess("")
          }}
          className="-mt-1 self-end font-mono text-[11px] text-ink/65 transition-colors hover:text-ink"
        >
          Pamiršai slaptažodį?
        </button>
      )}

      {error && <p className="font-mono text-[11px] text-red-500">{error}</p>}
      {success && (
        <p className="font-mono text-[11px] text-green-600">{success}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="rounded-xl border-2 border-ink bg-ink py-2 font-mono text-[12px] font-bold text-paper transition-all hover:opacity-80 disabled:opacity-40"
      >
        {loading ? "…" : mode === "signin" ? "Prisijungti" : "Sukurti paskyrą"}
      </button>
    </form>
  )
}
