// The body is raw HTML typed by an admin. A sandboxed iframe (no scripts, no
// same-origin) renders it without letting it run code inside the dashboard.
const PREVIEW_STYLES = `
  body { font: 16px/1.7 system-ui, sans-serif; color: #111; margin: 16px; }
  h2 { font-size: 1.5em; margin: 1.6em 0 .5em; }
  h3 { font-size: 1.2em; margin: 1.4em 0 .4em; }
  img { max-width: 100%; border-radius: 12px; }
  a { color: inherit; text-decoration-thickness: 2px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: start; vertical-align: top; }
`

export function ArticleBodyPreview({ html }: { html: string }) {
  return (
    <iframe
      title="Article preview"
      sandbox=""
      srcDoc={`<!doctype html><meta charset="utf-8"><style>${PREVIEW_STYLES}</style>${html}`}
      className="h-[420px] w-full rounded-md border bg-white"
    />
  )
}
