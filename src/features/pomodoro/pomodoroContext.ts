import { createContext } from "react";

export interface PomodoroState {
  /** Seconds remaining. */
  timeLeft: number;
  running: boolean;
  status: string;
  start: () => void;
  pause: () => void;
  reset: () => void;
}

export const PomodoroContext = createContext<PomodoroState | null>(null);
