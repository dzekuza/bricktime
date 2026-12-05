import { useState, type ComponentProps } from "react"
import { resizedImageUrl } from "@/lib/storage-image"

type StorageImageProps = Omit<ComponentProps<"img">, "src"> & {
  src: string
  /** Pixel width to request: about twice the largest rendered CSS width. */
  resizeWidth: number
}

/**
 * An <img> that loads a resized copy of a Storage upload, and falls back to the
 * original file if resizing fails (quota reached, unsupported or oversized file).
 */
export function StorageImage({
  src,
  resizeWidth,
  onError,
  alt,
  ...props
}: StorageImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const resized = resizedImageUrl(src, resizeWidth)
  const isOriginal = failedSrc === src || resized === src

  return (
    <img
      {...props}
      alt={alt}
      src={isOriginal ? src : resized}
      onError={(event) => {
        if (isOriginal) onError?.(event)
        else setFailedSrc(src)
      }}
    />
  )
}
