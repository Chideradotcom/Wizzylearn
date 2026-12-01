import { act, fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { renderApp, TEST_USER } from "../../test/renderApp";

function renderPomodoro() {
  return renderApp("/dashboard/pomodoro", { user: TEST_USER });
}

const clock = () => screen.getByRole("timer");
const status = () =>
  screen.getByText(/Focus!|Paused|Time Up/, { selector: "[aria-live=polite]" });
const tick = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
// fireEvent (synchronous) rather than user-event: user-event's async
// helpers wait on setTimeout, which fake timers freeze.
const click = (el: HTMLElement) => fireEvent.click(el);

describe("Pomodoro", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it("starts at 25:00 with no status", () => {
    renderPomodoro();
    expect(
      screen.getByRole("heading", { name: "Pomodoro Timer" }),
    ).toBeInTheDocument();
    expect(clock()).toHaveTextContent("25:00");
    expect(screen.queryByText(/Focus!|Paused|Time Up/)).not.toBeInTheDocument();
  });

  it("counts down once started", () => {
    renderPomodoro();
    click(screen.getByRole("button", { name: "Start" }));
    expect(status()).toHaveTextContent("Focus!");

    tick(5_000);
    expect(clock()).toHaveTextContent("24:55");

    tick(60_000);
    expect(clock()).toHaveTextContent("23:55");
  });

  it("pauses and resumes from where it stopped", () => {
    renderPomodoro();
    click(screen.getByRole("button", { name: "Start" }));
    tick(10_000);
    click(screen.getByRole("button", { name: "Pause" }));
    expect(status()).toHaveTextContent("Paused");

    tick(30_000);
    expect(clock()).toHaveTextContent("24:50");

    click(screen.getByRole("button", { name: "Start" }));
    tick(5_000);
    expect(clock()).toHaveTextContent("24:45");
  });

  it("resets to 25:00", () => {
    renderPomodoro();
    click(screen.getByRole("button", { name: "Start" }));
    tick(90_000);
    click(screen.getByRole("button", { name: "Reset" }));

    expect(clock()).toHaveTextContent("25:00");
    tick(5_000);
    expect(clock()).toHaveTextContent("25:00");
  });

  it("says time is up at zero, not before", () => {
    renderPomodoro();
    click(screen.getByRole("button", { name: "Start" }));

    // 0.25s left (one 250ms tick) must still read 00:01; rounding to the
    // nearest second would end the session early.
    tick(25 * 60_000 - 250);
    expect(clock()).toHaveTextContent("00:01");
    expect(status()).toHaveTextContent("Focus!");

    tick(250);
    expect(clock()).toHaveTextContent("00:00");
    expect(status()).toHaveTextContent("Time Up! Take a break.");
  });

  it("keeps running while you use other features", () => {
    renderPomodoro();
    click(screen.getByRole("button", { name: "Start" }));
    tick(3_000);

    click(screen.getByRole("link", { name: "Tasks" }));
    expect(
      screen.getByRole("heading", { name: "Todo List" }),
    ).toBeInTheDocument();
    tick(60_000);

    click(screen.getByRole("link", { name: "Focus" }));
    expect(clock()).toHaveTextContent("23:57");
    expect(status()).toHaveTextContent("Focus!");
  });
});
