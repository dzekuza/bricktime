import { Link } from "react-router-dom"

import { Checkbox } from "@/components/ui/checkbox"

interface NewsletterOptInProps {
  id: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function NewsletterOptIn({
  id,
  checked,
  onCheckedChange,
}: NewsletterOptInProps) {
  return (
    <div className="flex items-start gap-2.5 font-mono text-[11px] leading-[1.5] text-ink/60">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
      />
      <span>
        <label htmlFor={id} className="cursor-pointer">
          Noriu gauti BRICKTIME naujienlaiškį apie naujus rinkinius ir
          pasiūlymus. Atsisakyti galėsi bet kada.{" "}
        </label>
        <Link
          to="/privatumo-politika"
          className="font-semibold text-ink underline underline-offset-2 hover:text-brand-orange"
        >
          Privatumo politika
        </Link>
      </span>
    </div>
  )
}
