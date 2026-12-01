/** Page titles by route; drives the document title and the breadcrumb. */
export const ROUTE_TITLES: Record<string, string> = {
  "/": "Home",
  "/analytics": "Analytics",
  "/products": "Lego products",
  "/merch": "Merch",
  "/content": "Content",
  "/articles": "Articles",
  "/sales": "Sales",
  "/orders": "Orders",
  "/plans": "Plans",
  "/coupons": "Coupons",
  "/gift-cards": "Gift cards",
  "/subscribers": "Customers",
  "/achievements": "Rewards",
  "/points": "Points",
  "/challenges": "Challenges",
  "/community": "Community",
  "/settings": "Settings",
}

const APP_NAME = "BRICKTIME Admin"

export function getRouteTitle(pathname: string): string {
  return ROUTE_TITLES[pathname] ?? "Page"
}

export function getDocumentTitle(pathname: string): string {
  return `${getRouteTitle(pathname)} | ${APP_NAME}`
}
