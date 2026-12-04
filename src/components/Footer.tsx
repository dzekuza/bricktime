import { useState } from "react"
import { Link } from "react-router-dom"
import { Separator } from "@/components/ui/separator"
import { socials } from "@/data/socials"

const footerLinks = {
  Atrask: [
    { label: "Prenumeratos", href: "/prenumerata" },
    { label: "Rinkiniai", href: "/rinkiniai" },
    { label: "Bendruomenė", href: "/bendruomene" },
    { label: "Dovanų kuponas", href: "/dovanu-kuponas" },
  ],
  Pagalba: [
    { label: "D.U.K.", href: "/duk" },
    { label: "Kontaktai", href: "/kontaktai" },
    { label: "Pristatymas", href: "/pristatymas" },
    { label: "Grąžinimai", href: "/grazinimai" },
  ],
  Įmonė: [
    { label: "Apie mus", href: "/apie" },
    { label: "Straipsniai", href: "/straipsniai" },
    { label: "Merch", href: "/merch" },
    { label: "Privatumo politika", href: "/privatumo-politika" },
    { label: "Parduotuvės taisyklės", href: "/parduotuves-taisykles" },
  ],
}

export default function Footer() {
  const [logoFailed, setLogoFailed] = useState(false)

  return (
    <footer className="bg-paper pt-8 pb-16 text-ink">
      <div className="mx-auto max-w-[1320px] px-4 md:px-7">
        {/* Grid */}
        <div className="grid grid-cols-2 gap-12 md:grid-cols-[2fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            {logoFailed ? (
              <span className="font-display text-[28px] leading-none text-ink uppercase">
                Bricktime
              </span>
            ) : (
              <img
                src="/bricktime.svg"
                alt="BRICKTIME"
                width={171}
                height={49}
                className="h-12 w-auto"
                onError={() => setLogoFailed(true)}
              />
            )}
            <p className="mt-4 max-w-none text-[14px] leading-relaxed text-ink/60 md:max-w-[32ch]">
              Pirmoji originalių LEGO® rinkinių prenumerata Lietuvoje. Konstruok
              daugiau, atrask naujus projektus ir mėgaukis LEGO® be didelių
              išlaidų.
            </p>
            <div className="mt-6 flex gap-2.5">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-full border-2 border-ink px-3.5 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h2 className="label-mono mb-4 text-ink/65">{section}</h2>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) =>
                  link.href.startsWith("mailto:") ? (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-[15px] text-ink/70 transition-colors hover:text-ink"
                      >
                        {link.label}
                      </a>
                    </li>
                  ) : (
                    <li key={link.label}>
                      <Link
                        to={link.href}
                        className="text-[15px] text-ink/70 transition-colors hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          ))}
        </div>

        <Separator className="mt-16 mb-6 bg-ink/[.18]" />

        <div className="flex flex-wrap justify-between gap-4 font-mono text-[13px] text-ink/65">
          <span>© 2026 Brick Time MB.</span>
          <span>
            BRICKTIME™ — originalus prekės ženklas · nesusijęs su jokiu žaislų
            gamintoju
          </span>
        </div>
        <p className="mt-3 max-w-[68ch] text-[11px] leading-relaxed text-ink/65">
          LEGO® yra LEGO® įmonių grupės prekių ženklas. „Brick Time“ yra
          nepriklausomas originalių LEGO® rinkinių nuomos paslaugos teikėjas,
          kurio LEGO® įmonių grupė neremia, neįgaliojo ir kitaip nepatvirtino.
          Kiti nurodomi ženklai priklauso atitinkamiems jų savininkams ir
          naudojami tik rinkiniams identifikuoti.
        </p>
        <p className="mt-3 text-[11px] text-ink/65">
          Created by{" "}
          <a
            href="https://www.pidea.lt/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink/65 transition-colors hover:text-ink"
          >
            P.idea
          </a>{" "}
          x{" "}
          <a
            href="https://www.gvozdovic.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink/65 transition-colors hover:text-ink"
          >
            Gvozdovic Studios
          </a>
        </p>
      </div>
    </footer>
  )
}
