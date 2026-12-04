// SEO copy and structured data shared by the app (<Seo>) and the build-time
// prerender (postbuild-seo.mjs), so the two cannot drift. Types: seo-shared.d.mts.

export const SITE_URL = "https://www.bricktime.lt"
export const SITE_NAME = "Brick Time"

export const SOCIAL_URLS = [
  "https://www.facebook.com/profile.php?id=61589940441540",
  "https://www.instagram.com/bricktime.lt",
  "https://www.tiktok.com/@bricktime.lt",
]

export function formatTitle(title) {
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
}

export const STATIC_SEO = {
  "/": {
    title: "Brick Time – LEGO® rinkinių prenumerata ir nuoma",
    description:
      "Prenumeruok LEGO® rinkinius pagal savo biudžetą, laikyk kiek nori ir keisk į naujus, kai atsibosta. Pristatymas visoje Lietuvoje.",
  },
  "/rinkiniai": {
    title: "LEGO® rinkinių nuoma: visas katalogas",
    description:
      "Naršyk LEGO® rinkinių nuomos katalogą: filtruok pagal temą, prenumeratos planą ir amžių, rinkis rinkinius pagal savo Briksių biudžetą.",
  },
  "/prenumerata": {
    title: "LEGO® prenumeratos planai ir kainos",
    description:
      "LEGO® rinkinių prenumeratos planai: palygink kainas, rinkinių dydį ir Briksių biudžetą ir išsirink sau tinkamą.",
  },
  "/apie": {
    title: "Apie mus: LEGO® rinkinių nuoma Lietuvoje",
    description:
      "Kas yra Brick Time, kaip veikia LEGO® rinkinių nuoma, kiek ji kainuoja, kaip rinkiniai pristatomi ir grąžinami. Trumpi atsakymai.",
  },
  "/duk": {
    title: "D.U.K. apie LEGO® rinkinių nuomą",
    description:
      "Atsakymai apie LEGO® rinkinių nuomą su Brick Time: prenumeratos, Briksiai, pristatymas, grąžinimas ir trūkstamos detalės.",
  },
  "/dovanu-kuponas": {
    title: "LEGO® dovana: prenumeratos dovanų kuponas",
    description:
      "Ieškai LEGO® dovanos? Dovanų kuponas nuo €20 iki €200 tinka prenumeratai ar atributikai, atsiunčiamas el. paštu ir galioja 1 metus.",
  },
}

export function plansDescription(plans) {
  const prices = (plans ?? []).map((p) => Number(p.price)).filter((n) => n > 0)
  if (prices.length === 0) return STATIC_SEO["/prenumerata"].description
  return `LEGO® rinkinių prenumerata nuo €${Math.min(...prices)} per mėnesį: palygink planus, rinkinių dydį ir Briksių biudžetą ir išsirink sau tinkamą.`
}

const PRODUCT_HOOK = "Išsinuomok su Brick Time."
const DESCRIPTION_MAX = 155

export const collapseText = (value) =>
  String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim()

/** A set's meta description: the start of its own copy plus a rental hook. */
export function productMetaDescription({ title, description }) {
  const text = collapseText(description)
  if (text.length < 40) {
    return `${collapseText(title)} – LEGO® rinkinio nuoma su Brick Time prenumerata, pristatymas visoje Lietuvoje.`
  }
  const room = DESCRIPTION_MAX - PRODUCT_HOOK.length - 1
  if (text.length <= room) return `${text} ${PRODUCT_HOOK}`
  const slice = text.slice(0, room)
  const sentenceEnd = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? ")
  )
  if (sentenceEnd >= 60) {
    return `${slice.slice(0, sentenceEnd + 1)} ${PRODUCT_HOOK}`
  }
  const words = slice
    .slice(0, slice.lastIndexOf(" "))
    .replace(/[\s,;:–-]+$/, "")
  return `${words}… ${PRODUCT_HOOK}`
}

export const THEMES = [
  {
    slug: "technic",
    label: "Technic™",
    category: "TECHNIC™",
    title: "LEGO® Technic™ rinkinių nuoma",
    description:
      "LEGO® Technic™ nuoma su prenumerata: automobiliai su veikiančiais mechanizmais, technika ir motociklai. Konstruok, grąžink, rinkis kitą.",
    intro: [
      "Technic™ rinkiniuose įdomiausia yra mechanika: pavarų dėžės, vairavimas, pakaba ir stūmokliai, kurie juda pasukus ratus. Sukonstravai ir išbandei, o didelis modelis po to dažniausiai tik užima lentyną.",
      "Su Brick Time Technic™ rinkinį gali išsinuomoti: pasirenki prenumeratą, išsirenki modelį, kuris telpa į tavo planą, ir laikai jį, kol prenumerata aktyvi. Baigęs grąžini per paštomatą arba kurjerį.",
    ],
  },
  {
    slug: "icons",
    label: "Icons",
    category: "ICONS",
    title: "LEGO® Icons rinkinių nuoma suaugusiems",
    description:
      "LEGO® Icons nuoma: dideli suaugusiems skirti modeliai nuo klasikinių automobilių iki Eifelio bokšto. Konstruok ir grąžink, kai baigsi.",
    intro: [
      "Icons serija skirta suaugusiems: detalūs modeliai, prie kurių maloniai praleidi ne vieną vakarą. Čia rasi ir klasikinių automobilių, ir architektūros ar dekoro projektų.",
      "Nuomojantis nereikia sukti galvos, kur pastatyti dar vieną didelį modelį. Pasikonstruoji, pasidžiauki, grąžini ir renkiesi kitą pagal savo prenumeratos sąlygas.",
    ],
  },
  {
    slug: "harry-potter",
    label: "Harry Potter™",
    category: "HARRY POTTER™",
    title: "LEGO® Harry Potter™ rinkinių nuoma",
    description:
      "LEGO® Harry Potter™ nuoma su prenumerata: Hogvartso pilis, Gringoto bankas ir mažesni burtų pasaulio rinkiniai. Pristatymas Lietuvoje.",
    intro: [
      "Nuo mažų burtų pasaulio scenų iki didžiausių pilies ir banko modelių. Harry Potter™ rinkiniai tinka tiek vakarui su vaikais, tiek ilgam suaugusio statytojo projektui.",
      "Išsirink rinkinį, kuris priklauso tavo prenumeratai. Gausi originalų LEGO® rinkinį su spausdinta instrukcija, o baigęs jį grąžinsi tuo pačiu būdu, kuriuo gavai.",
    ],
  },
  {
    slug: "city",
    label: "City",
    category: "CITY",
    title: "LEGO® City rinkinių nuoma vaikams",
    description:
      "LEGO® City nuoma vaikams: traukiniai, tramvajai, oro uostas ir miesto technika. Pažaidė, grąžinot, išsirinkot naują rinkinį.",
    intro: [
      "City rinkiniai puikiai tinka vaikams, kuriems po konstravimo norisi žaisti: transportas, tarnybos ir miesto gyvenimas su minifigūrėlėmis.",
      "Kai žaidimas atsibosta, rinkinio nereikia dėti į dėžę po lova. Jį grąžini ir pagal savo prenumeratos sąlygas išsirenki kitą. Prieš grąžinant detales reikia sudėti į maišelius.",
    ],
  },
  {
    slug: "creator",
    label: "Creator™ 3in1",
    category: "CREATOR™",
    title: "LEGO® Creator™ 3in1 rinkinių nuoma",
    description:
      "LEGO® Creator™ 3in1 nuoma: iš vieno rinkinio trys modeliai. Gyvūnai, piratų laivas, apžvalgos ratas. Konstruok ir keisk į naujus.",
    intro: [
      "Creator™ 3in1 rinkinį gali perstatyti: iš tų pačių detalių surenkami trys skirtingi modeliai. Nuomojantis tai reiškia daugiau konstravimo iš vienos siuntos.",
      "Rinkis gyvūnus, laivus ar pramogų parko atrakcionus iš katalogo, o kai išbandysi visus variantus, grąžink ir rinkis kitą.",
    ],
  },
  {
    slug: "suaugusiems",
    label: "Suaugusiems 18+",
    minAge: 18,
    title: "LEGO® suaugusiems 18+: rinkinių nuoma",
    description:
      "LEGO® suaugusiems be pirkimo: išsinuomok 18+ rinkinį iš Technic™, Icons, Ideas ir kitų serijų, sukonstruok, grąžink ir rinkis kitą.",
    intro: [
      "Čia surinkti rinkiniai, kuriuos gamintojas rekomenduoja nuo 18 metų: Technic™ hiperautomobiliai, Icons modeliai, Ideas projektai ir kiti ilgesniam vakarui skirti konstruktoriai.",
      "Jei tau patinka pats konstravimas, o ne daiktų kaupimas, nuoma yra paprasta alternatyva pirkimui: moki už prenumeratą, konstruoji savo tempu ir baigęs grąžini.",
    ],
  },
]

export function getTheme(slug) {
  return THEMES.find((theme) => theme.slug === slug)
}

export const themePath = (theme) => `/rinkiniai/${theme.slug}`

export function isInTheme(theme, product) {
  if (theme.minAge !== undefined) {
    return Number(product.min_age ?? 0) >= theme.minAge
  }
  return product.category === theme.category
}

export const productPath = (product) => `/rinkinys/${product.slug}`

const absolute = (urlPath) => `${SITE_URL}${urlPath === "/" ? "/" : urlPath}`

export function breadcrumbSchema(crumbs) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Pradžia", "/"], ...crumbs].map(
      ([name, urlPath], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: absolute(urlPath),
      })
    ),
  }
}

export function itemListSchema(products) {
  return {
    "@type": "ItemList",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: product.title,
      url: absolute(productPath(product)),
    })),
  }
}

export const graph = (...nodes) => ({
  "@context": "https://schema.org",
  "@graph": nodes.filter(Boolean),
})

/** `rating` is the average of approved member reviews shown on the page. */
export function productSchema({ product, images, rating }) {
  const setNumber = /(\d{4,6})\s*$/.exec(product.title)?.[1]
  return {
    "@type": "Product",
    name: product.title,
    description: productMetaDescription(product),
    url: absolute(productPath(product)),
    image: images.length > 0 ? images : undefined,
    mpn: setNumber,
    category: product.category,
    brand: { "@type": "Brand", name: "LEGO" },
    audience: product.min_age
      ? { "@type": "PeopleAudience", suggestedMinAge: product.min_age }
      : undefined,
    aggregateRating:
      rating && rating.count > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: Number(rating.average.toFixed(1)),
            reviewCount: rating.count,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
  }
}

export const organizationSchema = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: "Bricktime",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/favicon.png`,
  sameAs: SOCIAL_URLS,
}

export const websiteSchema = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: "lt",
  publisher: { "@id": `${SITE_URL}/#organization` },
}

export function plansSchema(plans) {
  return {
    "@type": "Service",
    name: "LEGO® rinkinių prenumerata",
    serviceType: "LEGO® rinkinių nuoma su prenumerata",
    areaServed: { "@type": "Country", name: "Lietuva" },
    provider: organizationSchema,
    url: absolute("/prenumerata"),
    offers: plans.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      url: absolute("/prenumerata"),
      priceCurrency: "EUR",
      price: Number(plan.price),
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        priceCurrency: "EUR",
        price: Number(plan.price),
        unitText: "mėnuo",
      },
    })),
  }
}

/** Short answers shown on /apie, in its prerender and as FAQPage data. */
export function aboutAnswers(plans) {
  const prices = (plans ?? []).map((p) => Number(p.price)).filter((n) => n > 0)
  const priceAnswer =
    prices.length > 0
      ? `Planai kainuoja nuo €${Math.min(...prices)} iki €${Math.max(...prices)} per mėnesį. Mokant už metus taikoma 15 % nuolaida.`
      : "Kainos priklauso nuo pasirinkto plano. Jas rasi prenumeratos puslapyje."
  return [
    {
      q: "Kas yra Brick Time?",
      a: "Brick Time yra LEGO® rinkinių nuomos su prenumerata paslauga Lietuvoje. Pasirenki planą, išsirenki originalų LEGO® rinkinį, jį sukonstruoji, grąžini ir renkiesi kitą.",
    },
    { q: "Kiek kainuoja LEGO® rinkinių nuoma?", a: priceAnswer },
    {
      q: "Kaip rinkinys pristatomas?",
      a: "Visoje Lietuvoje: per LP EXPRESS paštomatą arba kurjeriu. Legendos plane pristatymas iki durų įskaičiuotas.",
    },
    {
      q: "Kiek laiko galiu laikyti rinkinį?",
      a: "Tiek, kiek reikia. Grąžinimo terminas neribojamas, svarbiausia, kad prenumerata būtų aktyvi.",
    },
    {
      q: "Kaip grąžinti rinkinį?",
      a: "Savo paskyroje suformuoji grąžinimą, išrenki rinkinį, sudedi detales į pridėtus maišelius ir išsiunti tuo pačiu būdu, kuriuo gavai.",
    },
    {
      q: "Kas nutinka, jei trūksta detalės?",
      a: "Pastebėjęs trūkumą konstruodamas, prieš grąžindamas užpildyk trūkstamos detalės formą paskyroje. Pamestą ar sugadintą detalę vertiname individualiai.",
    },
    {
      q: "Ar rinkiniai originalūs?",
      a: "Taip, visi kataloge esantys rinkiniai yra originalūs LEGO® ir pristatomi su spausdinta instrukcija.",
    },
  ]
}

export function faqSchema(items) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  }
}

export const GIFT_CARD_STEPS = [
  {
    title: "Pasirink sumą",
    body: "Dovanų kuponai yra €20, €30, €50, €80, €100 arba €200. Gali pridėti ir asmeninį sveikinimą.",
  },
  {
    title: "Nurodyk gavėją",
    body: "Sumokėjus kupono kodas išsiunčiamas gavėjui el. paštu. Kuponą taip pat gali atsisiųsti PDF formatu ir įteikti pats.",
  },
  {
    title: "Gavėjas pasirenka",
    body: "Kodą galima panaudoti LEGO® rinkinių prenumeratai (užsisakant nuskaičiuojamas nuo pirmo mokėjimo) arba Brick Time atributikai. Kuponas galioja 1 metus.",
  },
]
