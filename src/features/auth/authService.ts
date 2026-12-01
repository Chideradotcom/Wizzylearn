import type { SignUpInput, SocialProvider, User } from "./types";

/** Thrown for problems we want to show the user verbatim. */
export class AuthError extends Error {}

// "info" is the key the original site used, kept so existing accounts still work.
const ACCOUNT_KEY = "info";
const SESSION_KEY = "session";

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function loadSession(): User | null {
  return readJSON<User>(SESSION_KEY);
}

function saveSession(user: User | null) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
}

/*
 * Email/password auth is local-only (same as the original site): the account
 * lives in this browser's localStorage. It's a demo, not real security.
 */
export function signUp({ name, email, password }: SignUpInput) {
  if (!name.trim() || !email.trim() || !password) {
    throw new AuthError("Please fill in the necessary information");
  }
  localStorage.setItem(
    ACCOUNT_KEY,
    JSON.stringify({ name: name.trim(), email: email.trim(), password }),
  );
}

export function logIn(email: string, password: string): User {
  const account = readJSON<SignUpInput>(ACCOUNT_KEY);
  if (
    !account ||
    account.email !== email.trim() ||
    account.password !== password
  ) {
    throw new AuthError("Incorrect email or password!");
  }
  const user: User = {
    name: account.name,
    email: account.email,
    provider: "password",
  };
  saveSession(user);
  return user;
}

// ---- Social sign-in (Firebase Auth) -------------------------------------

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isSocialSignInConfigured =
  Object.values(firebaseConfig).every(Boolean);

const PROVIDER_LABELS: Record<SocialProvider, string> = {
  google: "Google",
  facebook: "Facebook",
  github: "GitHub",
};

// Firebase is loaded on demand so it only costs bandwidth when someone uses it.
async function getFirebaseAuth() {
  const [{ initializeApp, getApps }, authModule] = await Promise.all([
    import("firebase/app"),
    import("firebase/auth"),
  ]);
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  return { auth: authModule.getAuth(app), authModule };
}

export async function socialSignIn(provider: SocialProvider): Promise<User> {
  const label = PROVIDER_LABELS[provider];
  if (!isSocialSignInConfigured) {
    throw new AuthError(
      `Sign in with ${label} isn't set up yet. Add the Firebase keys to .env.local (see README).`,
    );
  }

  const { auth, authModule } = await getFirebaseAuth();
  const authProvider =
    provider === "google"
      ? new authModule.GoogleAuthProvider()
      : provider === "facebook"
        ? new authModule.FacebookAuthProvider()
        : new authModule.GithubAuthProvider();

  try {
    const { user: fbUser } = await authModule.signInWithPopup(
      auth,
      authProvider,
    );
    const user: User = {
      name: fbUser.displayName ?? fbUser.email?.split("@")[0] ?? "friend",
      email: fbUser.email ?? "",
      photoURL: fbUser.photoURL,
      provider,
    };
    saveSession(user);
    return user;
  } catch (error) {
    const code = (error as { code?: string }).code ?? "";
    if (
      code === "auth/popup-closed-by-user" ||
      code === "auth/cancelled-popup-request"
    ) {
      throw new AuthError(`${label} sign-in was cancelled.`, { cause: error });
    }
    if (code === "auth/account-exists-with-different-credential") {
      throw new AuthError(
        "An account already exists with this email using a different sign-in method.",
        { cause: error },
      );
    }
    throw new AuthError(`Couldn't sign in with ${label}. Please try again.`, {
      cause: error,
    });
  }
}

export async function logOut(user: User | null) {
  saveSession(null);
  if (user && user.provider !== "password" && isSocialSignInConfigured) {
    const { auth, authModule } = await getFirebaseAuth();
    await authModule.signOut(auth);
  }
}
