export interface Article {
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string | null;
}

const BASE_URL = "https://newsapi.org/v2";
function apiKey(): string {
  return import.meta.env.VITE_NEWS_API_KEY ?? "";
}

export function isNewsConfigured(): boolean {
  return Boolean(apiKey());
}

interface NewsApiResponse {
  status: "ok" | "error";
  message?: string;
  articles?: Article[];
}

/** Top tech headlines, or a search across all articles when `query` is set. */
export async function fetchNews(
  query: string,
  signal: AbortSignal,
): Promise<Article[]> {
  const params = new URLSearchParams({ apiKey: apiKey() });
  let endpoint = "top-headlines";
  if (query) {
    endpoint = "everything";
    params.set("q", query);
  } else {
    params.set("country", "us");
    params.set("category", "technology");
  }

  const res = await fetch(`${BASE_URL}/${endpoint}?${params}`, { signal });
  const data = (await res.json()) as NewsApiResponse;
  if (data.status !== "ok") {
    throw new Error(data.message ?? `News request failed (${res.status})`);
  }
  // NewsAPI returns placeholder "[Removed]" entries for retracted articles.
  return (data.articles ?? []).filter(
    (a) => a.title && a.title !== "[Removed]",
  );
}
