import { googleLogout } from "@react-oauth/google";
import { githubSignOut } from "./githubAuth";
import { AuthError, readJSON, saveSession } from "./session";
import type { SignUpInput, User } from "./types";

export { AuthError, loadSession } from "./session";
export { completeGoogleSignIn } from "./googleAuth";
export { githubSignIn } from "./githubAuth";

// "info" is the key the original site used, kept so existing accounts still work.
const ACCOUNT_KEY = "info";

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

export async function logOut(user: User | null) {
  saveSession(null);
  try {
    if (user?.provider === "google") googleLogout();
    if (user?.provider === "github") await githubSignOut();
  } catch (error) {
    // The local session is already cleared; a failed provider sign-out
    // (e.g. offline) shouldn't block logging out.
    console.warn("Provider sign-out failed", error);
  }
}
