import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { THEMES, themePath } from "../../scripts/seo-shared.mjs"

const COPY = {
  heading: "LEGO® nuoma vaikams ir suaugusiems",
  body: "Nuo LEGO® City rinkinių vaikams iki Technic™ ir Icons modelių suaugusiems. Išsirink temą ir rask rinkinį, kurį norisi sukonstruoti.",
  giftHeading: "LEGO® dovana",
  giftBody:
    "Nežinai, kurį rinkinį padovanoti? Dovanų kuponas leidžia išsirinkti patiems.",
  giftCta: "LEGO® dovanų kuponas →",
}

function ThemeLinks() {
  return (
    <ul className="mt-6 flex flex-wrap gap-3">
      {THEMES.map((theme) => (
        <li key={theme.slug}>
          <Button
            asChild
            variant="outline"
            className="brick-hover-sm rounded-full border-2 border-ink bg-paper font-bold text-ink hover:bg-paper hover:text-ink"
          >
            <Link to={themePath(theme)}>{theme.label}</Link>
          </Button>
        </li>
      ))}
    </ul>
  )
}

function GiftBlock() {
  return (
    <div className="brick-card flex flex-col items-start justify-between gap-6 bg-brand-yellow p-6 md:p-9 lg:col-span-5">
      <div>
        <h2 className="heading-display text-d-sm text-ink">
          {COPY.giftHeading}
        </h2>
        <p className="mt-3 text-[16px] leading-[1.65] text-ink">
          {COPY.giftBody}
        </p>
      </div>
      <Button
        asChild
        size="lg"
        className="brick-hover-sm rounded-full border-2 border-ink bg-ink font-bold text-paper hover:bg-ink"
      >
        <Link to="/dovanu-kuponas">{COPY.giftCta}</Link>
      </Button>
    </div>
  )
}

export function RentalLinks() {
  return (
    <section className="bg-paper pt-10 md:pt-20">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-4 px-4 md:px-7 lg:grid-cols-12">
        <div className="brick-card bg-paper p-6 md:p-9 lg:col-span-7">
          <h2 className="heading-display text-d-sm text-ink">{COPY.heading}</h2>
          <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.65] text-ink/70">
            {COPY.body}
          </p>
          <ThemeLinks />
        </div>
        <GiftBlock />
      </div>
    </section>
  )
}
