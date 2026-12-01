import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

// githubAuth caches the Firebase import in module state, so each test loads
// a fresh copy of the module.
const firebase = vi.hoisted(() => ({
  failNextLoad: false,
  signInWithPopup: vi.fn(),
}));

vi.mock("firebase/app", () => ({
  initializeApp: () => {
    if (firebase.failNextLoad) {
      firebase.failNextLoad = false;
      throw new TypeError("Failed to fetch dynamically imported module");
    }
    return {};
  },
  getApps: () => [],
}));
vi.mock("firebase/auth", () => ({
  getAuth: () => ({}),
  GithubAuthProvider: class {},
  signInWithPopup: firebase.signInWithPopup,
  signOut: vi.fn(),
}));

async function loadModule() {
  vi.resetModules();
  return import("./githubAuth");
}

beforeEach(() => {
  for (const [key, value] of Object.entries({
    VITE_FIREBASE_API_KEY: "key",
    VITE_FIREBASE_AUTH_DOMAIN: "wizzy.firebaseapp.com",
    VITE_FIREBASE_PROJECT_ID: "wizzy",
    VITE_FIREBASE_APP_ID: "app-id",
  })) {
    vi.stubEnv(key, value);
  }
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("githubSignIn", () => {
  it("reports a failed Firebase load as a sign-in error, then retries next time", async () => {
    const { githubSignIn } = await loadModule();
    firebase.failNextLoad = true;

    await expect(githubSignIn()).rejects.toThrow(
      "Couldn't sign in with GitHub. Please try again.",
    );
    expect(firebase.signInWithPopup).not.toHaveBeenCalled();

    firebase.signInWithPopup.mockResolvedValueOnce({
      user: { displayName: null, email: "linus@example.com", photoURL: null },
    });
    await expect(githubSignIn()).resolves.toMatchObject({
      name: "linus",
      provider: "github",
    });
  });

  it("is not configured unless all four Firebase settings are set", async () => {
    vi.stubEnv("VITE_FIREBASE_APP_ID", "");
    const { githubSignIn, isGithubConfigured } = await loadModule();
    expect(isGithubConfigured()).toBe(false);
    await expect(githubSignIn()).rejects.toThrow(/isn't set up yet/);
  });
});
