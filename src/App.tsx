import { lazy, Suspense, useState, useCallback, useEffect } from "react"
import { Routes, Route, useLocation, useNavigationType } from "react-router-dom"
import Home from "@/pages/Home"
import { LegacyRedirect } from "@/components/LegacyRedirect"
import Archive from "@/pages/Archive"
import ThemePage from "@/pages/Theme"
import Drop from "@/pages/Drop"
import NotFound from "@/pages/NotFound"

// Landing pages (home, catalog, sets, themes) ship in the main bundle; the rest
// load with their route.
const Cart = lazy(() => import("@/pages/Cart"))
const Account = lazy(() => import("@/pages/Account"))
const ResetPassword = lazy(() => import("@/pages/ResetPassword"))
const Subscribe = lazy(() => import("@/pages/Subscribe"))
const Checkout = lazy(() => import("@/pages/Checkout"))
const Community = lazy(() => import("@/pages/Community"))
const UserProfile = lazy(() => import("@/pages/UserProfile"))
const MerchPage = lazy(() => import("@/pages/Merch"))
const MerchDrop = lazy(() => import("@/pages/MerchDrop"))
const MerchThankYou = lazy(() => import("@/pages/MerchThankYou"))
const GiftCards = lazy(() => import("@/pages/GiftCards"))
const About = lazy(() => import("@/pages/About"))
const Contacts = lazy(() => import("@/pages/Contacts"))
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"))
const StoreRules = lazy(() => import("@/pages/StoreRules"))
const Articles = lazy(() => import("@/pages/Articles"))
const Article = lazy(() => import("@/pages/Article"))
const FAQPage = lazy(() =>
  import("@/pages/HelpPages").then((m) => ({ default: m.FAQPage }))
)
const PausePage = lazy(() =>
  import("@/pages/HelpPages").then((m) => ({ default: m.PausePage }))
)
const ReturnsPage = lazy(() =>
  import("@/pages/HelpPages").then((m) => ({ default: m.ReturnsPage }))
)
const ShippingPage = lazy(() =>
  import("@/pages/HelpPages").then((m) => ({ default: m.ShippingPage }))
)

// three.js is heavy and only this page needs it.
const Shelf = lazy(() => import("@/pages/Shelf"))
import LoadingScreen from "@/components/LoadingScreen"
import CookieConsentBanner from "@/components/CookieConsentBanner"
import ComingSoonGate from "@/components/ComingSoonGate"
import { MysteryBoxIntroDialog } from "@/components/account/MysteryBoxIntroDialog"
import { useConsentContext } from "@/contexts/ConsentContext"
import { trackPageview } from "@/lib/analytics"
import { useDailyCheckin } from "@/hooks/useDailyCheckin"
import { usePurchaseTracking } from "@/hooks/usePurchaseTracking"

function RouteFallback() {
  return <div className="min-h-screen bg-paper" aria-busy="true" />
}

export default function App() {
  const [loaded, setLoaded] = useState(() => window.location.pathname !== "/")
  const handleDone = useCallback(() => setLoaded(true), [])
  const location = useLocation()
  const navigationType = useNavigationType()
  const { analyticsGranted } = useConsentContext()
  // Marks the member present for today on any page, not just Community —
  // the daily_checkin achievement is "visit Brick Time", not "visit Community".
  useDailyCheckin()

  useEffect(() => {
    // Back/forward onto a page that saved its own scroll state restores it
    // itself (see Archive); everything else starts at the top.
    if (
      navigationType === "POP" &&
      sessionStorage.getItem(`scroll-state:${location.pathname}`)
    ) {
      return
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to URL changes
  }, [location.pathname, location.search])

  useEffect(() => {
    if (analyticsGranted) trackPageview(location.pathname)
  }, [location.pathname, analyticsGranted])

  usePurchaseTracking()

  // If user navigates away from '/' before the loading screen finishes, dismiss it immediately
  useEffect(() => {
    if (location.pathname !== "/") setLoaded(true)
  }, [location.pathname])

  return (
    <ComingSoonGate>
      {!loaded && <LoadingScreen onDone={handleDone} />}
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/rinkiniai" element={<Archive />} />
          <Route path="/rinkiniai/:theme" element={<ThemePage />} />
          <Route path="/paskyra" element={<Account />} />
          <Route path="/lentyna" element={<Shelf />} />
          <Route path="/nustatyti-slaptazodi" element={<ResetPassword />} />
          <Route path="/bendruomene" element={<Community />} />
          <Route path="/prenumerata" element={<Subscribe />} />
          <Route path="/apmokejimas" element={<Checkout />} />
          <Route path="/rinkinys/:slug" element={<Drop />} />
          <Route path="/profilis/:userId" element={<UserProfile />} />
          <Route path="/merch" element={<MerchPage />} />
          <Route path="/krepselis" element={<Cart />} />
          <Route
            path="/merch/krepselis"
            element={<LegacyRedirect to="/krepselis" />}
          />
          <Route
            path="/rinkiniai/krepselis"
            element={<LegacyRedirect to="/krepselis" />}
          />
          <Route path="/merch/aciu" element={<MerchThankYou />} />
          <Route path="/merch/:slug" element={<MerchDrop />} />
          <Route path="/dovanu-kuponas" element={<GiftCards />} />
          <Route path="/duk" element={<FAQPage />} />
          <Route path="/praleisti-pristabdyti" element={<PausePage />} />
          <Route path="/pristatymas" element={<ShippingPage />} />
          <Route path="/grazinimai" element={<ReturnsPage />} />
          <Route path="/apie" element={<About />} />
          <Route path="/straipsniai" element={<Articles />} />
          <Route path="/straipsniai/:slug" element={<Article />} />
          <Route path="/kontaktai" element={<Contacts />} />
          <Route path="/privatumo-politika" element={<PrivacyPolicy />} />
          <Route path="/parduotuves-taisykles" element={<StoreRules />} />
          <Route path="/archive" element={<LegacyRedirect to="/rinkiniai" />} />
          <Route path="/account" element={<LegacyRedirect to="/paskyra" />} />
          <Route
            path="/community"
            element={<LegacyRedirect to="/bendruomene" />}
          />
          <Route
            path="/gift-cards"
            element={<LegacyRedirect to="/dovanu-kuponas" />}
          />
          <Route
            path="/subscribe"
            element={<LegacyRedirect to="/prenumerata" />}
          />
          <Route
            path="/checkout"
            element={<LegacyRedirect to="/apmokejimas" />}
          />
          <Route
            path="/drop/:id"
            element={<LegacyRedirect to="/rinkinys/:id" />}
          />
          <Route
            path="/profile/:userId"
            element={<LegacyRedirect to="/profilis/:userId" />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <MysteryBoxIntroDialog />
      <CookieConsentBanner />
    </ComingSoonGate>
  )
}
