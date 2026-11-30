type ReleaseFields = {
  release_date?: unknown
  early_access_hours?: unknown
  early_access_tiers?: unknown
}

/**
 * Whether a product may be listed yet. A future `release_date` keeps it hidden
 * until it lands; plans in `early_access_tiers` see it `early_access_hours`
 * before that.
 */
export function isProductReleased(
  row: ReleaseFields,
  userPlan: string | null,
  now: number
): boolean {
  const releaseDate = row.release_date as string | null | undefined
  if (!releaseDate) return true
  const releaseAt = new Date(releaseDate).getTime()
  if (now >= releaseAt) return true

  const earlyHours = (row.early_access_hours as number | null) ?? 0
  const earlyTiers = (row.early_access_tiers as string[] | null) ?? []
  return (
    userPlan !== null &&
    earlyTiers.includes(userPlan) &&
    now >= releaseAt - earlyHours * 3600 * 1000
  )
}
