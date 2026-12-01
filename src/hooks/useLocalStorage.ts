import { useEffect, useState } from "react";

function read<T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => boolean,
): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return !isValid || isValid(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * useState that is mirrored to localStorage under `key` (JSON encoded).
 * `isValid` guards against unexpected stored data (falls back if it fails).
 */
export function useLocalStorage<T>(
  key: string,
  fallback: T,
  isValid?: (value: unknown) => boolean,
) {
  const [value, setValue] = useState<T>(() => read(key, fallback, isValid));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked (private mode) — keep working in memory.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
