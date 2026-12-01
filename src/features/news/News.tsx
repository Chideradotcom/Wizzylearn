import { useState } from "react";
import { useNews } from "./useNews";
import "./News.css";

const DEFAULT_IMAGE = "https://picsum.photos/600";

export default function News() {
  const [query, setQuery] = useState("");
  const { articles, loading, error } = useNews(query);

  let message = "";
  if (loading) message = "Loading...";
  else if (error) message = error;
  else if (articles.length === 0) message = "No news found.";

  return (
    <section className="feature-section news-feature">
      <div className="news-header">
        <h2>Latest News</h2>
        <input
          type="search"
          className="news-search-input"
          placeholder="Search"
          aria-label="Search news"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="news-content-wrapper">
        {!loading &&
          articles.map((article, i) => (
            <article className="news-card" key={`${article.url}-${i}`}>
              <div className="news-card-image-wrapper">
                <img
                  src={article.urlToImage ?? DEFAULT_IMAGE}
                  alt=""
                  loading="lazy"
                  onError={(e) => {
                    if (e.currentTarget.src !== DEFAULT_IMAGE)
                      e.currentTarget.src = DEFAULT_IMAGE;
                  }}
                />
              </div>
              <div className="news-card-content">
                {article.publishedAt && (
                  <span className="news-card-date">
                    {new Date(article.publishedAt).toLocaleString()}
                  </span>
                )}
                <h2 className="news-card-title">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {article.title}
                  </a>
                </h2>
                <p className="news-card-description">
                  {article.description ?? ""}
                </p>
              </div>
            </article>
          ))}
      </div>

      {message && (
        <h3 className="news-show-message" role="status">
          {message}
        </h3>
      )}
    </section>
  );
}
