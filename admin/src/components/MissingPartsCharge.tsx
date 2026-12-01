import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { supabase } from "@/lib/supabase"
import type { Order } from "@/data/orders"

type MissingPartsChargeProps = {
  order: Order
  // Called with the note for the customer once the charge is in place; the
  // parent then marks the return as accepted.
  onCharged: (customerNote: string) => void
  onBack: () => void
}

// A returned set that arrives incomplete is accepted (the set is back, so the
// member's budget frees up) and the missing parts are billed through the
// existing penalty, which the member pays from their account.
export function MissingPartsCharge({
  order,
  onCharged,
  onBack,
}: MissingPartsChargeProps) {
  const [missing, setMissing] = useState("")
  const [amount, setAmount] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const amountValue = Number(amount.replace(",", "."))
  const isValid =
    missing.trim().length > 0 && Number.isFinite(amountValue) && amountValue > 0

  async function handleConfirm() {
    if (!isValid) return
    setBusy(true)
    setError(null)
    try {
      const email = order.subscriberEmail
      const { data: subscriber, error: loadError } = await supabase
        .from("subscribers")
        .select("penalty_amount")
        .eq("email", email)
        .maybeSingle()
      if (loadError) throw loadError
      if (!subscriber) throw new Error("Subscriber not found for this order.")
      // One outstanding penalty per member, and payment settles the latest
      // record only, so a second one would silently replace the first.
      if (subscriber.penalty_amount != null) {
        setError(
          `This customer already has an unpaid penalty of €${Number(subscriber.penalty_amount).toFixed(2)}. ` +
            "Settle or clear it in their profile first."
        )
        return
      }

      const roundedAmount = Math.round(amountValue * 100) / 100
      const reason = `Trūkstamos detalės (${order.productTitle}): ${missing.trim()}`

      const { error: recordError } = await supabase
        .from("subscriber_penalties")
        .insert({ subscriber_email: email, amount: roundedAmount, reason })
      if (recordError) throw recordError

      // An update RLS filters out returns no error, only no rows; without a row
      // back the return would be accepted with nothing charged.
      const { data: updated, error: penaltyError } = await supabase
        .from("subscribers")
        .update({ penalty_amount: roundedAmount, penalty_reason: reason })
        .eq("email", email)
        .select("id")
      if (penaltyError) throw penaltyError
      if (!updated?.length)
        throw new Error("Penalty update matched no subscriber.")

      onCharged(
        `Grąžinimą gavome, tačiau trūksta detalių: ${missing.trim()}. ` +
          `Už jas taikomas €${roundedAmount.toFixed(2)} mokestis – jį galite sumokėti savo paskyroje.`
      )
    } catch (err) {
      console.error("Missing-parts charge failed:", err)
      setError(
        "Could not set the charge. Nothing was changed on the order – try again."
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-amber-700">
        What is missing{" "}
        <span className="opacity-60">(shown to the customer)</span>
      </p>
      <Textarea
        placeholder="e.g. 2× 1×4 dark grey plates, the driver minifigure"
        value={missing}
        onChange={(e) => setMissing(e.target.value)}
        rows={3}
        className="bg-white text-sm text-amber-950"
      />
      <p className="text-xs text-amber-700">Charge (€)</p>
      <Input
        inputMode="decimal"
        placeholder="e.g. 7.50"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        className="bg-white text-amber-950"
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex gap-2">
        <Button
          size="sm"
          className="flex-1"
          disabled={!isValid || busy}
          onClick={handleConfirm}
        >
          {busy ? "Saving…" : "Accept and charge"}
        </Button>
        <Button variant="ghost" size="sm" onClick={onBack} disabled={busy}>
          Back
        </Button>
      </div>
    </div>
  )
}
