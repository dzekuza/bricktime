// Tiptap wraps every list item's text in a <p>. The storefront and the
// articles already saved use plain <li>text</li>, so a lone paragraph inside a
// list item is unwrapped before the body is stored.
export function toCleanArticleHtml(html: string): string {
  const doc = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    "text/html"
  )
  for (const item of Array.from(doc.body.querySelectorAll("li"))) {
    const children = Array.from(item.children)
    const onlyChild = children[0]
    if (
      children.length === 1 &&
      onlyChild.tagName === "P" &&
      item.textContent?.trim() === onlyChild.textContent?.trim()
    ) {
      onlyChild.replaceWith(...Array.from(onlyChild.childNodes))
    }
  }
  return doc.body.innerHTML
}
