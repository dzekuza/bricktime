import Nav from "@/components/Nav"
import Footer from "@/components/Footer"
import { Seo } from "@/components/Seo"
import { ArticleCard } from "@/components/articles/ArticleCard"
import { useArticles } from "@/hooks/useArticles"
import { ARTICLES_PATH, LOAD_ERROR_TEXT } from "@/lib/articles"

const SKELETON_COUNT = 3

export default function Articles() {
  const { articles, isLoading, hasError } = useArticles()

  return (
    <>
      <Seo
        title="Straipsniai"
        description="Brick Time tinklaraštis – patarimai, kaip rinktis LEGO® rinkinius, konstravimo idėjos ir naujienos apie prenumeratą."
        path={ARTICLES_PATH}
      />
      <Nav />
      <main className="bg-paper text-ink">
        <section className="py-10 md:py-20">
          <div className="mx-auto max-w-[1320px] px-4 md:px-7">
            <p className="label-mono mb-3 text-ink/60">Tinklaraštis</p>
            <h1 className="heading-display text-d-xl mb-10 text-ink md:mb-14">
              Straipsniai
            </h1>
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                  <div
                    key={i}
                    className="brick-card h-[380px] animate-pulse bg-ink/10"
                  />
                ))}
              </div>
            ) : hasError ? (
              <p className="text-[17px] text-ink/65">{LOAD_ERROR_TEXT}</p>
            ) : articles.length === 0 ? (
              <p className="text-[17px] text-ink/65">
                Straipsnių dar nėra – užsuk netrukus.
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <li key={article.id}>
                    <ArticleCard article={article} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
