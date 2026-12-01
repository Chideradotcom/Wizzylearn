import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { renderApp } from "../../test/renderApp";

describe("Landing page", () => {
  it("shows the pitch", () => {
    renderApp("/");
    for (const text of ["Study smarter", "Stay Focused", "Move sharper"]) {
      expect(
        screen.getByRole("heading", { name: new RegExp(text) }),
      ).toBeInTheDocument();
    }
  });

  it("'Get Started today' goes to signup", async () => {
    const { user } = renderApp("/");
    await user.click(screen.getByRole("link", { name: "Get Started today" }));
    expect(
      screen.getByRole("heading", { name: "Join the fun now!!!" }),
    ).toBeInTheDocument();
  });

  it("header and footer link to signup and login", async () => {
    const { user } = renderApp("/");
    await user.click(screen.getByRole("link", { name: "Join Now" }));
    expect(
      screen.getByRole("heading", { name: "Join the fun now!!!" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "WizzyLearn" }));
    await user.click(screen.getByRole("link", { name: "Login" }));
    expect(
      screen.getByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
  });

  it("sends unknown URLs to the landing page", () => {
    renderApp("/does-not-exist");
    expect(
      screen.getByRole("link", { name: "Get Started today" }),
    ).toBeInTheDocument();
  });
});
