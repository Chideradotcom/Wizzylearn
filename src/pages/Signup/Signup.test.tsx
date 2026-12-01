import { screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { readStorage, renderApp, TEST_USER } from "../../test/renderApp";

describe("Signup", () => {
  it("keeps the Sign Up button disabled until the terms are accepted", async () => {
    const { user } = renderApp("/signup");
    const signUp = screen.getByRole("button", {
      name: "Sign Up",
      hidden: true,
    });
    expect(signUp).toBeDisabled();
    expect(signUp).toHaveClass("invisible");

    await user.click(screen.getByRole("checkbox", { name: "I agree" }));
    expect(signUp).toBeEnabled();
    expect(signUp).not.toHaveClass("invisible");
  });

  it("creates an account, then lets the user log in with it", async () => {
    const { user } = renderApp("/signup");
    await user.type(screen.getByLabelText("Name"), "  Ada  ");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("checkbox", { name: "I agree" }));
    await user.click(screen.getByRole("button", { name: "Sign Up" }));

    // Account stored under the original site's "info" key, name trimmed.
    expect(readStorage("info")).toEqual({
      name: "Ada",
      email: "ada@example.com",
      password: "secret",
    });
    expect(
      screen.getByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("button", { name: "Login" }));
    expect(
      await screen.findByRole("heading", { name: "Welcome back, Ada" }),
    ).toBeInTheDocument();
  });

  it("rejects a name that is only spaces", async () => {
    const { user } = renderApp("/signup");
    await user.type(screen.getByLabelText("Name"), "   ");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.type(screen.getByLabelText("Password"), "secret");
    await user.click(screen.getByRole("checkbox", { name: "I agree" }));
    await user.click(screen.getByRole("button", { name: "Sign Up" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please fill in the necessary information",
    );
    expect(readStorage("info")).toBeNull();
  });

  it("offers social sign-in and a link to login", async () => {
    const { user } = renderApp("/signup");
    expect(
      screen.getByRole("button", { name: "Sign in with Google" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Login" }));
    expect(
      screen.getByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
  });

  it("sends a signed-in user to the dashboard", async () => {
    renderApp("/signup", { user: TEST_USER });
    expect(
      await screen.findByRole("heading", { name: "Welcome back, Ada" }),
    ).toBeInTheDocument();
  });
});
