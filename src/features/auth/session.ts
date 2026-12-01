import type { User } from "./types";

/** Thrown for problems we want to show the user verbatim. */
export class AuthError extends Error {}

const SESSION_KEY = "session";

export function readJSON<T>(key: string): T | null {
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

export function saveSession(user: User | null) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
}
