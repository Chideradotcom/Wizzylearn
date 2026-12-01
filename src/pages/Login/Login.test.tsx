import { screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { readStorage, renderApp } from "../../test/renderApp";

// ---- Mocks for the two social providers -----------------------------------

const google = vi.hoisted(() => ({
  outcome: "success" as "success" | "denied" | "popup-blocked",
  logout: vi.fn(),
}));

interface GoogleLoginOptions {
  onSuccess: (res: { access_token: string }) => void;
  onError: (err: { error: string }) => void;
  onNonOAuthError: (err: { type: string }) => void;
}

vi.mock("@react-oauth/google", () => ({
  GoogleOAuthProvider: ({ children }: { children: ReactNode }) => children,
  useGoogleOAuth: () => ({ scriptLoadedSuccessfully: true }),
  useGoogleLogin: (opts: GoogleLoginOptions) => () => {
    if (google.outcome === "success")
      opts.onSuccess({ access_token: "google-token" });
    else if (google.outcome === "denied")
      opts.onError({ error: "access_denied" });
    else opts.onNonOAuthError({ type: "popup_failed_to_open" });
  },
  googleLogout: google.logout,
}));

const firebase = vi.hoisted(() => ({
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock("firebase/app", () => ({
  initializeApp: () => ({}),
  getApps: () => [],
}));
vi.mock("firebase/auth", () => ({
  getAuth: () => ({}),
  GithubAuthProvider: class {},
  signInWithPopup: firebase.signInWithPopup,
  signOut: firebase.signOut,
}));

function configureGoogle() {
  vi.stubEnv("VITE_GOOGLE_CLIENT_ID", "client-id.apps.googleusercontent.com");
}

function configureGithub() {
  vi.stubEnv("VITE_FIREBASE_API_KEY", "key");
  vi.stubEnv("VITE_FIREBASE_AUTH_DOMAIN", "wizzy.firebaseapp.com");
  vi.stubEnv("VITE_FIREBASE_PROJECT_ID", "wizzy");
  vi.stubEnv("VITE_FIREBASE_APP_ID", "app-id");
}

const ACCOUNT = { name: "Ada", email: "ada@example.com", password: "secret" };

beforeEach(() => {
  google.outcome = "success";
});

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

// ---- Social sign-in ------------------------------------------------------

describe("Social sign-in buttons", () => {
  it("offers Google and GitHub, not Facebook", () => {
    renderApp("/login");
    expect(
      screen.getByRole("button", { name: "Sign in with Google" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Facebook/ }),
    ).not.toBeInTheDocument();
  });

  it("explains when Google isn't configured", async () => {
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with Google" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      /VITE_GOOGLE_CLIENT_ID/,
    );
  });

  it("explains when GitHub isn't configured", async () => {
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Sign in with GitHub isn't set up yet/,
    );
    expect(firebase.signInWithPopup).not.toHaveBeenCalled();
  });
});

describe("Sign in with Google (@react-oauth/google)", () => {
  it("fetches the Google profile with the access token and opens the dashboard", async () => {
    configureGoogle();
    const fetchMock = vi.fn(async () =>
      Response.json({
        name: "Grace Hopper",
        email: "grace@example.com",
        picture: "https://img/g.png",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with Google" }),
    );

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back, Grace Hopper",
      }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: "Bearer google-token" },
      },
    );
    expect(
      screen.getByRole("img", { name: "Grace Hopper's profile" }),
    ).toHaveAttribute("src", "https://img/g.png");
    expect(readStorage("session")).toMatchObject({
      provider: "google",
      email: "grace@example.com",
    });
  });

  it("shows a message when the user cancels", async () => {
    configureGoogle();
    google.outcome = "denied";
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with Google" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Google sign-in was cancelled.",
    );
    expect(
      screen.getByRole("button", { name: "Sign in with Google" }),
    ).toBeEnabled();
  });

  it("asks to allow popups when the popup is blocked", async () => {
    configureGoogle();
    google.outcome = "popup-blocked";
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with Google" }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      /blocked the sign-in popup/,
    );
  });

  it("shows an error if the profile request fails", async () => {
    configureGoogle();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 401 })),
    );
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with Google" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't sign in with Google. Please try again.",
    );
    expect(readStorage("session")).toBeNull();
  });

  it("calls googleLogout when a Google user logs out", async () => {
    configureGoogle();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ name: "Grace", email: "g@x.com" })),
    );
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with Google" }),
    );
    await screen.findByRole("heading", { name: "Welcome back, Grace" });

    await user.click(screen.getByRole("button", { name: "Logout" }));
    expect(
      await screen.findByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
    expect(google.logout).toHaveBeenCalledOnce();
  });
});

describe("Sign in with GitHub (Firebase)", () => {
  it("signs in through the Firebase popup and opens the dashboard", async () => {
    configureGithub();
    firebase.signInWithPopup.mockResolvedValueOnce({
      user: {
        displayName: "Linus",
        email: "linus@example.com",
        photoURL: null,
      },
    });

    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    );

    expect(
      await screen.findByRole("heading", { name: "Welcome back, Linus" }),
    ).toBeInTheDocument();
    expect(firebase.signInWithPopup).toHaveBeenCalledOnce();
    expect(readStorage("session")).toMatchObject({ provider: "github" });
  });

  it("returns to the page that required login", async () => {
    configureGithub();
    firebase.signInWithPopup.mockResolvedValueOnce({
      user: {
        displayName: "Linus",
        email: "linus@example.com",
        photoURL: null,
      },
    });
    const { user } = renderApp("/dashboard/tasks");
    await user.click(
      await screen.findByRole("button", { name: "Sign in with GitHub" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Todo List" }),
    ).toBeInTheDocument();
  });

  it("explains a closed popup", async () => {
    configureGithub();
    firebase.signInWithPopup.mockRejectedValueOnce({
      code: "auth/popup-closed-by-user",
    });
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "GitHub sign-in was cancelled.",
    );
  });

  it("explains when GitHub isn't enabled in Firebase", async () => {
    configureGithub();
    firebase.signInWithPopup.mockRejectedValueOnce({
      code: "auth/operation-not-allowed",
    });
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /isn't enabled in the Firebase console/,
    );
  });

  it("signs out of Firebase on logout", async () => {
    configureGithub();
    firebase.signInWithPopup.mockResolvedValueOnce({
      user: {
        displayName: "Linus",
        email: "linus@example.com",
        photoURL: null,
      },
    });
    const { user } = renderApp("/login");
    await user.click(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    );
    await screen.findByRole("heading", { name: "Welcome back, Linus" });

    await user.click(screen.getByRole("button", { name: "Logout" }));
    await screen.findByRole("heading", { name: "Welcome back!" });
    expect(firebase.signOut).toHaveBeenCalledOnce();
  });
});
