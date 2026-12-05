import { lazy, Suspense } from "react"
import { useNavigate } from "react-router-dom"
import Nav from "@/components/Nav"
import Hero from "@/components/Hero"
import Marquee from "@/components/Marquee"
import { NextDrop } from "@/components/NextDrop"
import { RentalLinks } from "@/components/RentalLinks"
import { Seo } from "@/components/Seo"
import { STATIC_SEO } from "../../scripts/seo-shared.mjs"

const FeaturedProducts = lazy(() => import("@/components/FeaturedProducts"))
const HowItWorks = lazy(() => import("@/components/HowItWorks"))
const Subscriptions = lazy(() => import("@/components/Subscriptions"))
const FAQ = lazy(() => import("@/components/FAQ"))
const ArticlesSection = lazy(
  () => import("@/components/articles/ArticlesSection")
)
const Footer = lazy(() => import("@/components/Footer"))
const FloatingVideoWidget = lazy(
  () => import("@/components/FloatingVideoWidget")
)

export default function Home() {
  const navigate = useNavigate()
  return (
    <>
      <Seo {...STATIC_SEO["/"]} path="/" />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <NextDrop />
        <Suspense fallback={null}>
          <FeaturedProducts />
          <HowItWorks />
          <Subscriptions
            onSubscribe={(plan, billing) =>
              navigate(`/apmokejimas?plan=${plan.id}&billing=${billing}`)
            }
          />
          <RentalLinks />
          <FAQ />
          <ArticlesSection />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
        <FloatingVideoWidget />
      </Suspense>
    </>
  )
}
