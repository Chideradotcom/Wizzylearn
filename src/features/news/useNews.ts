import { useEffect, useState } from "react";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { fetchNews, isNewsConfigured, type Article } from "./newsApi";

interface Result {
  query: string;
  articles: Article[];
  error: string;
}

/** Loads headlines for `query` (debounced); stale requests are aborted. */
export function useNews(query: string) {
  const debounced = useDebouncedValue(query.trim(), 400);
  const [result, setResult] = useState<Result | null>(null);
  const configured = isNewsConfigured();

  useEffect(() => {
    if (!configured) return;
    const controller = new AbortController();
    fetchNews(debounced, controller.signal)
      .then((articles) => setResult({ query: debounced, articles, error: "" }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error ? err.message : "Failed to load news.";
        setResult({ query: debounced, articles: [], error: message });
      });
    return () => controller.abort();
  }, [debounced, configured]);

  if (!configured) {
    return {
      articles: [],
      loading: false,
      error:
        "News isn't set up yet: this site was built without VITE_NEWS_API_KEY. Set it (in .env.local, or your host's environment variables) and rebuild.",
    };
  }

  const current = result?.query === debounced ? result : null;
  return {
    articles: current?.articles ?? [],
    loading: current === null,
    error: current?.error ?? "",
  };
}
