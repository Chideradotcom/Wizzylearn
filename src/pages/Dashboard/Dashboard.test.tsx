import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { readStorage, renderApp, TEST_USER } from "../../test/renderApp";

describe("Dashboard access", () => {
  it.each(["/dashboard", "/dashboard/tasks", "/dashboard/news"])(
    "redirects %s to login when signed out",
    async (path) => {
      renderApp(path);
      expect(
        await screen.findByRole("heading", { name: "Welcome back!" }),
      ).toBeInTheDocument();
    },
  );
});

describe("Dashboard", () => {
  it("greets the signed-in user", () => {
    renderApp("/dashboard", { user: TEST_USER });
    expect(
      screen.getByRole("heading", { name: "Welcome back, Ada" }),
    ).toBeInTheDocument();
  });

  it("navigates between features with the header links", async () => {
    const { user } = renderApp("/dashboard", { user: TEST_USER });
    const nav = screen.getByRole("navigation");

    const cases: [string, string][] = [
      ["Tasks", "Todo List"],
      ["Flashcard", "No flashcards yet."],
      ["Focus", "Pomodoro Timer"],
      ["News", "Latest News"],
      ["Home", "Welcome back, Ada"],
    ];
    for (const [link, marker] of cases) {
      await user.click(screen.getByRole("link", { name: link }));
      expect(screen.getByText(marker)).toBeInTheDocument();
      expect(nav.querySelector("a[aria-current=page]")).toHaveTextContent(link);
    }
  });

  it("opens features from the home cards", async () => {
    const { user } = renderApp("/dashboard", { user: TEST_USER });
    await user.click(screen.getByRole("link", { name: /Flashcards/ }));
    expect(
      screen.getByRole("button", { name: "Add Flashcard" }),
    ).toBeInTheDocument();
  });

  it("'Start today's Session' opens the focus timer", async () => {
    const { user } = renderApp("/dashboard", { user: TEST_USER });
    await user.click(
      screen.getByRole("link", { name: "Start today's Session" }),
    );
    expect(
      screen.getByRole("heading", { name: "Pomodoro Timer" }),
    ).toBeInTheDocument();
  });

  it("logs out: clears the session and protects the dashboard again", async () => {
    const { user } = renderApp("/dashboard/tasks", { user: TEST_USER });
    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(
      await screen.findByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
    expect(readStorage("session")).toBeNull();
  });
});
