import { useState, useEffect } from "react"
import { Link, useParams, useNavigate } from "react-router-dom"
import Nav from "@/components/Nav"
import { useBreadcrumbLabel } from "@/contexts/BreadcrumbContext"
import Footer from "@/components/Footer"
import { trackItems } from "@/lib/analytics"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/hooks/useAuth"
import { hasFreeMerchCourier } from "@/lib/courier"
import type { MerchItem } from "./Merch"
import { Seo } from "@/components/Seo"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExpandableHtml } from "@/components/ExpandableHtml"
import { ImagePlaceholder } from "@/components/ImagePlaceholder"
import {
  MerchDiscountCode,
  type AppliedMerchCode,
} from "@/components/merch/MerchDiscountCode"
import {
  MerchDelivery,
  MERCH_COURIER_FEE,
  type MerchDeliveryMethod,
} from "@/components/merch/MerchDelivery"
import { readFunctionError } from "@/lib/function-error"
import { useMerchCart } from "@/hooks/useMerchCart"
import { useSavedTerminal } from "@/hooks/useSavedTerminal"
import { MERCH_CART_MAX_QUANTITY } from "@/contexts/MerchCartContext"
import { QuantityStepper } from "@/components/merch/QuantityStepper"
import { VatNote } from "@/components/VatNote"
import { WalletCheckout } from "@/components/WalletCheckout"

const TYPE_LABEL: Record<string, string> = {
  hoodie: "Džemperis",
  "t-shirt": "Marškinėliai",
}

export default function MerchDrop() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const isCourierFree = hasFreeMerchCourier(profile)
  const { setLabel } = useBreadcrumbLabel()
  const [item, setItem] = useState<MerchItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [buying, setBuying] = useState(false)
  const [buyError, setBuyError] = useState<string | null>(null)
  const [isWalletPending, setIsWalletPending] = useState(false)
  const [quantity, setQuantity] = useState(1)
  // A code is priced against the subtotal it was checked for, so it only holds
  // while the quantity (and so the subtotal) is unchanged.
  const [applied, setApplied] = useState<{
    code: AppliedMerchCode
    subtotalCents: number
  } | null>(null)
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const [deliveryMethod, setDeliveryMethod] =
    useState<MerchDeliveryMethod>("terminal")
  const [terminal, setTerminal] = useSavedTerminal()
  const { addLine, lines } = useMerchCart()
  const [cartNote, setCartNote] = useState<string | null>(null)

  // image_url is the hero; image_urls are the extra shots behind it.
  const gallery = item
    ? [item.image_url, ...(item.image_urls ?? [])].filter(
        (url): url is string => Boolean(url)
      )
    : []

  // The current slug first; an old one (kept in legacy_slugs) is looked up
  // next and swapped for the current address.
  useEffect(() => {
    if (!slug) return
    const lookup = () =>
      supabase
        .from("merch_items")
        .select("*")
        .in("status", ["active", "coming-soon"])
    let cancelled = false
    async function load(wanted: string) {
      const current = await lookup().eq("slug", wanted).maybeSingle()
      const found =
        current.data ??
        (await lookup().contains("legacy_slugs", [wanted]).maybeSingle()).data
      if (cancelled) return
      if (!found) {
        navigate("/merch", { replace: true })
        return
      }
      const data = found as MerchItem
      if (data.slug !== wanted) {
        navigate(`/merch/${data.slug}`, { replace: true })
        return
      }
      setItem(data)
      setActiveImage(data.image_url ?? data.image_urls?.[0] ?? null)
      setLabel(data.name)
      setLoading(false)
      const price = Number(data.price)
      trackItems(
        "view_item",
        [{ item_id: `merch:${data.id}`, item_name: data.name, price }],
        price
      )
    }
    load(slug)
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, navigate])

  if (loading) {
    return (
      <>
        <Nav />
        <div className="mx-auto max-w-[1320px] px-4 py-20 md:px-7">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <div className="brick-card h-[480px] animate-pulse bg-ink/10" />
            <div className="flex flex-col gap-4">
              <div className="h-8 w-2/3 rounded bg-ink/10" />
              <div className="h-4 w-1/3 rounded bg-ink/10" />
              <div className="h-20 rounded bg-ink/10" />
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  if (!item) return null

  const isComingSoon =
    item.status === "coming-soon" ||
    Object.values(item.stock).every((qty) => qty <= 0)

  const inCartQuantity =
    lines.find((l) => l.itemId === item.id && l.size === selectedSize)
      ?.quantity ?? 0
  // Checkout only accepts whole-number stock, so anything else counts as none.
  const rawStock = selectedSize ? item.stock[selectedSize] : 0
  const sizeStock = Number.isSafeInteger(rawStock) ? rawStock : 0
  const maxQuantity = Math.min(sizeStock, MERCH_CART_MAX_QUANTITY)
  const selectedQuantity = Math.min(
    Math.max(quantity, 1),
    Math.max(maxQuantity, 1)
  )
  const remainingForCart = maxQuantity - inCartQuantity
  const canAddToCart = selectedSize !== null && remainingForCart > 0

  const priceCents = Math.round(Number(item.price) * 100)
  const subtotalCents = priceCents * selectedQuantity
  const activeCode =
    applied?.subtotalCents === subtotalCents ? applied.code : null
  const shippingCents =
    deliveryMethod === "courier" && !isCourierFree ? MERCH_COURIER_FEE * 100 : 0
  const totalCents =
    subtotalCents -
    Math.min(activeCode?.amountOffCents ?? 0, subtotalCents) +
    shippingCents
  const isDeliveryReady = deliveryMethod === "courier" || terminal !== null

  const analyticsItem = (itemQuantity: number) => ({
    item_id: `merch:${item.id}`,
    item_name: item.name,
    item_variant: selectedSize ?? undefined,
    price: Number(item.price),
    quantity: itemQuantity,
  })
  const trackCheckout = (name: "begin_checkout" | "add_payment_info") =>
    trackItems(
      name,
      [analyticsItem(selectedQuantity)],
      (totalCents - shippingCents) / 100
    )

  function handleAddToCart() {
    if (!selectedSize || !item || !canAddToCart) return
    // Never more than the stock and cart limit allow, counting what is in the cart.
    const toAdd = Math.min(selectedQuantity, remainingForCart)
    const result = addLine(item.id, selectedSize, toAdd)
    if (result === "added") {
      trackItems(
        "add_to_cart",
        [analyticsItem(toAdd)],
        Number(item.price) * toAdd
      )
    }
    setCartNote(
      result === "full"
        ? "Krepšelyje gali būti iki 6 skirtingų prekių."
        : `Pridėta į krepšelį: ${toAdd} vnt.`
    )
  }

  const origin = window.location.origin
  const returnUrl = `${origin}/merch/aciu?session_id={CHECKOUT_SESSION_ID}`
  const cancelUrl = `${origin}/merch/${item.slug}`
  const checkoutBody = {
    items: [
      {
        itemId: item.id,
        size: selectedSize ?? "",
        quantity: selectedQuantity,
      },
    ],
    userEmail: user?.email ?? undefined,
    deliveryMethod,
    ...(deliveryMethod === "terminal" &&
      terminal && { terminal: { id: terminal.id, name: terminal.name } }),
    ...(activeCode && { code: activeCode.code }),
  }
  const canBuy = selectedSize !== null && isDeliveryReady && !buying
  // A discount code is held while a session is open, so the wallet button is
  // only offered without one; those orders use the pay button.
  const canUseWallet = canBuy && !activeCode
  const walletOrderKey = JSON.stringify(checkoutBody)

  async function createWalletSession(): Promise<string> {
    const { data, error } = await supabase.functions.invoke(
      "create-merch-checkout",
      { body: { ...checkoutBody, uiMode: "elements", returnUrl } }
    )
    if (error || !data?.clientSecret) {
      throw new Error(
        await readFunctionError(
          error,
          "Mokėjimo nepavyko pradėti. Bandyk dar kartą."
        )
      )
    }
    setBuyError(null)
    return data.clientSecret
  }

  async function handleBuy() {
    if (!canBuy || isWalletPending) return
    setBuying(true)
    setBuyError(null)
    const { data, error } = await supabase.functions.invoke(
      "create-merch-checkout",
      {
        body: {
          ...checkoutBody,
          successUrl: returnUrl,
          cancelUrl,
        },
      }
    )
    if (error || !data?.url) {
      setBuyError(
        await readFunctionError(
          error,
          "Mokėjimo nepavyko pradėti. Bandyk dar kartą."
        )
      )
      setBuying(false)
      return
    }
    trackCheckout("begin_checkout")
    window.location.href = data.url
  }

  return (
    <>
      <Seo
        title={item.name}
        description={item.description || "Brick Time apranga LEGO® fanams."}
        path={`/merch/${item.slug}`}
      />
      <Nav />

      <section className="bg-paper py-1 md:py-4">
        <div className="mx-auto max-w-[1320px] px-4 md:px-7">
          <div className="grid grid-cols-1 items-start gap-6 md:gap-12 lg:grid-cols-2">
            {/* Gallery tile */}
            <div className="brick-card p-4">
              <div className="flex flex-col gap-4">
                <div className="relative aspect-square overflow-hidden rounded-[24px] border-2 border-ink bg-white md:aspect-auto md:h-[520px]">
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={item.name}
                      className="absolute inset-0 h-full w-full object-contain p-6"
                    />
                  ) : (
                    <ImagePlaceholder />
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="grid grid-cols-4 gap-3">
                    {gallery.map((url) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setActiveImage(url)}
                        aria-label={`${item.name} nuotrauka`}
                        aria-current={url === activeImage}
                        className={[
                          "relative h-[90px] overflow-hidden rounded-lg border-2 border-ink bg-white transition-all",
                          url === activeImage
                            ? "outline outline-[3px] outline-offset-2 outline-brand-yellow"
                            : "hover:opacity-80",
                        ].join(" ")}
                      >
                        <img
                          src={url}
                          alt=""
                          className="absolute inset-0 h-full w-full object-contain p-2"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Details tile */}
            <div className="brick-card bg-paper p-6 md:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <Badge
                  variant="outline"
                  className="rounded-full border-2 border-ink px-3 py-1 font-semibold text-ink"
                >
                  {TYPE_LABEL[item.type] ?? item.type}
                </Badge>
              </div>

              <h1 className="heading-display text-d-md mt-3 tracking-[-0.01em] text-ink md:mt-7">
                {item.name}
              </h1>

              {item.description && (
                <ExpandableHtml
                  className="mt-4 max-w-[48ch] text-[15px] leading-[1.5] text-ink/80 md:mt-6 md:text-[18px] md:leading-[1.62]"
                  html={item.description}
                />
              )}

              <p className="heading-display text-d-sm mt-4 text-ink md:mt-6">
                €{item.price}
              </p>
              <VatNote className="mt-2" />

              {/* Buy */}
              <div id="buy" className="pt-6">
                {/* Size picker */}
                <div className="flex flex-col gap-3">
                  <span className="label-mono text-ink/65">
                    Dydis{selectedSize ? ` — ${selectedSize}` : ""}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {item.sizes.map((size) => {
                      const sizeOutOfStock = (item.stock[size] ?? 0) <= 0
                      const disabled = isComingSoon || sizeOutOfStock
                      return (
                        <button
                          key={size}
                          disabled={disabled}
                          onClick={() => {
                            setSelectedSize(size)
                            setQuantity(1)
                            setCartNote(null)
                          }}
                          title={sizeOutOfStock ? "Išparduota" : undefined}
                          className={[
                            "rounded-xl border-2 px-4 py-2 font-mono text-[13px] font-bold uppercase transition-all",
                            disabled
                              ? "cursor-not-allowed border-ink/15 text-ink/25 line-through"
                              : selectedSize === size
                                ? "border-ink bg-ink text-paper shadow-[3px_3px_0_#001B21]"
                                : "border-ink/30 text-ink hover:border-ink",
                          ].join(" ")}
                        >
                          {size}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {!isComingSoon && (
                  <div className="mt-5 flex flex-col gap-3">
                    <span className="label-mono text-ink/65">Kiekis</span>
                    <QuantityStepper
                      value={selectedQuantity}
                      max={maxQuantity}
                      disabled={!selectedSize}
                      onChange={setQuantity}
                    />
                  </div>
                )}

                {/* CTA */}
                {isComingSoon ? (
                  <div className="mt-5 flex flex-col gap-3 rounded-2xl border-2 border-ink/15 bg-ink/[.02] px-4 py-3.5">
                    <p className="label-mono text-ink/65">
                      Dar ne parduotuvėje
                    </p>
                    <p className="text-[14px] leading-[1.6] text-ink/65">
                      Šis produktas kol kas ruošiamas. Seki BRICKTIME naujienoms
                      ir sužinok pirmasis, kai merch atsiras parduotuvėje.
                    </p>
                  </div>
                ) : (
                  <>
                    <MerchDelivery
                      method={deliveryMethod}
                      onMethodChange={setDeliveryMethod}
                      terminal={terminal}
                      onTerminalChange={setTerminal}
                      isCourierFree={isCourierFree}
                    />
                    <MerchDiscountCode
                      priceCents={subtotalCents}
                      applied={activeCode}
                      onApply={(code) => {
                        setApplied({ code, subtotalCents })
                        setBuyError(null)
                      }}
                      onClear={() => setApplied(null)}
                    />
                    {canUseWallet && (
                      <WalletCheckout
                        onConfirmPayment={() => {
                          trackCheckout("begin_checkout")
                          trackCheckout("add_payment_info")
                        }}
                        orderKey={walletOrderKey}
                        createSession={createWalletSession}
                        onError={setBuyError}
                        onPendingChange={setIsWalletPending}
                      />
                    )}
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button
                        size="lg"
                        disabled={!canBuy || isWalletPending}
                        onClick={handleBuy}
                        className="min-w-[200px] flex-1 justify-center rounded-full border-2 border-ink bg-ink text-[16px] font-bold text-paper transition-all hover:-translate-x-[3px] hover:-translate-y-[3px] hover:shadow-[6px_6px_0_rgba(0,27,33,.35)] disabled:opacity-40"
                      >
                        {buying
                          ? "Kraunama…"
                          : selectedSize && !isDeliveryReady
                            ? "Pasirink paštomatą"
                            : selectedSize
                              ? `Pirkti · €${(totalCents / 100).toFixed(2)} →`
                              : "Pasirink dydį"}
                      </Button>
                      <Button
                        size="lg"
                        variant="outline"
                        disabled={!canAddToCart}
                        onClick={handleAddToCart}
                        className="brick-hover-sm min-w-[200px] flex-1 justify-center rounded-full border-2 border-ink text-[16px] font-bold text-ink disabled:opacity-40"
                      >
                        {selectedSize && !canAddToCart
                          ? "Likutis jau krepšelyje"
                          : "Į krepšelį"}
                      </Button>
                    </div>
                    {cartNote && (
                      <p className="mt-2 font-mono text-[12px] text-ink/70">
                        {cartNote}{" "}
                        <Link to="/krepselis" className="font-bold underline">
                          Peržiūrėti krepšelį →
                        </Link>
                      </p>
                    )}
                    {buyError && (
                      <p className="mt-2 font-mono text-[12px] text-red-500">
                        {buyError}
                      </p>
                    )}
                  </>
                )}

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] tracking-[.16em] text-ink/65 uppercase">
                  {["Saugus mokėjimas", "Pristatymas per 3–5 d. d."].map(
                    (t) => (
                      <span key={t} className="flex items-center gap-1.5">
                        <span className="size-2 rounded-full bg-ink/30" />
                        {t}
                      </span>
                    )
                  )}
                </div>

                <Link
                  to="/merch"
                  className="label-mono mt-5 inline-flex items-center gap-1.5 text-ink/65 transition-colors hover:text-ink"
                >
                  ← Visi merch produktai
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
