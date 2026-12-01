import { usePomodoro } from "./usePomodoro";
import "./Pomodoro.css";

function formatTime(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function Pomodoro() {
  const { timeLeft, status, start, pause, reset } = usePomodoro();

  return (
    <section className="feature-section pomodoro-feature">
      <div className="pomodoro-container">
        <h2>Pomodoro Timer</h2>
        <div className="timer-display" role="timer" aria-live="off">
          {formatTime(timeLeft)}
        </div>
        <div className="pomodoro-controls">
          <button type="button" onClick={start}>
            Start
          </button>
          <button type="button" onClick={pause}>
            Pause
          </button>
          <button type="button" onClick={reset}>
            Reset
          </button>
        </div>
        <div className="pomodoro-status" aria-live="polite">
          {status}
        </div>
      </div>
    </section>
  );
}
