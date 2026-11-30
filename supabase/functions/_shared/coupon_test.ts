import { assertEquals } from "jsr:@std/assert@1"

import { couponAppliesTo } from "./coupon.ts"

const MONTHLY_ONLY = {
  applies_to_merch: false,
  applies_to_monthly: true,
  applies_to_annual: false,
}

Deno.test("a monthly-only code covers monthly and nothing else", () => {
  assertEquals(couponAppliesTo(MONTHLY_ONLY, "monthly"), true)
  assertEquals(couponAppliesTo(MONTHLY_ONLY, "annual"), false)
  assertEquals(couponAppliesTo(MONTHLY_ONLY, "merch"), false)
})

Deno.test("the migration defaults keep a code off annual", () => {
  const defaults = {
    applies_to_merch: true,
    applies_to_monthly: true,
    applies_to_annual: false,
  }
  assertEquals(couponAppliesTo(defaults, "merch"), true)
  assertEquals(couponAppliesTo(defaults, "monthly"), true)
  assertEquals(couponAppliesTo(defaults, "annual"), false)
})

Deno.test("a promotion can be allowed to stack with annual", () => {
  const annualPromo = { ...MONTHLY_ONLY, applies_to_annual: true }
  assertEquals(couponAppliesTo(annualPromo, "annual"), true)
})
