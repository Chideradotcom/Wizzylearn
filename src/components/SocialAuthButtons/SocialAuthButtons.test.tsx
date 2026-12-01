import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { readStorage, renderApp } from "../../test/renderApp";
import { GOOGLE_SCRIPT_FAILED } from "./GoogleSignInButton";

// ---- @react-oauth/google mock ----------------------------------------------
// Faithful to the real library's contract: the hooks throw outside
// <GoogleOAuthProvider>, the provider reports script load success/failure,
// and each popup outcome is controllable.

type GoogleOutcome =
  | "success"
  | "denied"
  | "popup-closed"
  | "popup-blocked"
  | "never"; // popup that never calls back

const google = vi.hoisted(() => ({
  outcome: "success" as GoogleOutcome,
  script: "loaded" as "loaded" | "loading" | "failed",
  providerClientId: null as string | null,
  loginOptions: null as Record<string, unknown> | null,
  logout: vi.fn(),
}));

interface LoginOptions {
  onSuccess: (res: { access_token: string }) => void;
  onError: (err: { error: string }) => void;
  onNonOAuthError: (err: { type: string }) => void;
}

vi.mock("@react-oauth/google", async () => {
  const { createContext, createElement, use, useEffect } =
    await import("react");
  const Ctx = createContext<{ loaded: boolean } | null>(null);
  const useRequiredProvider = () => {
    const ctx = use(Ctx);
    if (!ctx)
      throw new Error(
        "Google OAuth components must be used within GoogleOAuthProvider",
      );
    return ctx;
  };
  return {
    GoogleOAuthProvider: ({
      clientId,
      onScriptLoadError,
      children,
    }: {
      clientId: string;
      onScriptLoadError?: () => void;
      children: React.ReactNode;
    }) => {
      google.providerClientId = clientId;
      useEffect(() => {
        if (google.script === "failed") onScriptLoadError?.();
      }, [onScriptLoadError]);
      return createElement(
        Ctx,
        { value: { loaded: google.script === "loaded" } },
        children,
      );
    },
    useGoogleOAuth: () => ({
      scriptLoadedSuccessfully: useRequiredProvider().loaded,
    }),
    useGoogleLogin: (opts: LoginOptions & Record<string, unknown>) => {
      useRequiredProvider();
      google.loginOptions = opts;
      return () => {
        switch (google.outcome) {
          case "success":
            return opts.onSuccess({ access_token: "google-token" });
          case "denied":
            return opts.onError({ error: "access_denied" });
          case "popup-closed":
            return opts.onNonOAuthError({ type: "popup_closed" });
          case "popup-blocked":
            return opts.onNonOAuthError({ type: "popup_failed_to_open" });
          case "never":
            return undefined;
        }
      };
    },
    googleLogout: google.logout,
  };
});

// ---- Firebase (GitHub) mock -------------------------------------------------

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

// ---- Helpers ---------------------------------------------------------------

const CLIENT_ID = "client-id.apps.googleusercontent.com";

function configureGoogle() {
  vi.stubEnv("VITE_GOOGLE_CLIENT_ID", CLIENT_ID);
}

function configureGithub() {
  vi.stubEnv("VITE_FIREBASE_API_KEY", "key");
  vi.stubEnv("VITE_FIREBASE_AUTH_DOMAIN", "wizzy.firebaseapp.com");
  vi.stubEnv("VITE_FIREBASE_PROJECT_ID", "wizzy");
  vi.stubEnv("VITE_FIREBASE_APP_ID", "app-id");
}

/** Mock Google's userinfo endpoint. */
function mockGoogleProfile(profile: Record<string, string>) {
  const fetchMock = vi.fn(async () => Response.json(profile));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** Find a social button by its brand icon (its label changes to "Connecting…"). */
function socialButton(icon: string) {
  const button = screen
    .getAllByRole("button")
    .find((b) => b.querySelector(`.${icon}`));
  if (!button) throw new Error(`No button with icon .${icon}`);
  return button;
}
const googleButton = () => socialButton("fa-google");
const githubButton = () => socialButton("fa-github");
const GITHUB_USER = {
  user: { displayName: "Linus", email: "linus@example.com", photoURL: null },
};

beforeEach(() => {
  google.outcome = "success";
  google.script = "loaded";
  google.providerClientId = null;
  google.loginOptions = null;
});

// ---- Tests -----------------------------------------------------------------

describe("Social sign-in buttons", () => {
  it.each(["/login", "/signup"])(
    "%s offers Google and GitHub, not Facebook",
    (path) => {
      renderApp(path);
      expect(googleButton()).toBeInTheDocument();
      expect(githubButton()).toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: /Facebook/ }),
      ).not.toBeInTheDocument();
    },
  );

  it("explains when Google isn't configured (and loads no Google script)", async () => {
    const { user } = renderApp("/login");
    await user.click(googleButton());
    expect(screen.getByRole("alert")).toHaveTextContent(
      /VITE_GOOGLE_CLIENT_ID/,
    );
    expect(google.providerClientId).toBeNull();
  });

  it("explains when GitHub isn't configured", async () => {
    const { user } = renderApp("/login");
    await user.click(githubButton());
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Sign in with GitHub isn't set up yet/,
    );
    expect(firebase.signInWithPopup).not.toHaveBeenCalled();
  });

  it("doesn't load Google's script on pages without the button", () => {
    configureGoogle();
    renderApp("/");
    expect(google.providerClientId).toBeNull();
  });
});

describe("Sign in with Google (@react-oauth/google)", () => {
  it("uses the configured client ID and always shows the account chooser", () => {
    configureGoogle();
    renderApp("/login");
    expect(google.providerClientId).toBe(CLIENT_ID);
    expect(google.loginOptions).toMatchObject({ prompt: "select_account" });
  });

  it("fetches the profile with the access token and opens the dashboard", async () => {
    configureGoogle();
    const fetchMock = mockGoogleProfile({
      name: "Grace Hopper",
      email: "grace@example.com",
      picture: "https://img/g.png",
    });

    const { user } = renderApp("/login");
    await user.click(googleButton());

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
    expect(readStorage("session")).toEqual({
      name: "Grace Hopper",
      email: "grace@example.com",
      photoURL: "https://img/g.png",
      provider: "google",
    });
  });

  it("works from the signup page too", async () => {
    configureGoogle();
    mockGoogleProfile({ name: "Grace", email: "grace@example.com" });
    const { user } = renderApp("/signup");
    await user.click(googleButton());
    expect(
      await screen.findByRole("heading", { name: "Welcome back, Grace" }),
    ).toBeInTheDocument();
  });

  it("returns to the page that required login", async () => {
    configureGoogle();
    mockGoogleProfile({ name: "Grace", email: "grace@example.com" });
    const { user } = renderApp("/dashboard/news");
    await user.click(
      await screen.findByRole("button", { name: "Sign in with Google" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Latest News" }),
    ).toBeInTheDocument();
  });

  it("falls back to the email name when the profile has no name", async () => {
    configureGoogle();
    mockGoogleProfile({ email: "grace.h@example.com" });
    const { user } = renderApp("/login");
    await user.click(googleButton());
    expect(
      await screen.findByRole("heading", { name: "Welcome back, grace.h" }),
    ).toBeInTheDocument();
  });

  it("shows 'Connecting…' and locks both buttons while the profile loads", async () => {
    configureGoogle();
    let respond!: (res: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>((r) => (respond = r))),
    );

    const { user } = renderApp("/login");
    await user.click(googleButton());

    expect(googleButton()).toHaveTextContent("Connecting…");
    expect(googleButton()).toBeDisabled();
    expect(githubButton()).toBeDisabled();

    respond(new Response("nope", { status: 401 }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't sign in with Google. Please try again.",
    );
    expect(googleButton()).toHaveTextContent("Sign in with Google");
    expect(googleButton()).toBeEnabled();
    expect(githubButton()).toBeEnabled();
    expect(readStorage("session")).toBeNull();
  });

  it("shows a network error if the profile request can't be sent", async () => {
    configureGoogle();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new TypeError("Failed to fetch"))),
    );
    const { user } = renderApp("/login");
    await user.click(googleButton());
    expect(await screen.findByRole("alert")).toHaveTextContent(/Network error/);
  });

  it.each([
    ["denied", "Google sign-in was cancelled."],
    ["popup-closed", "Google sign-in was cancelled."],
    [
      "popup-blocked",
      "Your browser blocked the sign-in popup. Allow popups and try again.",
    ],
  ] as const)(
    "explains %s and leaves the buttons usable",
    async (outcome, message) => {
      configureGoogle();
      google.outcome = outcome;
      const { user } = renderApp("/login");
      await user.click(googleButton());
      expect(screen.getByRole("alert")).toHaveTextContent(message);
      expect(googleButton()).toBeEnabled();
      expect(githubButton()).toBeEnabled();
    },
  );

  it("doesn't get stuck if the popup never calls back", async () => {
    configureGoogle();
    google.outcome = "never";
    const { user } = renderApp("/login");
    await user.click(googleButton());
    expect(googleButton()).toHaveTextContent("Sign in with Google");
    expect(googleButton()).toBeEnabled();
    expect(githubButton()).toBeEnabled();
  });

  it("waits for Google's script before enabling the button", () => {
    configureGoogle();
    google.script = "loading";
    renderApp("/login");
    expect(googleButton()).toBeDisabled();
    expect(githubButton()).toBeEnabled();
  });

  it("explains when Google's script fails to load instead of staying disabled", async () => {
    configureGoogle();
    google.script = "failed";
    const { user } = renderApp("/login");
    expect(googleButton()).toBeEnabled();
    await user.click(googleButton());
    expect(screen.getByRole("alert")).toHaveTextContent(GOOGLE_SCRIPT_FAILED);
  });

  it("clears Google auto-select on logout, including after a reload", async () => {
    const { user } = renderApp("/dashboard", {
      user: { name: "Grace", email: "grace@example.com", provider: "google" },
    });
    await user.click(screen.getByRole("button", { name: "Logout" }));
    expect(
      await screen.findByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
    expect(google.logout).toHaveBeenCalledOnce();
    expect(readStorage("session")).toBeNull();
  });
});

describe("Sign in with GitHub (Firebase)", () => {
  it("signs in through the Firebase popup and opens the dashboard", async () => {
    configureGithub();
    firebase.signInWithPopup.mockResolvedValueOnce(GITHUB_USER);

    const { user } = renderApp("/login");
    await user.click(githubButton());

    expect(
      await screen.findByRole("heading", { name: "Welcome back, Linus" }),
    ).toBeInTheDocument();
    expect(firebase.signInWithPopup).toHaveBeenCalledOnce();
    expect(readStorage("session")).toMatchObject({
      provider: "github",
      email: "linus@example.com",
    });
  });

  it("returns to the page that required login", async () => {
    configureGithub();
    firebase.signInWithPopup.mockResolvedValueOnce(GITHUB_USER);
    const { user } = renderApp("/dashboard/tasks");
    await user.click(
      await screen.findByRole("button", { name: "Sign in with GitHub" }),
    );
    expect(
      await screen.findByRole("heading", { name: "Todo List" }),
    ).toBeInTheDocument();
  });

  it("shows 'Connecting…' and locks both buttons while the popup is open", async () => {
    configureGithub();
    let finish!: (v: typeof GITHUB_USER) => void;
    firebase.signInWithPopup.mockReturnValueOnce(
      new Promise((r) => (finish = r)),
    );

    const { user } = renderApp("/login");
    await user.click(githubButton());
    expect(
      await within(githubButton()).findByText("Connecting…"),
    ).toBeInTheDocument();
    expect(googleButton()).toBeDisabled();

    finish(GITHUB_USER);
    expect(
      await screen.findByRole("heading", { name: "Welcome back, Linus" }),
    ).toBeInTheDocument();
  });

  it.each([
    ["auth/popup-closed-by-user", "GitHub sign-in was cancelled."],
    ["auth/user-cancelled", "GitHub sign-in was cancelled."],
    [
      "auth/popup-blocked",
      "Your browser blocked the sign-in popup. Allow popups and try again.",
    ],
    [
      "auth/operation-not-allowed",
      "GitHub sign-in isn't enabled in the Firebase console.",
    ],
  ])("explains %s", async (code, message) => {
    configureGithub();
    firebase.signInWithPopup.mockRejectedValueOnce({ code });
    const { user } = renderApp("/login");
    await user.click(githubButton());
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(githubButton()).toBeEnabled();
  });

  it("falls back to a generic message (and logs) for unknown errors", async () => {
    configureGithub();
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    firebase.signInWithPopup.mockRejectedValueOnce({
      code: "auth/something-new",
    });
    const { user } = renderApp("/login");
    await user.click(githubButton());
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't sign in with GitHub. Please try again.",
    );
    expect(consoleError).toHaveBeenCalled();
  });

  it("signs out of Firebase on logout, including after a reload", async () => {
    configureGithub();
    const { user } = renderApp("/dashboard", {
      user: { name: "Linus", email: "linus@example.com", provider: "github" },
    });
    await user.click(screen.getByRole("button", { name: "Logout" }));
    expect(
      await screen.findByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
    expect(firebase.signOut).toHaveBeenCalledOnce();
  });

  it("still logs out locally if Firebase sign-out fails", async () => {
    configureGithub();
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});
    firebase.signOut.mockRejectedValueOnce(new Error("offline"));
    const { user } = renderApp("/dashboard", {
      user: { name: "Linus", email: "linus@example.com", provider: "github" },
    });
    await user.click(screen.getByRole("button", { name: "Logout" }));
    expect(
      await screen.findByRole("heading", { name: "Welcome back!" }),
    ).toBeInTheDocument();
    expect(readStorage("session")).toBeNull();
    expect(consoleWarn).toHaveBeenCalled();
  });
});
