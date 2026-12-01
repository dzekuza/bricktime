import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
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
import { Customers } from "@/pages/Customers"
import { Plans } from "@/pages/Plans"
import { Orders } from "@/pages/Orders"
import { Coupons } from "@/pages/Coupons"
import { Rewards } from "@/pages/Rewards"
import { Points } from "@/pages/Points"
import { Community } from "@/pages/Community"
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
              <Route path="/subscribers" element={<Customers />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/coupons" element={<Coupons />} />
              <Route path="/achievements" element={<Rewards />} />
              <Route path="/points" element={<Points />} />
              <Route path="/community" element={<Community />} />
              <Route
                path="/reviews"
                element={<Navigate to="/products?tab=reviews" replace />}
              />
              <Route
                path="/challenges"
                element={<Navigate to="/achievements?tab=challenges" replace />}
              />
              <Route
                path="/missing-parts"
                element={<Navigate to="/orders?tab=missing-parts" replace />}
              />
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
