import { Link } from "react-router-dom"

import { GIFT_CARD_STEPS } from "../../scripts/seo-shared.mjs"

export function GiftCardGuide() {
  return (
    <section className="bg-paper pb-16">
      <div className="mx-auto max-w-[1320px] px-4 md:px-7">
        <h2 className="heading-display text-d-md text-ink">
          Kaip veikia LEGO® dovana
        </h2>
        <ol className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
          {GIFT_CARD_STEPS.map((step) => (
            <li key={step.title} className="brick-card p-6">
              <h3 className="text-[18px] font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] text-ink/70">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-[70ch] text-[15px] leading-[1.65] text-ink/70">
          Nežinai, ką gavėjas gaus už šią sumą? Palygink{" "}
          <Link to="/prenumerata" className="font-bold underline">
            prenumeratos planus
          </Link>{" "}
          ir peržiūrėk{" "}
          <Link to="/rinkiniai" className="font-bold underline">
            rinkinių katalogą
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
