import { FeatureSection } from "../../components/FeatureSection/FeatureSection";
import { Panel } from "../../components/Panel/Panel";
import { usePomodoro } from "./usePomodoro";
import styles from "./Pomodoro.module.css";

function formatTime(totalSeconds: number) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

const button =
  "m-1 rounded bg-gold px-6 py-2 font-semibold text-ink transition-colors hover:bg-pink hover:text-off-white";

export default function Pomodoro() {
  const { timeLeft, running, status, start, pause, reset } = usePomodoro();

  return (
    <FeatureSection>
      <Panel className="max-w-[400px] text-center">
        <h2 className="text-[1.5em] font-bold">Pomodoro Timer</h2>
        <div
          role="timer"
          aria-live="off"
          className={`${running ? styles.ticking : ""} my-6 text-5xl font-bold tracking-[2px] tabular-nums`}
        >
          {formatTime(timeLeft)}
        </div>
        <div>
          <button type="button" className={button} onClick={start}>
            Start
          </button>
          <button type="button" className={button} onClick={pause}>
            Pause
          </button>
          <button type="button" className={button} onClick={reset}>
            Reset
          </button>
        </div>
        <div className="mt-4 min-h-6 text-lg" aria-live="polite">
          {status}
        </div>
      </Panel>
    </FeatureSection>
  );
}
