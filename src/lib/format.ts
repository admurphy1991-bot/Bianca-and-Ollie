import type { FeedEntry, Side } from "./types";

/** "1h 42m" / "38m" / "just now" style duration, used for both "since" and "in" contexts. */
export function formatDuration(totalMinutes: number): string {
  const m = Math.max(0, Math.round(totalMinutes));
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return `${h}h ${String(rem).padStart(2, "0")}m`;
}

export function minutesBetween(fromMs: number, toMs: number): number {
  return Math.max(0, Math.floor((toMs - fromMs) / 60000));
}

export function minutesAgo(iso: string, now: number = Date.now()): number {
  return minutesBetween(new Date(iso).getTime(), now);
}

/** m:ss clock face for the breast stopwatch. */
export function clockFromSeconds(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function dateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB");
}

export function cap(s: string | null): string {
  return s ? s[0].toUpperCase() + s.slice(1) : "—";
}

/**
 * Derives which side a feed started/finished on. Mirrors the design's rule:
 * if both sides have time, finished is the opposite of startSide; if only
 * one side has time, started and finished are both that side; if neither,
 * both are null (rendered as an em-dash).
 */
export function feedSides(
  e: Pick<FeedEntry, "left" | "right" | "startSide">
): { start: Side | null; finish: Side | null } {
  const both = e.left > 0 && e.right > 0;
  const start = e.startSide || (e.left > 0 ? "left" : "right");
  const other: Side = start === "left" ? "right" : "left";
  const only: Side | null = e.left > 0 ? "left" : e.right > 0 ? "right" : null;
  return { start: both ? start : only, finish: both ? other : only };
}
