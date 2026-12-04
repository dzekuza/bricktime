// Runs after `vite build`. The app is a client-rendered SPA, so crawlers that do not run
// JS (AI bots, link unfurlers) only ever see index.html. This writes one HTML file per
// public route with the right title/description/canonical/OG tags and crawlable fallback
// text, generates sitemap.xml, and emits a 404.html so unknown URLs get a real 404 status.
// Copy and structured data shared with the app live in seo-shared.mjs; the other
// titles/descriptions mirror the <Seo> props in src/pages — keep them in sync.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  SITE_NAME,
  SITE_URL,
  STATIC_SEO,
  GIFT_CARD_STEPS,
  THEMES,
  aboutAnswers,
  breadcrumbSchema,
  collapseText,
  faqSchema,
  formatTitle,
  graph,
  isInTheme,
  itemListSchema,
  organizationSchema,
  plansDescription,
  plansSchema,
  productMetaDescription,
  productPath,
  productSchema,
  themePath,
  websiteSchema,
} from "./seo-shared.mjs"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const DIST = path.join(ROOT, "dist")
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`

const STATIC_ROUTES = [
  {
    path: "/",
    heading: "Brick Time – LEGO® rinkinių prenumerata",
    ...STATIC_SEO["/"],
    priority: "1.0",
  },
  {
    path: "/rinkiniai",
    heading: "LEGO® rinkinių katalogas",
    ...STATIC_SEO["/rinkiniai"],
    priority: "0.9",
  },
  {
    path: "/prenumerata",
    heading: "LEGO® prenumeratos planai",
    ...STATIC_SEO["/prenumerata"],
    priority: "0.9",
  },
  {
    path: "/apie",
    heading: "Apie Brick Time",
    ...STATIC_SEO["/apie"],
    priority: "0.6",
  },
  {
    path: "/duk",
    heading: "D.U.K.",
    ...STATIC_SEO["/duk"],
    priority: "0.7",
  },
  {
    path: "/pristatymas",
    title: "Pristatymas",
    description:
      "Brick Time rūpinasi, kad LEGO® rinkinių pristatymas būtų kuo sklandesnis. Čia rasi svarbiausią informaciją apie pristatymo būdus, terminus ir tai, ko tikėtis po užsakymo.",
    priority: "0.6",
  },
  {
    path: "/grazinimai",
    title: "Grąžinimai",
    description:
      "Baigei konstruoti? Laikas kitam rinkiniui. Grąžinimo procesas paprastas ir greitas. Čia sužinosi, kaip inicijuoti grąžinimą ir kada galėsi išsirinkti kitą LEGO® rinkinį.",
    priority: "0.6",
  },
  {
    path: "/praleisti-pristabdyti",
    title: "Praleisti / pristabdyti",
    description:
      "Kartais statybos ritmas sulėtėja. Šiame puslapyje aiškiai aprašyta, kada gali praleisti mėnesį, kaip veikia pristabdymas ir kas nutinka tavo prenumeratai tuo metu.",
    priority: "0.5",
  },
  {
    path: "/dovanu-kuponas",
    heading: "LEGO® dovana: dovanų kuponas",
    ...STATIC_SEO["/dovanu-kuponas"],
    priority: "0.5",
  },
  {
    path: "/merch",
    title: "Merch",
    description:
      "Brick Time apranga – džemperiai ir marškinėliai LEGO® fanams.",
    priority: "0.5",
  },
  {
    path: "/straipsniai",
    title: "Straipsniai",
    description:
      "Brick Time tinklaraštis – patarimai, kaip rinktis LEGO® rinkinius, konstravimo idėjos ir naujienos apie prenumeratą.",
    priority: "0.6",
  },
  {
    path: "/bendruomene",
    title: "Bendruomenė",
    description:
      "Prisijunk prie Brick Time bendruomenės – dalinkis savo LEGO® statiniais, sek naujausius numerius ir rink pasiekimus.",
    priority: "0.4",
  },
  {
    path: "/kontaktai",
    title: "Kontaktai",
    description:
      "Susisiek su Brick Time komanda el. paštu, telefonu ar socialiniuose tinkluose – atsakysime kuo greičiau.",
    priority: "0.4",
  },
  {
    path: "/privatumo-politika",
    title: "Privatumo politika",
    description:
      "Brick Time privatumo politika – kaip tvarkome tavo asmens duomenis naudojantis mūsų LEGO® rinkinių prenumeratos paslauga.",
    priority: "0.3",
  },
  {
    path: "/parduotuves-taisykles",
    title: "Parduotuvės taisyklės",
    description:
      "Brick Time elektroninės parduotuvės naudojimosi ir prenumeratos užsakymo taisyklės.",
    priority: "0.3",
  },
]

const NAV_LINKS = [
  ["/rinkiniai", "Katalogas"],
  ["/prenumerata", "Prenumeratos planai"],
  ["/duk", "D.U.K."],
  ["/pristatymas", "Pristatymas"],
  ["/grazinimai", "Grąžinimai"],
  ["/apie", "Apie mus"],
  ["/straipsniai", "Straipsniai"],
]

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")

const truncate = (value, max) => {
  const text = collapseText(value)
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

function buildHead({
  title,
  description,
  urlPath,
  image,
  noindex,
  jsonLd,
  ogType = "website",
}) {
  const url = `${SITE_URL}${urlPath}`
  const fullTitle = formatTitle(title)
  const t = escapeHtml(fullTitle)
  const d = escapeHtml(description)
  return [
    `<title>${t}</title>`,
    `<meta data-prerender="true" name="description" content="${d}" />`,
    `<link data-prerender="true" rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta data-prerender="true" name="robots" content="${noindex ? "noindex, nofollow" : "index, follow"}" />`,
    `<meta data-prerender="true" property="og:type" content="${ogType}" />`,
    `<meta data-prerender="true" property="og:site_name" content="${SITE_NAME}" />`,
    `<meta data-prerender="true" property="og:title" content="${t}" />`,
    `<meta data-prerender="true" property="og:description" content="${d}" />`,
    `<meta data-prerender="true" property="og:url" content="${escapeHtml(url)}" />`,
    `<meta data-prerender="true" property="og:image" content="${escapeHtml(image)}" />`,
    `<meta data-prerender="true" name="twitter:card" content="summary_large_image" />`,
    `<meta data-prerender="true" name="twitter:title" content="${t}" />`,
    `<meta data-prerender="true" name="twitter:description" content="${d}" />`,
    `<meta data-prerender="true" name="twitter:image" content="${escapeHtml(image)}" />`,
    ...(jsonLd
      ? [
          // "<" is escaped so a title like "</script>" cannot break out of the tag.
          `<script data-prerender="true" type="application/ld+json">${JSON.stringify(jsonLd).replaceAll("<", "\\u003c")}</script>`,
        ]
      : []),
  ].join("\n    ")
}

const paragraph = (text) => `<p>${escapeHtml(text)}</p>`

const linkList = (links) =>
  `<ul>${links
    .map(
      ([href, label]) =>
        `<li><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`
    )
    .join("")}</ul>`

const section = (title, html) =>
  html ? `<section><h2>${escapeHtml(title)}</h2>${html}</section>` : ""

const answerList = (items) =>
  items.map(({ q, a }) => `<h3>${escapeHtml(q)}</h3>${paragraph(a)}`).join("")

const setLinks = (products) =>
  products.length > 0
    ? linkList(products.map((p) => [productPath(p), p.title]))
    : ""

const themeLinks = () =>
  linkList(THEMES.map((theme) => [themePath(theme), theme.title]))

// Database text may carry markup; keep its line breaks as paragraphs.
const textBlocks = (value) =>
  String(value ?? "")
    .replace(/<\/(p|h[1-6]|li)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map(paragraph)
    .join("")

// `body` is trusted markup built from the escaping helpers above.
function buildFallback({ heading, description, body = "" }) {
  return `<noscript><main><h1>${escapeHtml(heading)}</h1>${paragraph(description)}${body}<nav>${linkList(NAV_LINKS)}</nav></main></noscript>`
}

function renderPage(template, page) {
  // The shared template ships a default <title> + description; swap them for the page's own.
  const withoutDefaults = template
    .replace(/<[^>]*data-prerender="true"[^>]*>\s*/g, "")
    .replace(/<noscript><main>[\s\S]*?<\/main><\/noscript>\s*/, "")
    .replace(/<title>[\s\S]*?<\/title>\s*/, "")
    .replace(/<meta name="description"[^>]*>\s*/, "")
  const withHead = withoutDefaults.replace(
    "</head>",
    () => `  ${buildHead(page)}\n  </head>`
  )
  return withHead.replace(
    '<div id="root"></div>',
    // A function, so "$" in database text is never read as a replace pattern.
    () => `<div id="root"></div>\n    ${buildFallback(page)}`
  )
}

async function writePage(template, page) {
  // Slugs come from the database. "." and ".." segments could still land on
  // another page inside dist/ (e.g. /rinkinys/../index.html), so reject them
  // before joining, and never write outside dist/ whatever they hold.
  const segments = page.urlPath.split("/")
  if (segments.some((segment) => segment === "." || segment === "..")) {
    throw new Error(`[seo] refusing a dot segment in ${page.urlPath}`)
  }
  const dir = path.join(DIST, page.urlPath)
  if (!dir.startsWith(DIST + path.sep)) {
    throw new Error(`[seo] refusing to write outside dist: ${page.urlPath}`)
  }
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, "index.html"), renderPage(template, page))
}

// With isStrict, a failed request (not missing credentials) stops the build, so
// a deploy never replaces existing pages and sitemap entries with an empty set.
async function fetchRows(table, query, { isStrict = false } = {}) {
  const baseUrl = process.env.VITE_SUPABASE_URL
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY
  if (!baseUrl || !anonKey) {
    console.warn(`[seo] VITE_SUPABASE_* not set, skipping ${table} pages`)
    return []
  }
  try {
    const res = await fetch(`${baseUrl}/rest/v1/${table}?${query}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (error) {
    if (isStrict)
      throw new Error(`[seo] could not load ${table}: ${error.message}`)
    // A failed fetch must not break the deploy; the SPA still serves these URLs.
    console.warn(`[seo] could not load ${table}: ${error.message}`)
    return []
  }
}

async function main() {
  const template = await readFile(path.join(DIST, "index.html"), "utf8")
  // The shell for client-only routes. index.html becomes the homepage below, so
  // rewrites must not point there or every such URL claims its canonical.
  // Marked data-prerender so the app drops the default description on mount.
  await writeFile(
    path.join(DIST, "spa.html"),
    template.replace(
      '<meta name="description"',
      '<meta data-prerender="true" name="description"'
    )
  )

  const faqs = (
    await fetchRows("faq_items", "select=question,answer&order=sort_order")
  ).map((faq) => ({ q: faq.question, a: faq.answer }))

  const plans = await fetchRows(
    "plans",
    "select=id,name,price,credits&active=eq.true&order=sort_order"
  )
  const planNames = new Map(plans.map((plan) => [plan.id, plan.name]))

  const now = Date.now()
  const allProducts = await fetchRows(
    "products",
    "select=id,slug,title,description,category,bricks,min_age,allowed_tiers,image_url,gallery,story,faq,release_date,updated_at&order=id.desc"
  )
  // The archive hides drops whose release_date is still in the future; do the same here
  // so the sitemap and prerendered pages never advertise an unreleased set.
  const products = allProducts.filter(
    (product) =>
      !product.release_date || new Date(product.release_date).getTime() <= now
  )

  // Approved member reviews, the same ones the set page shows.
  const reviews = await fetchRows(
    "product_reviews",
    "select=product_id,rating&approved=eq.true&limit=10000"
  )
  const ratings = new Map()
  for (const review of reviews) {
    const entry = ratings.get(review.product_id) ?? { sum: 0, count: 0 }
    ratings.set(review.product_id, {
      sum: entry.sum + review.rating,
      count: entry.count + 1,
    })
  }

  const planList = plans.length
    ? `<ul>${plans
        .map(
          (plan) =>
            `<li>${escapeHtml(plan.name)}: €${escapeHtml(plan.price)} per mėnesį${plan.credits > 0 ? `, ${escapeHtml(plan.credits)} Briksių` : ", rinkinį parenka Brick Time"}</li>`
        )
        .join("")}</ul>`
    : ""

  const answers = aboutAnswers(plans)

  // Extra head data and crawlable copy for the static routes that have some.
  const staticExtras = {
    "/": {
      jsonLd: graph(organizationSchema, websiteSchema),
      body:
        section("Prenumeratos planai", planList) +
        section("Rinkinių temos", themeLinks()) +
        section("Naujausi rinkiniai", setLinks(products.slice(0, 12))),
    },
    "/rinkiniai": {
      jsonLd: graph(
        breadcrumbSchema([["Rinkiniai", "/rinkiniai"]]),
        products.length > 0 ? itemListSchema(products) : undefined
      ),
      body:
        section("Rinkinių temos", themeLinks()) +
        section("Visi rinkiniai", setLinks(products)),
    },
    "/prenumerata": {
      description: plansDescription(plans),
      jsonLd:
        plans.length > 0
          ? graph(
              plansSchema(plans),
              breadcrumbSchema([["Prenumeratos", "/prenumerata"]])
            )
          : undefined,
      body: section("Planai ir kainos", planList) + answerList(answers),
    },
    "/apie": {
      jsonLd: graph(
        breadcrumbSchema([["Apie mus", "/apie"]]),
        faqSchema(answers)
      ),
      body: section("LEGO® nuoma trumpai", answerList(answers)),
    },
    "/dovanu-kuponas": {
      jsonLd: graph(breadcrumbSchema([["Dovanų kuponai", "/dovanu-kuponas"]])),
      body:
        section(
          "Kaip veikia LEGO® dovana",
          GIFT_CARD_STEPS.map(
            (step) =>
              `<h3>${escapeHtml(step.title)}</h3>${paragraph(step.body)}`
          ).join("")
        ) + section("Prenumeratos planai", planList),
    },
    "/duk": {
      jsonLd: faqs.length > 0 ? graph(faqSchema(faqs)) : undefined,
      body: answerList(faqs),
    },
  }

  for (const route of STATIC_ROUTES) {
    await writePage(template, {
      heading: route.heading ?? route.title,
      title: route.title,
      description: route.description,
      urlPath: route.path,
      image: DEFAULT_IMAGE,
      ...staticExtras[route.path],
    })
  }

  for (const theme of THEMES) {
    const themed = products.filter((product) => isInTheme(theme, product))
    await writePage(template, {
      heading: theme.title,
      title: theme.title,
      description: theme.description,
      urlPath: themePath(theme),
      image: DEFAULT_IMAGE,
      jsonLd: graph(
        breadcrumbSchema([
          ["Rinkiniai", "/rinkiniai"],
          [theme.label, themePath(theme)],
        ]),
        themed.length > 0 ? itemListSchema(themed) : undefined
      ),
      body:
        theme.intro.map(paragraph).join("") +
        section("Rinkiniai", setLinks(themed)) +
        section("Kitos temos", themeLinks()),
    })
  }

  for (const product of products) {
    const images = [product.image_url, ...(product.gallery ?? [])].filter(
      (url) => typeof url === "string" && url.startsWith("http")
    )
    const rating = ratings.get(product.id)
    const facts = [
      product.bricks ? `Detalių skaičius: ${product.bricks}` : null,
      product.min_age ? `Rekomenduojamas amžius: ${product.min_age}+` : null,
      product.category ? `Tema: ${product.category}` : null,
      product.allowed_tiers?.length
        ? `Prenumeratos: ${product.allowed_tiers
            .map((id) => planNames.get(id))
            .filter(Boolean)
            .join(", ")}`
        : null,
    ].filter(Boolean)
    // Same category first, so the links stay topical.
    const related = [
      ...products.filter((p) => p.category === product.category),
      ...products.filter((p) => p.category !== product.category),
    ]
      .filter((p) => p.id !== product.id)
      .slice(0, 6)
    await writePage(template, {
      heading: product.title,
      title: product.title,
      description: productMetaDescription(product),
      urlPath: productPath(product),
      image: images[0] ?? DEFAULT_IMAGE,
      // Mirrors what <Drop> renders client-side.
      jsonLd: graph(
        productSchema({
          product,
          images,
          rating: rating && {
            average: rating.sum / rating.count,
            count: rating.count,
          },
        }),
        breadcrumbSchema([
          ["Rinkiniai", "/rinkiniai"],
          [product.title, productPath(product)],
        ])
      ),
      body:
        textBlocks(product.description) +
        // The story and questions the set page shows under the description.
        (product.story?.headline
          ? section(
              product.story.headline,
              (product.story.body ?? []).map(textBlocks).join("")
            )
          : "") +
        section("Klausimai apie rinkinį", answerList(product.faq ?? [])) +
        section("Kaip veikia nuoma", answerList(answers.slice(2, 5))) +
        section(
          "Apie rinkinį",
          `<ul>${facts.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`
        ) +
        section("Gali patikti", setLinks(related)) +
        section("Rinkinių temos", themeLinks()),
    })
  }

  const merch = await fetchRows(
    "merch_items",
    "select=slug,name,description,image_url&status=in.(active,coming-soon)&order=sort_order"
  )
  for (const item of merch) {
    await writePage(template, {
      heading: item.name,
      title: item.name,
      description: truncate(
        item.description || "Brick Time apranga LEGO® fanams.",
        200
      ),
      urlPath: `/merch/${item.slug}`,
      image: item.image_url?.startsWith("http")
        ? item.image_url
        : DEFAULT_IMAGE,
    })
  }

  const articles = await fetchRows(
    "articles",
    "select=slug,title,excerpt,body,meta_title,meta_description,cover_image_url,published_at,updated_at&order=published_at.desc",
    { isStrict: true }
  )
  // Mirrors the articles_slug_format constraint; a slug like "../rinkiniai"
  // would otherwise overwrite another page's prerender.
  const safeArticles = articles.filter((article) => {
    const isSafe = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(article.slug)
    if (!isSafe)
      console.warn(`[seo] skipping article with unsafe slug: ${article.slug}`)
    return isSafe
  })
  for (const article of safeArticles) {
    const description = truncate(
      article.meta_description ||
        article.excerpt ||
        "Brick Time tinklaraščio straipsnis.",
      200
    )
    const urlPath = `/straipsniai/${article.slug}`
    const image = article.cover_image_url?.startsWith("http")
      ? article.cover_image_url
      : DEFAULT_IMAGE
    await writePage(template, {
      heading: article.title,
      title: article.meta_title || article.title,
      description,
      urlPath,
      image,
      ogType: "article",
      body: textBlocks(article.body),
      // Mirrors the BlogPosting schema <Article> renders client-side.
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: article.title,
        description,
        image,
        datePublished: article.published_at ?? undefined,
        dateModified: article.updated_at,
        mainEntityOfPage: `${SITE_URL}${urlPath}`,
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME },
      },
    })
  }

  const urls = [
    ...STATIC_ROUTES.map((r) => ({ loc: r.path, priority: r.priority })),
    ...THEMES.map((t) => ({ loc: themePath(t), priority: "0.8" })),
    ...products.map((p) => ({
      loc: productPath(p),
      priority: "0.7",
      lastmod: p.updated_at,
    })),
    ...merch.map((m) => ({ loc: `/merch/${m.slug}`, priority: "0.4" })),
    ...safeArticles.map((a) => ({
      loc: `/straipsniai/${a.slug}`,
      priority: "0.6",
      lastmod: a.updated_at,
    })),
  ]
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => {
      const lastmod = u.lastmod
        ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>`
        : ""
      return `  <url><loc>${escapeHtml(SITE_URL + u.loc)}</loc>${lastmod}<priority>${u.priority}</priority></url>`
    }),
    "</urlset>",
    "",
  ].join("\n")
  await writeFile(path.join(DIST, "sitemap.xml"), sitemap)

  // Vercel serves dist/404.html with a real 404 status for any URL no file or rewrite matches.
  await writeFile(
    path.join(DIST, "404.html"),
    renderPage(template, {
      heading: "Puslapis nerastas",
      title: "Puslapis nerastas",
      description: "Šis puslapis neegzistuoja arba buvo perkeltas.",
      urlPath: "/404",
      image: DEFAULT_IMAGE,
      noindex: true,
    })
  )

  console.log(
    `[seo] wrote ${STATIC_ROUTES.length} static, ${THEMES.length} theme, ${products.length} product, ${merch.length} merch, ${safeArticles.length} article pages + sitemap + 404`
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
