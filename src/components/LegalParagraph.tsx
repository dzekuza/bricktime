const BULLET_PREFIX = "• "

const TEXT_CLASS = "text-[15px] leading-7 text-ink/74 md:text-[16px]"

// Legal pages are edited in admin as plain text, where a paragraph made only of
// "• " lines is a list. This lets a list sit mid-section, as in the lawyers'
// documents, instead of only in the trailing `bullets` block.
export function LegalParagraph({ text }: { text: string }) {
  const lines = text.split("\n").filter((line) => line.trim() !== "")
  const isList =
    lines.length > 0 && lines.every((line) => line.startsWith(BULLET_PREFIX))

  if (!isList) return <p className={TEXT_CLASS}>{text}</p>

  return (
    <ul className="grid gap-3">
      {lines.map((line) => (
        <li key={line} className={`flex gap-3 ${TEXT_CLASS}`}>
          <span className="mt-[11px] h-2.5 w-2.5 shrink-0 rounded-full border border-ink/25 bg-brand-yellow" />
          <span>{line.slice(BULLET_PREFIX.length)}</span>
        </li>
      ))}
    </ul>
  )
}
