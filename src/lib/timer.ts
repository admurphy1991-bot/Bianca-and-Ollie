import { IDLE_TIMER } from "./types";
import type { Side, TimerState } from "./types";

export function elapsedSeconds(timer: TimerState, side: Side, now: number): number {
  const acc = side === "left" ? timer.accLeft : timer.accRight;
  if (timer.activeSide === side && timer.activeSince != null) {
    return acc + (now - timer.activeSince) / 1000;
  }
  return acc;
}

export function timerUsed(timer: TimerState, now: number): boolean {
  return (
    elapsedSeconds(timer, "left", now) > 0 || elapsedSeconds(timer, "right", now) > 0
  );
}

/** Tapping the active side pauses it; tapping the other side switches (auto-pausing the first). */
export function tapSide(timer: TimerState, side: Side, now: number): TimerState {
  let { accLeft, accRight, activeSide, activeSince, startSide } = timer;
  if (activeSide && activeSince != null) {
    const elapsed = (now - activeSince) / 1000;
    if (activeSide === "left") accLeft += elapsed;
    else accRight += elapsed;
  }
  if (activeSide === side) {
    activeSide = null;
    activeSince = null;
  } else {
    activeSide = side;
    activeSince = now;
    startSide = startSide || side;
  }
  return { accLeft, accRight, activeSide, activeSince, startSide };
}

export function resetTimer(): TimerState {
  return IDLE_TIMER;
}
