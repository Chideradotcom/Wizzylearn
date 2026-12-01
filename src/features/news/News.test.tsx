import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { renderApp, TEST_USER } from "../../test/renderApp";
import type { Article } from "./newsApi";

const toUrl = (input: string | URL | Request) =>
  new URL(input instanceof Request ? input.url : input);

const article = (n: number, extra: Partial<Article> = {}): Article => ({
  title: `Headline ${n}`,
  description: `Description ${n}`,
  url: `https://example.com/${n}`,
  urlToImage: null,
  publishedAt: "2026-11-30T10:00:00Z",
  ...extra,
});

/** Mock fetch: top headlines → `headlines`, searches → `search(q)`. */
function mockNewsApi(
  headlines: Article[],
  search: (q: string) => Article[] = () => [],
) {
  const fetchMock = vi.fn(async (input: string | URL | Request) => {
    const url = toUrl(input);
    const q = url.searchParams.get("q");
    const articles = q ? search(q) : headlines;
    return Response.json({ status: "ok", articles });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function renderNews() {
  vi.stubEnv("VITE_NEWS_API_KEY", "test-key");
  return renderApp("/dashboard/news", { user: TEST_USER });
}

const requestedUrls = (fetchMock: ReturnType<typeof mockNewsApi>) =>
  fetchMock.mock.calls.map(([input]) => toUrl(input));

describe("News", () => {
  it("loads the latest tech headlines", async () => {
    const fetchMock = mockNewsApi([article(1), article(2)]);
    renderNews();

    expect(screen.getByRole("status")).toHaveTextContent("Loading...");
    expect(
      await screen.findByRole("link", { name: "Headline 1" }),
    ).toHaveAttribute("href", "https://example.com/1");
    expect(screen.getByRole("link", { name: "Headline 2" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    expect(screen.getByText("Description 1")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    const [url] = requestedUrls(fetchMock);
    expect(url.pathname).toBe("/v2/top-headlines");
    expect(url.searchParams.get("category")).toBe("technology");
    expect(url.searchParams.get("apiKey")).toBe("test-key");
  });

  it("hides articles NewsAPI marks as [Removed]", async () => {
    mockNewsApi([article(1), article(2, { title: "[Removed]" })]);
    renderNews();
    await screen.findByRole("link", { name: "Headline 1" });
    expect(screen.queryByText("[Removed]")).not.toBeInTheDocument();
  });

  it("searches only once the user stops typing for 400ms (debounced)", async () => {
    // Fake timers make the debounce deterministic (no real-time gaps).
    vi.useFakeTimers();
    const advance = (ms: number) =>
      act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
      });
    const fetchMock = mockNewsApi([article(1)], (q) => [
      article(99, { title: `Result for ${q}` }),
    ]);
    renderNews();
    await advance(0);
    expect(
      screen.getByRole("link", { name: "Headline 1" }),
    ).toBeInTheDocument();

    const search = screen.getByRole("searchbox", { name: "Search news" });
    const searches = () =>
      requestedUrls(fetchMock).filter((u) => u.searchParams.has("q"));

    // Keystrokes 300ms apart: each one restarts the 400ms wait.
    for (const value of ["r", "re", "rea", "reac", "react"]) {
      fireEvent.change(search, { target: { value } });
      await advance(300);
    }
    expect(searches()).toHaveLength(0);

    await advance(100);
    expect(searches().map((u) => u.searchParams.get("q"))).toEqual(["react"]);
    expect(searches()[0].pathname).toBe("/v2/everything");
    expect(
      screen.getByRole("link", { name: "Result for react" }),
    ).toBeInTheDocument();
  });

  it("goes back to headlines when the search is cleared", async () => {
    mockNewsApi([article(1)], () => [article(2)]);
    const { user } = renderNews();
    const search = screen.getByRole("searchbox", { name: "Search news" });

    await user.type(search, "ai");
    await screen.findByRole("link", { name: "Headline 2" });
    await user.clear(search);
    expect(
      await screen.findByRole("link", { name: "Headline 1" }),
    ).toBeInTheDocument();
  });

  it("says when nothing was found", async () => {
    mockNewsApi([]);
    renderNews();
    expect(await screen.findByText("No news found.")).toBeInTheDocument();
  });

  it("shows NewsAPI error messages", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json(
          { status: "error", message: "Your API key is invalid." },
          { status: 401 },
        ),
      ),
    );
    renderNews();
    expect(
      await screen.findByText("Your API key is invalid."),
    ).toBeInTheDocument();
  });

  it("shows a setup message and makes no request when no API key is set", async () => {
    vi.useFakeTimers();
    const fetchMock = mockNewsApi([article(1)]);
    renderApp("/dashboard/news", { user: TEST_USER });

    expect(screen.getByRole("status")).toHaveTextContent(
      /News isn't set up yet/,
    );
    // Let any debounce or async work run before checking.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_000);
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to a placeholder image when an article has none", async () => {
    mockNewsApi([article(1)]);
    const { container } = renderNews();
    await screen.findByRole("link", { name: "Headline 1" });
    await waitFor(() =>
      expect(container.querySelector("article img")).toHaveAttribute(
        "src",
        "https://picsum.photos/600",
      ),
    );
  });
});
