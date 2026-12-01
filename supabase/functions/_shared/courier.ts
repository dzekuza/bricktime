// One-off door-delivery ("kurjeriu iki durų") fee, in euro cents. One fee
// covers a whole parcel. Shared by create-merch-checkout,
// create-rental-courier-checkout and create-mystery-courier-checkout; the
// storefront mirrors it as COURIER_FEE in src/lib/courier.ts — keep both equal.
export const COURIER_FEE_CENTS = 1000

// One-off door-delivery fee for merch orders, in euro cents. Merch only ships
// one way, so it costs less. Mirrors MERCH_COURIER_FEE in src/lib/courier.ts.
export const MERCH_COURIER_FEE_CENTS = 500

// Monthly door-delivery add-on on a subscription, in euro cents per month.
// Legenda (mega) is exempt. Mirrors HOME_DELIVERY_FEE in src/lib/courier.ts.
export const HOME_DELIVERY_FEE_CENTS = 1000
