import { useContext } from "react"
import { Link, useLocation } from "react-router-dom"
import { BreadcrumbContext } from "@/contexts/BreadcrumbContext"

type Crumb = { label: string; to?: string }

const EXACT: Record<string, Crumb[]> = {
  "/rinkiniai": [{ label: "Rinkiniai" }],
  "/paskyra": [{ label: "Paskyra" }],
  "/bendruomene": [{ label: "Bendruomenė" }],
  "/prenumerata": [{ label: "Prenumeratos" }],
  "/apmokejimas": [{ label: "Apmokėjimas" }],
  "/merch": [{ label: "Merch" }],
  "/dovanu-kuponas": [{ label: "Dovanų kuponai" }],
  "/duk": [{ label: "D.U.K." }],
  "/praleisti-pristabdyti": [{ label: "Pristabdyti" }],
  "/pristatymas": [{ label: "Pristatymas" }],
  "/grazinimai": [{ label: "Grąžinimai" }],
  "/apie": [{ label: "Apie mus" }],
  "/straipsniai": [{ label: "Straipsniai" }],
  "/privatumo-politika": [{ label: "Privatumo politika" }],
  "/parduotuves-taisykles": [{ label: "Parduotuvės taisyklės" }],
  "/nustatyti-slaptazodi": [{ label: "Slaptažodžio atstatymas" }],
}

const PREFIX: Array<{ match: string; parent: Crumb; fallback: string }> = [
  {
    match: "/rinkiniai/",
    parent: { label: "Rinkiniai", to: "/rinkiniai" },
    fallback: "Tema",
  },
  {
    match: "/rinkinys/",
    parent: { label: "Rinkiniai", to: "/rinkiniai" },
    fallback: "Rinkinio detalės",
  },
  {
    match: "/merch/",
    parent: { label: "Merch", to: "/merch" },
    fallback: "Produktas",
  },
  {
    match: "/straipsniai/",
    parent: { label: "Straipsniai", to: "/straipsniai" },
    fallback: "Straipsnis",
  },
  {
    match: "/profilis/",
    parent: { label: "Bendruomenė", to: "/bendruomene" },
    fallback: "Profilis",
  },
]

function getCrumbs(
  pathname: string,
  dynamicLabel: string | null
): Crumb[] | null {
  if (pathname === "/") return null

  const exact = EXACT[pathname]
  if (exact) return exact

  for (const { match, parent, fallback } of PREFIX) {
    if (pathname.startsWith(match)) {
      return [parent, { label: dynamicLabel ?? fallback }]
    }
  }

  return null
}

export default function Breadcrumb() {
  const { pathname } = useLocation()
  const { label: dynamicLabel } = useContext(BreadcrumbContext)

  const crumbs = getCrumbs(pathname, dynamicLabel)
  if (!crumbs) return null

  const all: Crumb[] = [{ label: "Bricktime", to: "/" }, ...crumbs]

  return (
    <div className="mx-auto max-w-[1320px] px-4 md:px-7">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-nowrap items-center gap-2.5 overflow-hidden pb-4 md:py-2.5"
      >
        {all.map((crumb, i) => {
          const isLast = i === all.length - 1
          return (
            <span
              key={i}
              className={`flex items-center gap-2.5 ${isLast ? "min-w-0" : "shrink-0"}`}
            >
              {i > 0 && (
                <span className="font-mono text-[11px] tracking-[.18em] text-ink/65 uppercase select-none">
                  /
                </span>
              )}
              {isLast || !crumb.to ? (
                <span
                  className={`truncate font-mono text-[11px] tracking-[.18em] uppercase ${isLast ? "font-bold text-ink" : "text-ink/65"}`}
                >
                  {crumb.label}
                </span>
              ) : (
                <Link
                  to={crumb.to}
                  className="font-mono text-[11px] tracking-[.18em] text-ink/65 uppercase transition-colors hover:text-ink"
                >
                  {crumb.label}
                </Link>
              )}
            </span>
          )
        })}
      </nav>
    </div>
  )
}
