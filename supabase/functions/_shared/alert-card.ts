// Renders an admin alert as a PNG card in the storefront's brick style, for
// Telegram's sendPhoto. satori lays the card out as SVG and resvg rasterizes
// it; both run in the edge runtime, so no outside image service sees the
// member's details. Fonts are the storefront's own, fetched once per instance.

import satori from "npm:satori@0.12.2"
import { initWasm, Resvg } from "npm:@resvg/resvg-wasm@2.6.2"

export type AlertCard = {
  accent: AlertAccent
  eyebrow: string
  hero: string
  subtitle?: string
  facts?: { label: string; value: string }[]
  at?: Date
}

// The storefront's brand tokens (src/index.css); edge functions can't read the
// CSS, so the values are repeated here.
const COLORS = {
  ink: "#001B21",
  paper: "#FFFFFF",
  cream: "#F5F1EB",
  indigo: "#5C4ADE",
  sky: "#4DA2FF",
  mint: "#5DDB9C",
  orange: "#FB4903",
  pink: "#FFAEE7",
  yellow: "#FFD731",
} as const

export type AlertAccent = Exclude<
  keyof typeof COLORS,
  "ink" | "paper" | "cream"
>

const WIDTH = 1200
const HEIGHT = 675
const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@resvg/resvg-wasm@2.6.2/index_bg.wasm"
const FONT_FILES = {
  display: "fonts/BricolageGrotesque-ExtraBold.ttf",
  sans: "fonts/SpaceGrotesk-Regular.ttf",
  sansBold: "fonts/SpaceGrotesk-Bold.ttf",
  mono: "fonts/JetBrainsMono-Bold.ttf",
}

type Fonts = Record<keyof typeof FONT_FILES, ArrayBuffer>

let assets: Promise<Fonts> | null = null

// One load per warm instance. A failed load is forgotten so the next alert
// tries again instead of every later card failing on a cached rejection.
function loadAssets(): Promise<Fonts> {
  if (!assets) {
    const site = (
      Deno.env.get("SITE_URL") ?? "https://www.bricktime.lt"
    ).replace(/\/+$/, "")
    const fetchFont = async (path: string) => {
      const res = await fetch(`${site}/${path}`)
      if (!res.ok) throw new Error(`Font ${path}: ${res.status}`)
      return await res.arrayBuffer()
    }
    assets = (async () => {
      const [, display, sans, sansBold, mono] = await Promise.all([
        initWasm(fetch(WASM_URL)),
        fetchFont(FONT_FILES.display),
        fetchFont(FONT_FILES.sans),
        fetchFont(FONT_FILES.sansBold),
        fetchFont(FONT_FILES.mono),
      ])
      return { display, sans, sansBold, mono }
    })().catch((error) => {
      assets = null
      throw error
    })
  }
  return assets
}

type Style = Record<string, string | number>
type Node = { type: string; props: { style: Style; children?: unknown } }

const el = (style: Style, children?: unknown): Node => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
})

// The hero shrinks with its length so it fits the panel's text width; past the
// smallest size it wraps onto a second line (break-all, since an email has no
// spaces to break at). 0.6 em is a generous average glyph width for the font.
const HERO_TEXT_WIDTH = 990
const heroSize = (text: string) =>
  Math.max(52, Math.min(150, Math.floor(HERO_TEXT_WIDTH / (text.length * 0.6))))

const formatAt = (at: Date) =>
  new Intl.DateTimeFormat("lt-LT", {
    timeZone: "Europe/Vilnius",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(at)

const studs = (color: string) =>
  el(
    { gap: 14 },
    [0, 1, 2, 3].map(() =>
      el({
        width: 30,
        height: 30,
        borderRadius: 15,
        background: color,
        border: `4px solid ${COLORS.ink}`,
      })
    )
  )

function layout(card: AlertCard): Node {
  const accent = COLORS[card.accent]
  const facts = (card.facts ?? []).slice(0, 3)

  const header = el({ justifyContent: "space-between", alignItems: "center" }, [
    el(
      {
        background: COLORS.ink,
        color: COLORS.paper,
        fontFamily: "Mono",
        fontSize: 22,
        letterSpacing: 4,
        textTransform: "uppercase",
        padding: "12px 22px",
        borderRadius: 999,
      },
      card.eyebrow
    ),
    studs(accent),
  ])

  const hero = el(
    {
      flexDirection: "column",
      gap: 14,
      marginTop: 36,
    },
    [
      el(
        {
          fontFamily: "Display",
          fontSize: heroSize(card.hero),
          wordBreak: /\s/.test(card.hero) ? "normal" : "break-all",
          lineHeight: 0.95,
          letterSpacing: -2,
          color: COLORS.ink,
        },
        card.hero
      ),
      ...(card.subtitle
        ? [
            el(
              {
                fontFamily: "SansBold",
                fontSize: 36,
                color: COLORS.ink,
                opacity: 0.75,
              },
              card.subtitle
            ),
          ]
        : []),
    ]
  )

  const factsRow = facts.length
    ? el(
        { gap: 18, marginTop: "auto" },
        facts.map((fact) =>
          el(
            {
              flexDirection: "column",
              gap: 6,
              flex: 1,
              background: COLORS.cream,
              border: `4px solid ${COLORS.ink}`,
              borderRadius: 24,
              padding: "16px 22px",
            },
            [
              el(
                {
                  fontFamily: "Mono",
                  fontSize: 18,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  color: COLORS.ink,
                  opacity: 0.55,
                },
                fact.label
              ),
              el(
                { fontFamily: "SansBold", fontSize: 32, color: COLORS.ink },
                fact.value
              ),
            ]
          )
        )
      )
    : el({ marginTop: "auto" })

  const footer = el(
    {
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 26,
      fontFamily: "Mono",
      fontSize: 20,
      letterSpacing: 3,
      color: COLORS.ink,
      opacity: 0.55,
    },
    [el({}, "BRICKTIME"), el({}, formatAt(card.at ?? new Date()))]
  )

  return el(
    {
      width: WIDTH,
      height: HEIGHT,
      background: accent,
      padding: 44,
    },
    [
      el(
        {
          flexDirection: "column",
          flex: 1,
          background: COLORS.paper,
          border: `6px solid ${COLORS.ink}`,
          borderRadius: 40,
          boxShadow: `14px 14px 0 ${COLORS.ink}`,
          padding: "40px 52px 32px",
          marginRight: 14,
          marginBottom: 14,
          fontFamily: "Sans",
        },
        [header, hero, factsRow, footer]
      ),
    ]
  )
}

export async function renderAlertCard(card: AlertCard): Promise<Uint8Array> {
  const fonts = await loadAssets()
  const svg = await satori(
    layout(card) as unknown as Parameters<typeof satori>[0],
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: "Display", data: fonts.display, weight: 800, style: "normal" },
        { name: "Sans", data: fonts.sans, weight: 400, style: "normal" },
        {
          name: "SansBold",
          data: fonts.sansBold,
          weight: 700,
          style: "normal",
        },
        { name: "Mono", data: fonts.mono, weight: 700, style: "normal" },
      ],
    }
  )
  return new Resvg(svg).render().asPng()
}
