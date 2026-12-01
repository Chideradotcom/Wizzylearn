import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { readStorage, renderApp, TEST_USER } from "../../test/renderApp";

const ACCOUNT = { name: "Ada", email: "ada@example.com", password: "secret" };

// ---- Email / password -----------------------------------------------------

describe("Login with email and password", () => {
  it("logs in with a stored account and opens the dashboard", async () => {
    const { user } = renderApp("/login", { storage: { info: ACCOUNT } });

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByRole("heading", { name: "Welcome back, Ada" }),
    ).toBeInTheDocument();
    expect(readStorage("session")).toEqual({
      name: "Ada",
      email: "ada@example.com",
      provider: "password",
    });
  });

  it("rejects a wrong password", async () => {
    const { user } = renderApp("/login", { storage: { info: ACCOUNT } });
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "nope");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Incorrect email or password!",
    );
    expect(readStorage("session")).toBeNull();
  });

  it("shows an error (and doesn't crash) when no account exists yet", async () => {
    const { user } = renderApp("/login");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Incorrect email or password!",
    );
  });

  it("returns to the page that required login", async () => {
    const { user } = renderApp("/dashboard/flashcards", {
      storage: { info: ACCOUNT },
    });

    // Redirected to the login page first.
    await user.type(await screen.findByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(
      await screen.findByRole("button", { name: "Add Flashcard" }),
    ).toBeInTheDocument();
  });

  it("toggles password visibility both ways", async () => {
    const { user } = renderApp("/login");
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
  });

  it("links to the signup page", async () => {
    const { user } = renderApp("/login");
    await user.click(screen.getByRole("link", { name: "Signup" }));
    expect(
      screen.getByRole("heading", { name: "Join the fun now!!!" }),
    ).toBeInTheDocument();
  });
});

describe("Login when already signed in", () => {
  it("goes straight to the dashboard", async () => {
    renderApp("/login", { user: TEST_USER });
    expect(
      await screen.findByRole("heading", { name: "Welcome back, Ada" }),
    ).toBeInTheDocument();
  });
});
