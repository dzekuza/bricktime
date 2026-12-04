type PageHeaderImageProps = {
  src: string | null | undefined
  alt: string
}

const FRAME_CLASS =
  "aspect-[2/1] w-full rounded-2xl border-2 border-ink shadow-[6px_6px_0_var(--color-ink)]"

const BLANK_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="

export function PageHeaderImage({ src, alt }: PageHeaderImageProps) {
  if (src === null) return null

  return (
    <div className="hidden lg:block">
      {src ? (
        // Below lg the frame is hidden, so the photo is not downloaded there.
        <picture>
          <source media="(min-width: 1024px)" srcSet={src} />
          <img
            src={BLANK_IMAGE}
            alt={alt}
            className={`${FRAME_CLASS} object-cover`}
          />
        </picture>
      ) : (
        <div className={`${FRAME_CLASS} animate-pulse bg-cream`} />
      )}
    </div>
  )
}
