type RentalAnswersProps = {
  items: { q: string; a: string }[]
}

export function RentalAnswers({ items }: RentalAnswersProps) {
  return (
    <section className="bg-paper py-12">
      <div className="mx-auto max-w-[1320px] px-4 md:px-7">
        <h2 className="heading-display text-d-md text-ink">
          LEGO® nuoma trumpai
        </h2>
        <dl className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
          {items.map((item) => (
            <div key={item.q}>
              <dt className="text-[18px] font-bold text-ink">{item.q}</dt>
              <dd className="mt-2 max-w-[56ch] text-[15px] leading-[1.65] text-ink/70">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
