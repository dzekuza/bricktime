import { BrowserRouter, Routes, Route } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/context/AuthContext"
import { RequireAuth } from "@/components/RequireAuth"
import { AppLayout } from "@/components/AppLayout"
import { Login } from "@/pages/Login"
import { Dashboard } from "@/pages/Dashboard"
import { Analytics } from "@/pages/Analytics"
import { Products } from "@/pages/Products"
import { Content } from "@/pages/Content"
import { Articles } from "@/pages/Articles"
import { Subscribers } from "@/pages/Subscribers"
import { Plans } from "@/pages/Plans"
import { Orders } from "@/pages/Orders"
import { Coupons } from "@/pages/Coupons"
import { Reviews } from "@/pages/Reviews"
import { Achievements } from "@/pages/Achievements"
import { Points } from "@/pages/Points"
import { Community } from "@/pages/Community"
import { Challenges } from "@/pages/Challenges"
import { MissingParts } from "@/pages/MissingParts"
import { Merch } from "@/pages/Merch"
import { GiftCards } from "@/pages/GiftCards"
import { Sales } from "@/pages/Sales"
import { Settings } from "@/pages/Settings"

export default function App() {
  return (
    <TooltipProvider>
      <BrowserRouter basename="/admin">
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              element={
                <RequireAuth>
                  <AppLayout />
                </RequireAuth>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/products" element={<Products />} />
              <Route path="/content" element={<Content />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/subscribers" element={<Subscribers />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/coupons" element={<Coupons />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/points" element={<Points />} />
              <Route path="/community" element={<Community />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/challenges" element={<Challenges />} />
              <Route path="/missing-parts" element={<MissingParts />} />
              <Route path="/merch" element={<Merch />} />
              <Route path="/gift-cards" element={<GiftCards />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  )
}
