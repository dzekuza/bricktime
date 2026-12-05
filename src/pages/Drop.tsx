import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { trackItems } from "@/lib/analytics"
import { supabase } from "@/lib/supabase"
import { formatReleaseMonthFirst } from "@/lib/vilnius-time"
import Nav from "@/components/Nav"
import { useBreadcrumbLabel } from "@/contexts/BreadcrumbContext"
import Footer from "@/components/Footer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import {
  getSubscriptionBrickSvg,
  getSubscriptionDisplayName,
  getSubscriptionTheme,
} from "@/lib/subscription-branding"
import { getDisplayPlan, sortPlans } from "@/lib/product-filters"
import { Seo } from "@/components/Seo"
import {
  ProductSkeleton,
  ProductUnavailable,
} from "@/components/ProductPageStates"
import NotFound from "@/pages/NotFound"
import {
  breadcrumbSchema,
  graph,
  productMetaDescription,
  productSchema,
} from "../../scripts/seo-shared.mjs"
import { useProductAvailability } from "@/hooks/useProductAvailability"
import { useProductRatings } from "@/hooks/useProductRatings"
import { RatingBadge } from "@/components/reviews/RatingBadge"
import { ManufacturerInfo } from "@/components/ManufacturerInfo"
import { ProductReviews } from "@/components/reviews/ProductReviews"
import { ExpandableHtml } from "@/components/ExpandableHtml"
import { RentalCartButton } from "@/components/RentalCartButton"
import { ImagePlaceholder } from "@/components/ImagePlaceholder"
import {
  ProductCard,
  dbToProduct,
  type Product,
} from "@/components/ProductCard"
import { StorageImage } from "@/components/StorageImage"

type FaqItem = { q: string; a: string }
type BagItem = { num: string; label: string; desc: string; bg: string }
type CompatItem = { drop: string; title: string; desc: string; bg: string }
type KitItem = { title: string; body: string }
type StorySection = {
  headline: string
  body: string[]
  image_url: string | null
  author_name: string
  author_role: string
}
type MinifigSection = {
  name: string
  description: string
  image_url: string | null
  edition: string
  kit_headline: string
  kit_items: KitItem[]
}

type DbProduct = {
  id: number
  slug: string
  title: string
  subtitle: string
  description: string | null
  category: string
  bricks: number
  minifigs: string
  build_time: string | null
  image_url: string | null
  gallery: string[]
  tier: string
  allowed_tiers: string[]
  year: number | null
  value: number | null
  price: number | null
  min_age: number | null
  rating: string | null
  faq: FaqItem[] | null
  bags: BagItem[]
  story: StorySection | null
  minifig: MinifigSection | null
  compatibility: CompatItem[]
  release_date: string | null
  isDangerous?: boolean
}

const THUMB_BG = ["#f8f6f2", "#f8f6f2", "#f8f6f2", "#f8f6f2"]

// ── page ───────────────────────────────────────────────────────────────────
function RelatedCarousel({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const visibleCount = 3

  function scroll(dir: "prev" | "next") {
    if (!ref.current) return
    const cardW = ref.current.children[0]?.clientWidth ?? 0
    ref.current.scrollBy({
      left: dir === "next" ? cardW + 16 : -(cardW + 16),
      behavior: "smooth",
    })
  }

  return (
    <div className="mt-10">
      {/* Header row: heading left, controls right */}
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 className="heading-display text-d-lg tracking-[-0.015em] text-ink">
          Gali
          <br />
          <span
            className="inline-block rotate-[-1.5deg] border-[3px] border-ink bg-brand-yellow px-[.12em] text-ink shadow-[5px_5px_0_rgba(0,27,33,.12)]"
            style={{ transformOrigin: "center center" }}
          >
            patikti.
          </span>
        </h2>
        {products.length > visibleCount && (
          <div className="flex shrink-0 items-center gap-2 pb-1 md:gap-3">
            <button
              onClick={() => scroll("prev")}
              aria-label="Ankstesnis"
              className="brick-card brick-hover-sm flex size-9 items-center justify-center bg-paper text-ink transition-all md:size-12"
            >
              <ArrowLeftIcon className="size-4 md:size-5" aria-hidden="true" />
            </button>
            <button
              onClick={() => scroll("next")}
              aria-label="Kitas"
              className="brick-card brick-hover-sm flex size-9 items-center justify-center bg-ink text-paper transition-all md:size-12"
            >
              <ArrowRightIcon className="size-4 md:size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Scroll track — bleeds to the viewport edge on mobile like the
          recommended-products rail; per-card edge margins double as
          clipping room for the hover lift. No scroll-snap: it pulls the
          initial scroll position past the first card's margin, hiding
          the left gap on load. */}
      <div className="-mx-4 md:mx-0">
        <div
          ref={ref}
          className="scrollbar-none flex gap-4 overflow-x-auto pt-2 pb-4 md:-mx-3 md:px-3"
        >
          {products.map((p, i) => (
            <div
              key={p.id}
              className={[
                "w-[80%] shrink-0 sm:w-[calc(50%-8px)] md:w-[calc(33.333%-11px)]",
                i === 0 ? "ml-4 md:ml-0" : "",
                i === products.length - 1 ? "mr-4 md:mr-0" : "",
              ].join(" ")}
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Drop() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { setLabel } = useBreadcrumbLabel()
  const [product, setProduct] = useState<DbProduct | null>(null)
  // The slug the last lookup failed for, and whether the set really is absent
  // (a failed request must not turn a real set into a "not found" page).
  const [lookupFailure, setLookupFailure] = useState<{
    slug: string
    isMissing: boolean
  } | null>(null)
  const [activeThumb, setActiveThumb] = useState(0)
  const carouselRef = useRef<HTMLDivElement>(null)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [relatedRows, setRelatedRows] = useState<Record<string, unknown>[]>([])
  const { available } = useProductAvailability()
  const ratings = useProductRatings()
  const isRentedOut = product != null && available.get(product.id) === 0

  // The URL carries the slug; an old numeric link (/rinkinys/153) is looked up
  // by id and then swapped for the slug URL.
  useEffect(() => {
    if (!slug) return
    const isNumeric = /^\d+$/.test(slug)
    const base = supabase
      .from("products")
      .select(
        "id, slug, title, subtitle, description, category, bricks, minifigs, build_time, image_url, gallery, tier, allowed_tiers, year, value, price, min_age, rating, faq, bags, story, minifig, compatibility, release_date, isDangerous"
      )
    let isCancelled = false
    const request = isNumeric
      ? base.eq("id", Number(slug))
      : base.eq("slug", slug)
    setLookupFailure(null)
    request.maybeSingle().then(({ data, error }) => {
      // A late answer for a set already left must not count as a view.
      if (isCancelled) return
      if (!data) {
        if (error) console.error("Product lookup failed:", error.message)
        setLookupFailure({ slug, isMissing: !error })
        return
      }
      const p = data as unknown as DbProduct
      if (isNumeric) {
        navigate(`/rinkinys/${p.slug}`, { replace: true })
        return
      }
      setProduct(p)
      setLabel(p.title)
      trackItems("view_item", [{ item_id: `set:${p.id}`, item_name: p.title }])
    })
    return () => {
      isCancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  const productId = product?.id
  useEffect(() => {
    if (productId === undefined) return
    supabase
      .from("products")
      .select("*")
      .neq("id", productId)
      .or(`release_date.is.null,release_date.lte.${new Date().toISOString()}`)
      .limit(8)
      .then(({ data }) => {
        if (data) setRelatedRows(data)
      })
  }, [productId])

  const related = useMemo(
    () =>
      relatedRows.map((row) =>
        dbToProduct(row, available.get(row.id as number))
      ),
    [relatedRows, available]
  )

  const allowedPlans = product?.allowed_tiers ?? []
  const displayPlan = getDisplayPlan(allowedPlans, product?.tier ?? "standard")
  // Every plan that can rent the set, cheapest regular plan first, so a set
  // open to "Kūrėjas" never reads as requiring a higher plan.
  const planPills =
    allowedPlans.length > 0 ? sortPlans(allowedPlans) : [displayPlan]

  const renderTierPill = (plan: string, className = "py-2") => {
    const theme = getSubscriptionTheme(plan)
    return (
      <div
        key={plan}
        className={`rounded-full border-2 border-ink px-3 font-display text-[15px] leading-none ${className}`}
        style={{ background: theme?.bg, color: theme?.textColor }}
      >
        {getSubscriptionDisplayName(plan)}
      </div>
    )
  }

  const galleryImages: string[] = product
    ? ([product.image_url, ...(product.gallery ?? [])].filter(
        Boolean
      ) as string[])
    : []

  const thumbs = galleryImages.map((image, i) => ({
    label: `${product?.title} – nuotrauka ${i + 1}`,
    bg: THUMB_BG[i % THUMB_BG.length],
    image,
  }))
  const activeImage = thumbs[activeThumb]

  const tierBrick = (
    <img
      src={getSubscriptionBrickSvg(displayPlan)}
      alt=""
      className="pointer-events-none absolute top-[14px] left-[14px] z-10 h-10 w-auto select-none"
    />
  )

  const ratingBadge = (
    <RatingBadge
      rating={product ? ratings.get(product.id) : undefined}
      className="absolute bottom-3 left-3 z-10 md:bottom-5 md:left-5"
    />
  )

  const releaseBadge = product?.release_date && (
    <div className="pointer-events-none absolute top-4 right-4 rotate-[3deg] rounded-[8px] border-2 border-ink bg-brand-yellow px-2.5 py-1.5 font-display text-base leading-none text-ink capitalize shadow-[3px_3px_0_#001B21] md:top-6 md:right-6 md:px-4 md:py-2.5 md:text-2xl md:shadow-[4px_4px_0_#001B21]">
      {formatReleaseMonthFirst(product.release_date)}
    </div>
  )

  const thumbCount = thumbs.length
  const lightboxPrev = useCallback(
    () => setActiveThumb((i) => (i - 1 + thumbCount) % thumbCount),
    [thumbCount]
  )
  const lightboxNext = useCallback(
    () => setActiveThumb((i) => (i + 1) % thumbCount),
    [thumbCount]
  )

  useEffect(() => {
    if (!lightboxOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") lightboxPrev()
      else if (e.key === "ArrowRight") lightboxNext()
      else if (e.key === "Escape") setLightboxOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [lightboxOpen, lightboxPrev, lightboxNext])

  if (lookupFailure && lookupFailure.slug === slug) {
    return lookupFailure.isMissing ? (
      <NotFound />
    ) : (
      <ProductUnavailable path={`/rinkinys/${slug}`} />
    )
  }

  if (!product) return <ProductSkeleton />

  return (
    <>
      <Seo
        title={product.title}
        description={productMetaDescription(product)}
        path={`/rinkinys/${product.slug}`}
        image={product.image_url ?? undefined}
        jsonLd={graph(
          productSchema({
            product,
            images: galleryImages,
            rating: ratings.get(product.id),
          }),
          breadcrumbSchema([
            ["Rinkiniai", "/rinkiniai"],
            [product.title, `/rinkinys/${product.slug}`],
          ])
        )}
      />
      <Nav />

      <main>
        {/* ── Product Hero ── */}
        <section className="bg-paper py-1 md:py-4">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            <div className="grid grid-cols-1 items-start gap-6 md:gap-12 lg:grid-cols-2">
              {/* Gallery tile */}
              <div className="brick-card p-4 lg:sticky lg:top-[148px]">
                <div className="flex flex-col gap-4">
                  {/* Mobile: placeholder when the product has no photos */}
                  {thumbs.length === 0 && (
                    <div className="relative aspect-square overflow-hidden rounded-[24px] border-2 border-ink bg-[#f8f6f2] md:hidden">
                      <ImagePlaceholder />
                      {tierBrick}
                      {releaseBadge}
                    </div>
                  )}

                  {/* Mobile: swipeable gallery carousel */}
                  {thumbs.length > 0 && (
                    <div className="relative md:hidden">
                      <div
                        ref={carouselRef}
                        className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto rounded-[24px] border-2 border-ink"
                        onScroll={(e) => {
                          const el = e.currentTarget
                          setActiveThumb(
                            Math.round(el.scrollLeft / el.clientWidth)
                          )
                        }}
                      >
                        {thumbs.map((t, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setLightboxOpen(true)}
                            className="relative aspect-square w-full shrink-0 snap-center overflow-hidden"
                            style={{ background: t.bg }}
                            aria-label={t.label}
                          >
                            <StorageImage
                              src={t.image}
                              resizeWidth={1200}
                              alt={t.label}
                              width={800}
                              height={800}
                              loading={i === 0 ? "eager" : "lazy"}
                              fetchPriority={i === 0 ? "high" : "auto"}
                              className="absolute inset-0 h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                      {tierBrick}
                      {releaseBadge}
                      {ratingBadge}
                      {thumbs.length > 1 && (
                        <>
                          {[-1, 1].map((dir) => {
                            const target = activeThumb + dir
                            if (target < 0 || target >= thumbs.length)
                              return null
                            const Icon =
                              dir < 0 ? ArrowLeftIcon : ArrowRightIcon
                            return (
                              <button
                                key={dir}
                                type="button"
                                onClick={() => {
                                  const el = carouselRef.current
                                  el?.scrollTo({
                                    left: target * el.clientWidth,
                                    behavior: "smooth",
                                  })
                                }}
                                aria-label={dir < 0 ? "Ankstesnė" : "Kita"}
                                className={`absolute top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border-2 border-ink bg-paper text-ink ${dir < 0 ? "left-3" : "right-3"}`}
                              >
                                <Icon className="size-5" />
                              </button>
                            )
                          })}
                        </>
                      )}
                    </div>
                  )}

                  {/* Desktop: main image */}
                  <div
                    className={[
                      "relative hidden overflow-hidden rounded-[24px] border-2 border-ink md:block md:h-[520px]",
                      activeImage ? "cursor-zoom-in" : "",
                    ].join(" ")}
                    style={{ background: activeImage?.bg ?? "#f8f6f2" }}
                    onClick={() => activeImage && setLightboxOpen(true)}
                  >
                    {activeImage && (
                      <StorageImage
                        key={activeThumb}
                        src={activeImage.image}
                        resizeWidth={1200}
                        alt={activeImage.label}
                        width={800}
                        height={800}
                        fetchPriority="high"
                        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
                      />
                    )}
                    {!activeImage && <ImagePlaceholder />}
                    {tierBrick}
                    {releaseBadge}
                    {ratingBadge}
                  </div>

                  {/* Thumbnails */}
                  {thumbs.length > 1 && (
                    <div className="hidden gap-3 md:grid md:grid-cols-4">
                      {thumbs.map((t, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveThumb(i)}
                          className={[
                            "relative h-[90px] overflow-hidden rounded-lg border-2 border-ink transition-all",
                            activeThumb === i
                              ? "outline outline-[3px] outline-offset-2 outline-brand-yellow"
                              : "hover:opacity-80",
                          ].join(" ")}
                          style={{ background: t.bg }}
                        >
                          <StorageImage
                            src={t.image}
                            resizeWidth={300}
                            alt={t.label}
                            width={800}
                            height={800}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Details tile */}
              <div
                className="brick-card bg-paper p-6 md:p-8"
                style={{ boxShadow: "6px 6px 0 rgba(0,0,0,.06)" }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  {product?.release_date && (
                    <Badge className="rounded-full border-2 border-ink bg-brand-mint px-3 py-1 font-semibold text-ink capitalize">
                      <span className="mr-1.5 inline-block size-2 rounded-full bg-ink" />
                      {formatReleaseMonthFirst(product.release_date)}
                    </Badge>
                  )}
                  {product?.category && (
                    <Badge
                      variant="outline"
                      className="rounded-full border-2 border-ink px-3 py-1 font-semibold text-ink"
                    >
                      {product.category}
                    </Badge>
                  )}
                </div>

                <h1 className="heading-display text-d-md mt-3 tracking-[-0.01em] text-ink md:mt-7">
                  {product.title}
                </h1>

                <ExpandableHtml
                  className="mt-4 max-w-[48ch] text-[15px] leading-[1.5] text-ink/80 md:mt-6 md:text-[18px] md:leading-[1.62]"
                  html={product.description ?? ""}
                />

                {/* Spec grid */}
                <div className="mt-5 grid grid-cols-3 gap-x-3 gap-y-4 border-t border-ink/10 pt-5 md:mt-6">
                  {[
                    { label: "Detalės", val: String(product?.bricks ?? "—") },
                    {
                      label: "Metai",
                      val: product?.year ? String(product.year) : "—",
                    },
                    {
                      label: "Amžius",
                      val:
                        product?.min_age != null ? `${product.min_age}+` : "—",
                    },
                    {
                      label: "Kaina",
                      val: product?.price != null ? `€${product.price}` : "—",
                    },
                    {
                      label: "Prenumerata",
                      val: getSubscriptionDisplayName(displayPlan),
                    },
                    {
                      label: "Vertė",
                      val:
                        product?.value != null
                          ? `${product.value} briksių`
                          : "—",
                    },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex flex-col gap-1">
                      <span className="label-mono text-[12px] text-ink/65">
                        {label}
                      </span>
                      <span className="font-mono text-[14px] font-bold text-ink capitalize">
                        {val}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Rent CTA */}
                <div id="buy" className="mt-8 border-t border-ink/10 pt-6">
                  <p className="label-mono mb-3 text-ink/65">
                    {planPills.length > 1
                      ? "Tinkamos prenumeratos"
                      : "Reikalinga prenumerata"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {planPills.map((plan) => renderTierPill(plan))}
                  </div>

                  <p className="mt-4 text-[14px] leading-[1.6] text-ink/70">
                    {isRentedOut
                      ? "Šis rinkinys šiuo metu pas kitą narį. Kol lauki, pasirink kitą iššūkį – jų turime daug."
                      : "Rinkinys atkeliaus Brick Time dėžėje: su originalia instrukcija, saugos lapeliu ir detalėmis, paruoštomis statyti. Naujas rinkinys siunčiamas gamintojo maišeliuose, jau naudotas – mūsų surūšiuotuose. Originali LEGO® dėžė nepridedama."}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    {isRentedOut ? (
                      <Button
                        size="lg"
                        disabled
                        className="w-full justify-center rounded-full border-2 border-ink/30 bg-ink/10 text-[16px] font-bold text-ink/65"
                      >
                        Užimtas
                      </Button>
                    ) : (
                      <Button
                        asChild
                        size="lg"
                        className="min-w-[200px] flex-1 justify-center rounded-full border-2 border-ink bg-ink text-[16px] font-bold text-paper transition-all hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-[6px_6px_0_rgba(0,27,33,.35)]"
                      >
                        <Link to={`/apmokejimas?product=${product?.id}`}>
                          Rinkis šį rinkinį →
                        </Link>
                      </Button>
                    )}
                    {!isRentedOut && product && (
                      <RentalCartButton
                        productId={product.id}
                        title={product.title}
                      />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] tracking-[.16em] text-ink/65 uppercase">
                    {["Nemokamas pristatymas", "Atšauk bet kada"].map((s) => (
                      <span key={s} className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-ink/30" />
                        {s}
                      </span>
                    ))}
                  </div>

                  {/* Legal / safety notice — LEGO® age warning + trademark disclaimer */}
                  <div className="mt-5 flex max-w-[48ch] gap-3 rounded-2xl border-2 border-ink/15 bg-ink/[.02] px-4 py-3.5">
                    {/* EN 71-6 age warning pictogram: standard "not for under 3" toy-safety symbol */}
                    <img
                      src="/age-warning.svg"
                      alt=""
                      aria-hidden="true"
                      className="mt-0.5 h-10 w-10 shrink-0"
                    />
                    <div>
                      <p className="text-[12px] leading-[1.6] text-ink/65">
                        Svarbu: LEGO® rinkinyje yra smulkių detalių, todėl jis
                        netinka vaikams iki 3 metų. Rekomenduojame rinkinį
                        naudoti pagal gamintojo nurodytą amžiaus rekomendaciją.
                      </p>
                      <p className="mt-2 text-[11px] leading-[1.5] text-ink/65">
                        LEGO® yra LEGO® įmonių grupės prekių ženklas. „Brick
                        Time“ yra nepriklausomas originalių LEGO® rinkinių
                        nuomos paslaugos teikėjas, kurio LEGO® įmonių grupė
                        neremia, neįgaliojo ir kitaip nepatvirtino. Kiti
                        nurodomi ženklai priklauso atitinkamiems jų savininkams
                        ir naudojami tik rinkiniams identifikuoti.
                      </p>
                    </div>
                  </div>

                  <h2 className="sr-only">Gamintojo informacija</h2>
                  <ManufacturerInfo className="mt-4 max-w-[48ch]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── What's in the bag ── */}
        {product?.bags &&
          product.bags.length > 0 &&
          (() => {
            const bags = product.bags
            const featured = bags[bags.length - 1]
            const rest = bags.slice(0, bags.length - 1)
            return (
              <section className="bg-paper py-4">
                <div className="mx-auto max-w-[1320px] px-4 md:px-7">
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="brick-card flex flex-col justify-center bg-paper p-6 md:p-8 lg:col-span-5">
                      <h3 className="label-mono text-ink/65">
                        ⬢ What's in the bag
                      </h3>
                      <h2 className="heading-display text-d-lg mt-3 leading-[.9] tracking-[-0.01em] text-ink">
                        {bags.length} bag{bags.length !== 1 ? "s" : ""}.<br />
                        One build.
                      </h2>
                      <p className="mt-5 max-w-[40ch] text-[16px] leading-[1.65] text-ink/65">
                        Tear the seal, scan the QR, and you'll find these{" "}
                        {bags.length} bagged sub-builds — each one a
                        self-contained section of the model.
                      </p>
                    </div>
                    <div
                      className="brick-card brick-card-hover relative flex min-h-[280px] flex-col justify-end p-6 md:p-8 lg:col-span-7"
                      style={{ background: featured.bg }}
                    >
                      <Badge className="absolute top-6 right-6 rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1 font-mono text-[10px] tracking-[.14em] text-ink uppercase">
                        Bag {featured.num}
                      </Badge>
                      <div className="absolute top-6 left-8 font-display text-[110px] leading-none text-ink/15 select-none">
                        {featured.num}
                      </div>
                      <h4 className="font-display text-[36px] leading-[.95] text-ink uppercase">
                        {featured.label.split("\n").map((l, i) => (
                          <span key={i}>
                            {l}
                            <br />
                          </span>
                        ))}
                      </h4>
                      <p className="mt-2 max-w-[40ch] text-[14px] leading-[1.5] text-ink/75">
                        {featured.desc}
                      </p>
                    </div>
                    {rest.map((bag) => (
                      <div
                        key={bag.num}
                        className="brick-card brick-card-hover relative flex min-h-[260px] flex-col justify-end p-6 md:p-7 lg:col-span-4"
                        style={{ background: bag.bg }}
                      >
                        <Badge className="absolute top-5 right-5 rounded-full border-[1.5px] border-ink bg-paper px-2.5 py-1 font-mono text-[10px] tracking-[.14em] text-ink uppercase">
                          Bag {bag.num}
                        </Badge>
                        <div className="absolute top-5 left-7 font-display text-[88px] leading-none text-ink/15 select-none">
                          {bag.num}
                        </div>
                        <h4 className="font-display text-[28px] leading-[.95] text-ink uppercase">
                          {bag.label.split("\n").map((l, i) => (
                            <span key={i}>
                              {l}
                              <br />
                            </span>
                          ))}
                        </h4>
                        <p className="mt-2 text-[13px] leading-[1.5] text-ink/75">
                          {bag.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )
          })()}

        {/* ── Story ── */}
        {product?.story?.headline && (
          <section className="bg-paper py-4">
            <div className="mx-auto max-w-[1320px] px-4 md:px-7">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div
                  className="brick-card relative min-h-[480px] overflow-hidden lg:col-span-5"
                  style={
                    product.story.image_url
                      ? undefined
                      : {
                          background: "#FB4903",
                          backgroundImage:
                            "radial-gradient(circle at 18px 18px, rgba(255,255,255,.14) 5px, transparent 6px)",
                          backgroundSize: "48px 48px",
                        }
                  }
                >
                  {product.story.image_url ? (
                    <img
                      src={product.story.image_url}
                      alt="Story"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-10 grid place-items-center rounded-xl border-2 border-dashed border-paper/35 text-center font-mono text-[11px] tracking-[.18em] text-paper/55 uppercase">
                      No story image yet
                    </div>
                  )}
                </div>
                <div className="brick-card flex flex-col justify-center bg-paper p-6 md:p-10 lg:col-span-7">
                  <h3 className="label-mono text-ink/65">⬢ The story</h3>
                  <h2 className="heading-display text-d-lg mt-3 leading-[.9] tracking-[-0.01em] text-ink">
                    {product.story.headline}
                  </h2>
                  {(product.story.body ?? []).map((para, i) => (
                    <p
                      key={i}
                      className="mt-4 text-[17px] leading-[1.6] text-ink/80"
                    >
                      {para}
                    </p>
                  ))}
                  {product.story.author_name && (
                    <div className="mt-8 flex items-center gap-4 border-t border-dashed border-ink/20 pt-6">
                      <Avatar className="size-[54px] border-2 border-ink">
                        <AvatarFallback className="bg-brand-mint font-bold text-ink">
                          {product.story.author_name
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <b className="text-[15px]">
                          {product.story.author_name}
                        </b>
                        {product.story.author_role && (
                          <small className="mt-0.5 block font-mono text-[11px] tracking-[.14em] text-ink/65 uppercase">
                            {product.story.author_role}
                          </small>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Minifig ── */}
        {product?.minifig?.name && (
          <section className="bg-paper py-4">
            <div className="mx-auto max-w-[1320px] px-4 md:px-7">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="brick-card flex flex-col justify-center bg-paper p-6 md:p-8 lg:col-span-5">
                  <h3 className="label-mono text-ink/65">
                    ⬢ Exclusive minifig
                  </h3>
                  <h2 className="heading-display text-d-lg mt-3 leading-[.9] tracking-[-0.01em] text-ink">
                    {product.minifig.name}
                  </h2>
                  {product.minifig.description && (
                    <p className="mt-5 max-w-[38ch] text-[16px] leading-[1.65] text-ink/75">
                      {product.minifig.description}
                    </p>
                  )}
                </div>
                <div
                  className="relative grid min-h-[480px] place-items-center overflow-hidden rounded-2xl border-2 bg-ink p-12 shadow-[6px_6px_0_#001B21] md:rounded-3xl lg:col-span-7"
                  style={{
                    borderColor: "rgba(245,241,235,.2)",
                    backgroundImage:
                      "linear-gradient(transparent 31px, rgba(245,241,235,.08) 32px), linear-gradient(90deg, transparent 31px, rgba(245,241,235,.08) 32px)",
                    backgroundSize: "32px 32px",
                  }}
                >
                  {product.minifig.edition && (
                    <div className="absolute top-6 left-6 font-mono text-[11px] tracking-[.18em] text-paper/70 uppercase">
                      № {product.id} / 1<br />
                      <b className="text-brand-yellow">
                        {product.minifig.edition} PRESSED
                      </b>
                    </div>
                  )}
                  <div
                    className="absolute top-6 right-6 grid size-16 place-items-center rounded-full border-2 border-paper text-center font-mono text-[11px] text-ink"
                    style={{
                      background:
                        "linear-gradient(135deg,#FFAEE7,#FFD731,#5DDB9C,#4DA2FF)",
                      lineHeight: ".95",
                    }}
                  >
                    EXCL.
                    <br />
                    MINIFIG
                  </div>
                  {product.minifig.image_url ? (
                    <img
                      src={product.minifig.image_url}
                      alt={product.minifig.name}
                      className="max-h-[240px] object-contain"
                    />
                  ) : (
                    <div className="grid h-[240px] w-[160px] place-items-center rounded-xl border-2 border-dashed border-paper/35 text-center font-mono text-[10px] tracking-[.14em] text-paper/40 uppercase">
                      No minifig
                      <br />
                      image yet
                    </div>
                  )}
                  <div className="absolute bottom-6 left-6 font-display text-3xl leading-[.95] text-paper uppercase">
                    {product.minifig.name}
                  </div>
                </div>
                {product.minifig.kit_items.length > 0 && (
                  <div className="brick-card bg-paper p-6 md:p-8 lg:col-span-12">
                    <h3 className="label-mono text-ink/65">
                      ⬢ {product.minifig.name}'s kit
                    </h3>
                    {product.minifig.kit_headline && (
                      <h3 className="heading-display text-d-md mt-3 leading-[.9] tracking-[-0.01em] text-ink">
                        {product.minifig.kit_headline}
                      </h3>
                    )}
                    <ul className="mt-8 grid grid-cols-1 gap-[18px] md:grid-cols-3">
                      {product.minifig.kit_items.map((item) => (
                        <li
                          key={item.title}
                          className="flex items-start gap-3.5"
                        >
                          <span className="mt-0.5 grid size-8 flex-none place-items-center rounded-full bg-ink text-sm font-bold text-paper">
                            ✓
                          </span>
                          <div>
                            <b className="block text-[17px]">{item.title}</b>
                            {item.body && (
                              <span className="mt-1 block text-[14px] leading-[1.5] text-ink/70">
                                {item.body}
                              </span>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── Compatibility ── */}
        {product?.compatibility && product.compatibility.length > 0 && (
          <section className="bg-paper py-4">
            <div className="mx-auto max-w-[1320px] px-4 md:px-7">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="brick-card flex flex-col justify-center bg-paper p-6 md:p-8 lg:col-span-5">
                  <h3 className="label-mono text-ink/65">⬢ Universe map</h3>
                  <h2 className="heading-display text-d-lg mt-3 leading-[.9] tracking-[-0.01em] text-ink">
                    Slots into {product.compatibility.length} existing product
                    {product.compatibility.length !== 1 ? "s" : ""}.
                  </h2>
                </div>
                <div
                  className="brick-card flex flex-col justify-center p-6 md:p-8 lg:col-span-7"
                  style={{ background: "#FFD731" }}
                >
                  <p className="max-w-[44ch] text-[20px] leading-[1.55] font-medium text-ink">
                    Every BRICKTIME product is part of one growing universe.
                    This one connects directly with these products via shared
                    pins, scale, and color set.
                  </p>
                </div>
                {product.compatibility.map((c) => (
                  <div
                    key={c.drop}
                    className="brick-card brick-card-hover flex flex-col gap-3.5 p-6 text-ink md:p-7 lg:col-span-4"
                    style={{ background: c.bg }}
                  >
                    <h3 className="label-mono text-ink/65">{c.drop}</h3>
                    <h4 className="font-display text-[28px] leading-[.95] uppercase">
                      {c.title}
                    </h4>
                    <p className="text-[14px] leading-[1.5] text-ink/70">
                      {c.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {product && <ProductReviews productId={product.id} />}

        <section className="bg-paper py-4">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            {/* FAQ */}
            {(product?.faq ?? []).length > 0 && (
              <div className="mt-4">
                <div className="brick-card mb-4 bg-ink p-6 md:p-8">
                  <h3 className="label-mono text-paper/50">
                    ⬢ Common questions
                  </h3>
                  <h2 className="heading-display text-d-lg mt-3 leading-[.9] tracking-[-0.01em] text-paper">
                    FAQ
                  </h2>
                </div>
                <div className="flex flex-col gap-3">
                  {(product?.faq ?? []).map((item, i) => (
                    <div key={i} className="brick-card bg-paper p-6 md:p-7">
                      <h4 className="font-display text-[22px] leading-[1] text-ink uppercase">
                        {item.q}
                      </h4>
                      <p className="mt-3 text-[16px] leading-[1.65] text-ink/75">
                        {item.a}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* You might also like */}
            {related.length > 0 && <RelatedCarousel products={related} />}
          </div>
        </section>

        {/* ── Sticky mobile CTA ── */}
        <div className="h-20 md:hidden" />
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t-2 border-ink bg-paper px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_0_rgba(0,27,33,.06)] md:hidden">
          {renderTierPill(displayPlan, "flex h-12 items-center")}
          {isRentedOut ? (
            <Button
              size="lg"
              disabled
              className="flex-1 justify-center rounded-full border-2 border-ink/30 bg-ink/10 text-[15px] font-bold text-ink/65"
            >
              Užimtas
            </Button>
          ) : (
            <Button
              asChild
              size="lg"
              className="flex-1 justify-center rounded-full border-2 border-ink bg-ink text-[15px] font-bold text-paper"
            >
              <Link to={`/apmokejimas?product=${product?.id}`}>
                Rinkis šį rinkinį →
              </Link>
            </Button>
          )}
          {!isRentedOut && product && (
            <RentalCartButton
              productId={product.id}
              title={product.title}
              layout="icon"
            />
          )}
        </div>
      </main>

      <Footer />

      {/* ── Lightbox ── */}
      {lightboxOpen && activeImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-ink/90 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Prev */}
          <button
            className="absolute top-1/2 left-4 -translate-y-1/2 rounded-full border-2 border-paper/30 bg-ink/60 p-3 text-paper transition-all hover:border-paper hover:bg-ink"
            onClick={(e) => {
              e.stopPropagation()
              lightboxPrev()
            }}
            aria-label="Ankstesnis"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Image */}
          <div
            className="relative mx-16 max-h-[90vh] max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <StorageImage
              src={activeImage.image}
              resizeWidth={1600}
              alt={activeImage.label}
              className="max-h-[90vh] max-w-[90vw] rounded-2xl border-2 border-paper/20 object-contain shadow-[0_32px_80px_rgba(0,0,0,.6)]"
            />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-ink/60 px-3 py-1 font-mono text-[10px] tracking-[.18em] text-paper/70 uppercase backdrop-blur-sm">
              {activeThumb + 1} / {thumbs.length}
            </div>
          </div>

          {/* Next */}
          <button
            className="absolute top-1/2 right-4 -translate-y-1/2 rounded-full border-2 border-paper/30 bg-ink/60 p-3 text-paper transition-all hover:border-paper hover:bg-ink"
            onClick={(e) => {
              e.stopPropagation()
              lightboxNext()
            }}
            aria-label="Kitas"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          {/* Close */}
          <button
            className="absolute top-4 right-4 rounded-full border-2 border-paper/30 bg-ink/60 p-2 text-paper transition-all hover:border-paper hover:bg-ink"
            onClick={() => setLightboxOpen(false)}
            aria-label="Uždaryti"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </>
  )
}
