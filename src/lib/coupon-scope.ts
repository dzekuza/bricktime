// Mirrors supabase/functions/_shared/coupon.ts. The edge functions enforce
// the scope; this only keeps the previews from showing a discount the
// checkout would then refuse.
export type CouponTarget = "merch" | "monthly" | "annual"

export type CouponScope = {
  applies_to_merch: boolean
  applies_to_monthly: boolean
  applies_to_annual: boolean
}

export const COUPON_SCOPE_COLUMNS =
  "applies_to_merch, applies_to_monthly, applies_to_annual"

export const COUPON_NOT_APPLICABLE = "Šis kodas šiam pirkiniui netaikomas"

export function couponAppliesTo(
  scope: CouponScope,
  target: CouponTarget
): boolean {
  if (target === "merch") return scope.applies_to_merch
  if (target === "annual") return scope.applies_to_annual
  return scope.applies_to_monthly
}
