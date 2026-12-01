// One-off door-delivery ("kurjeriu iki durų") fee in euro, shown on rental,
// mystery-box and merch checkouts. One fee covers a whole parcel. Mirrors
// COURIER_FEE_CENTS in supabase/functions/_shared/courier.ts — the server
// charges that value, so keep both equal.
export const COURIER_FEE = 10

// One-off door-delivery fee for merch orders, in euro. Merch only ships one
// way (no return parcel), so it costs less than the rental courier.
// Mirrors MERCH_COURIER_FEE_CENTS in supabase/functions/_shared/courier.ts.
export const MERCH_COURIER_FEE = 5

// Monthly door-delivery add-on on a subscription, in euro per month. Legenda
// (mega) includes door delivery for free. Mirrors HOME_DELIVERY_FEE_CENTS in
// supabase/functions/_shared/courier.ts.
export const HOME_DELIVERY_FEE = 10
