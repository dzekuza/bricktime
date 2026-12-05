const OBJECT_PATH = "/storage/v1/object/public/"
const RENDER_PATH = "/storage/v1/render/image/public/"
const QUALITY = 75

/**
 * URL of a resized copy of a public Supabase Storage image. Anything else (local
 * files, SVG, GIF, other hosts) is returned unchanged.
 */
export function resizedImageUrl(src: string, width: number): string {
  if (!src.includes(OBJECT_PATH) || !/\.(jpe?g|png|webp)$/i.test(src))
    return src
  // Without resize=contain, a width-only request keeps the original height.
  return `${src.replace(OBJECT_PATH, RENDER_PATH)}?width=${width}&resize=contain&quality=${QUALITY}`
}
