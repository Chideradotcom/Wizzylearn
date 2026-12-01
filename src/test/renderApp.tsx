import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import App from "../App";
import type { User } from "../features/auth";

export const TEST_USER: User = {
  name: "Ada",
  email: "ada@example.com",
  provider: "password",
};

interface RenderAppOptions {
  /** Start signed in as this user (default: signed out). */
  user?: User;
  /** Extra localStorage entries, JSON-encoded. */
  storage?: Record<string, unknown>;
  /** Options for userEvent.setup (e.g. advanceTimers for fake timers). */
  userEventOptions?: Parameters<typeof userEvent.setup>[0];
}

/** Renders the whole app (real routes + providers) at `path`. */
export function renderApp(path: string, options: RenderAppOptions = {}) {
  if (options.user)
    localStorage.setItem("session", JSON.stringify(options.user));
  for (const [key, value] of Object.entries(options.storage ?? {})) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  const user = userEvent.setup(options.userEventOptions);
  return {
    user,
    ...render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    ),
  };
}

export function readStorage<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : null;
}
