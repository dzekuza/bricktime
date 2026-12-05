// Tiptap wraps the text of every list item and table cell in a <p>, keeps table
// header rows in <tbody> and adds column widths. The storefront and the articles
// already saved use plain markup, so it is restored before the body is stored.
export function toCleanArticleHtml(html: string): string {
  const doc = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    "text/html"
  )
  for (const item of Array.from(doc.body.querySelectorAll("li, th, td"))) {
    unwrapLoneParagraph(item)
  }
  for (const table of Array.from(doc.body.querySelectorAll("table"))) {
    toPlainTable(table)
  }
  return doc.body.innerHTML
}

function unwrapLoneParagraph(element: Element) {
  const children = Array.from(element.children)
  const onlyChild = children[0]
  if (
    children.length === 1 &&
    onlyChild.tagName === "P" &&
    element.textContent?.trim() === onlyChild.textContent?.trim()
  ) {
    onlyChild.replaceWith(...Array.from(onlyChild.childNodes))
  }
}

function toPlainTable(table: HTMLTableElement) {
  table.removeAttribute("style")
  table.querySelector(":scope > colgroup")?.remove()
  for (const cell of Array.from(table.querySelectorAll("th, td"))) {
    for (const name of ["colspan", "rowspan"]) {
      if (cell.getAttribute(name) === "1") cell.removeAttribute(name)
    }
  }
  moveHeaderRows(table)
}

function moveHeaderRows(table: HTMLTableElement) {
  const body = table.tBodies[0]
  if (!body || table.tHead) return
  const rows = Array.from(body.rows)
  const firstDataRow = rows.findIndex((row) =>
    Array.from(row.cells).some((cell) => cell.tagName !== "TH")
  )
  // No data row means the whole table is its header.
  const headerCount = firstDataRow === -1 ? rows.length : firstDataRow
  if (headerCount === 0) return
  table.createTHead().append(...rows.slice(0, headerCount))
  if (body.rows.length === 0) body.remove()
}
