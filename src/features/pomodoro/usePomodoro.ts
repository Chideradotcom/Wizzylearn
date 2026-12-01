import { use } from "react";
import { PomodoroContext } from "./pomodoroContext";

export function usePomodoro() {
  const ctx = use(PomodoroContext);
  if (!ctx)
    throw new Error("usePomodoro must be used inside <PomodoroProvider>");
  return ctx;
}
