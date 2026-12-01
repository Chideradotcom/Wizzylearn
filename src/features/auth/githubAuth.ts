import { AuthError, saveSession } from "./session";
import type { User } from "./types";

// GitHub sign-in goes through Firebase Auth (GitHub OAuth needs a server-side
// secret, which Firebase holds for us).

function firebaseConfig() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export function isGithubConfigured(): boolean {
  return Object.values(firebaseConfig()).every(Boolean);
}

export const GITHUB_NOT_CONFIGURED =
  "Sign in with GitHub isn't set up yet: this site was built without the VITE_FIREBASE_* keys. Set them (in .env.local, or your host's environment variables) and rebuild.";

// Firebase is loaded on demand so it only costs bandwidth on the auth pages.
let firebasePromise: ReturnType<typeof loadFirebase> | null = null;

async function loadFirebase() {
  const [{ initializeApp, getApps }, authModule] = await Promise.all([
    import("firebase/app"),
    import("firebase/auth"),
  ]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig());
  return { auth: authModule.getAuth(app), authModule };
}

function getFirebaseAuth() {
  firebasePromise ??= loadFirebase().catch((error: unknown) => {
    firebasePromise = null; // allow a retry, e.g. after being offline
    throw error;
  });
  return firebasePromise;
}

/**
 * Start downloading Firebase before the user clicks. Browsers only allow a
 * popup straight after a click, so signInWithPopup must not wait on the network.
 */
export function preloadGithubSignIn() {
  if (isGithubConfigured()) getFirebaseAuth().catch(() => {});
}

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/popup-closed-by-user": "GitHub sign-in was cancelled.",
  "auth/user-cancelled": "GitHub sign-in was cancelled.",
  "auth/cancelled-popup-request": "GitHub sign-in was cancelled.",
  "auth/popup-blocked":
    "Your browser blocked the sign-in popup. Allow popups and try again.",
  "auth/account-exists-with-different-credential":
    "An account already exists with this email using a different sign-in method.",
  "auth/operation-not-allowed":
    "GitHub sign-in isn't enabled in the Firebase console.",
  "auth/unauthorized-domain":
    "This domain isn't authorised for sign-in. Add it in Firebase > Authentication > Settings.",
  "auth/network-request-failed":
    "Network error. Check your connection and try again.",
};

export async function githubSignIn(): Promise<User> {
  if (!isGithubConfigured()) throw new AuthError(GITHUB_NOT_CONFIGURED);

  try {
    const { auth, authModule } = await getFirebaseAuth();
    const { user: fbUser } = await authModule.signInWithPopup(
      auth,
      new authModule.GithubAuthProvider(),
    );
    const user: User = {
      name: fbUser.displayName ?? fbUser.email?.split("@")[0] ?? "friend",
      email: fbUser.email ?? "",
      photoURL: fbUser.photoURL,
      provider: "github",
    };
    saveSession(user);
    return user;
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    const friendly = FIREBASE_ERRORS[code];
    if (!friendly) console.error("GitHub sign-in failed", error);
    throw new AuthError(
      friendly ?? "Couldn't sign in with GitHub. Please try again.",
      {
        cause: error,
      },
    );
  }
}

export async function githubSignOut() {
  if (!isGithubConfigured()) return;
  const { auth, authModule } = await getFirebaseAuth();
  await authModule.signOut(auth);
}
