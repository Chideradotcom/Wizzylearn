import { AuthError, saveSession } from "./session";
import type { User } from "./types";

/** OAuth client ID from Google Cloud Console (read at call time). */
export function googleClientId(): string {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";
}

export const GOOGLE_NOT_CONFIGURED =
  "Sign in with Google isn't set up yet: this site was built without VITE_GOOGLE_CLIENT_ID. Set it (in .env.local, or your host's environment variables) and rebuild.";

interface GoogleUserInfo {
  name?: string;
  email?: string;
  picture?: string;
}

/**
 * Exchanges the access token from @react-oauth/google's useGoogleLogin for
 * the user's profile, and starts a session.
 */
export async function completeGoogleSignIn(accessToken: string): Promise<User> {
  let res: Response;
  try {
    res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  } catch (error) {
    throw new AuthError("Network error. Check your connection and try again.", {
      cause: error,
    });
  }
  if (!res.ok) {
    throw new AuthError("Couldn't sign in with Google. Please try again.");
  }

  const info = (await res.json()) as GoogleUserInfo;
  const user: User = {
    name: info.name ?? info.email?.split("@")[0] ?? "friend",
    email: info.email ?? "",
    photoURL: info.picture ?? null,
    provider: "google",
  };
  saveSession(user);
  return user;
}
