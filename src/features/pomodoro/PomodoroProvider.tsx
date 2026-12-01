import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PomodoroContext, type PomodoroState } from "./pomodoroContext";

export const FOCUS_SECONDS = 25 * 60;

/**
 * Holds the timer above the dashboard routes so it keeps running while the
 * user visits other features (as the original single-page dashboard did).
 */
export function PomodoroProvider({ children }: { children: ReactNode }) {
  const [timeLeft, setTimeLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("");
  // Wall-clock deadline, so the countdown stays accurate in background tabs.
  const endsAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(
        0,
        Math.round((endsAt.current - Date.now()) / 1000),
      );
      setTimeLeft(left);
      if (left === 0) {
        setRunning(false);
        setStatus("Time Up! Take a break.");
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const value = useMemo<PomodoroState>(
    () => ({
      timeLeft,
      running,
      status,
      start() {
        if (running) return;
        const from = timeLeft > 0 ? timeLeft : FOCUS_SECONDS;
        endsAt.current = Date.now() + from * 1000;
        setTimeLeft(from);
        setRunning(true);
        setStatus("Focus!");
      },
      pause() {
        if (!running) return;
        setRunning(false);
        setStatus("Paused");
      },
      reset() {
        setRunning(false);
        setTimeLeft(FOCUS_SECONDS);
        setStatus("");
      },
    }),
    [timeLeft, running, status],
  );

  return <PomodoroContext value={value}>{children}</PomodoroContext>;
}
