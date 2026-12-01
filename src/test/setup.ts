import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vite-plus/test";

// Every test starts with no integrations configured (regardless of the
// developer's .env.local); tests opt in with vi.stubEnv.
const ENV_KEYS = [
  "VITE_NEWS_API_KEY",
  "VITE_GOOGLE_CLIENT_ID",
  "VITE_FIREBASE_API_KEY",
  "VITE_FIREBASE_AUTH_DOMAIN",
  "VITE_FIREBASE_PROJECT_ID",
  "VITE_FIREBASE_APP_ID",
];

beforeEach(() => {
  localStorage.clear();
  for (const key of ENV_KEYS) vi.stubEnv(key, "");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
