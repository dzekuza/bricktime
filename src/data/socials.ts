import { SOCIAL_URLS } from "../../scripts/seo-shared.mjs"

export type Social = {
  label: string
  href: string
}

// NOTE: the Facebook page has no vanity username, so its canonical URL is the
// numeric profile id that facebook.com/share/1DJZPNZXr2/ redirects to.
export const socials: Social[] = [
  {
    label: "Facebook",
    href: SOCIAL_URLS[0],
  },
  { label: "Instagram", href: SOCIAL_URLS[1] },
  { label: "TikTok", href: SOCIAL_URLS[2] },
]
