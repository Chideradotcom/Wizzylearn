import { useState } from "react";
import { useNews } from "./useNews";
import { FeatureSection } from "../../components/FeatureSection/FeatureSection";
import styles from "./News.module.css";

const DEFAULT_IMAGE = "https://picsum.photos/600";

export default function News() {
  const [query, setQuery] = useState("");
  const { articles, loading, error } = useNews(query);

  let message = "";
  if (loading) message = "Loading...";
  else if (error) message = error;
  else if (articles.length === 0) message = "No news found.";

  return (
    <FeatureSection flush className="py-8">
      <div className="from-violet to-pink mb-4 flex items-center justify-between gap-2.5 rounded-t-2xl bg-linear-to-r px-8 py-4 max-md:mx-auto max-md:w-[95vw] max-md:flex-col max-md:px-2 max-md:py-4">
        <h2 className="text-[1.5em] font-bold">Latest News</h2>
        <input
          type="search"
          className="w-56 rounded-md bg-white/10 px-3 py-2.5 outline-none placeholder:text-white/75 max-md:w-full"
          placeholder="Search"
          aria-label="Search news"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-6 px-8 py-4 max-md:gap-3 max-md:p-2">
        {!loading &&
          articles.map((article, i) => (
            <article
              key={`${article.url}-${i}`}
              className={`${styles.card} bg-ink flex flex-col overflow-hidden rounded-2xl`}
            >
              <div className="h-[180px] overflow-hidden">
                <img
                  src={article.urlToImage ?? DEFAULT_IMAGE}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                  onError={(e) => {
                    if (e.currentTarget.src !== DEFAULT_IMAGE)
                      e.currentTarget.src = DEFAULT_IMAGE;
                  }}
                />
              </div>
              <div className="p-4">
                {article.publishedAt && (
                  <span className="text-[0.95rem] text-[#bdbdbd]">
                    {new Date(article.publishedAt).toLocaleString()}
                  </span>
                )}
                <h2 className="mt-1 mb-2 text-lg">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold font-semibold hover:underline"
                  >
                    {article.title}
                  </a>
                </h2>
                <p className="text-[0.95rem] text-[#bdbdbd]">
                  {article.description ?? ""}
                </p>
              </div>
            </article>
          ))}
      </div>

      {message && (
        <h3
          role="status"
          className="text-pink mt-4 px-4 text-center text-[1.17em] font-bold"
        >
          {message}
        </h3>
      )}
    </FeatureSection>
  );
}
