"use client";

import { useMemo } from "react";
import {
  decorateEntry,
  entriesForDay,
  lastOfKind,
  sortedByRecency,
} from "@/lib/derived";
import {
  cap,
  clockFromSeconds,
  feedSides,
  formatDuration,
  minutesAgo,
  timeLabel,
} from "@/lib/format";
import { elapsedSeconds, timerUsed } from "@/lib/timer";
import type { Entry, Side, TimerState } from "@/lib/types";

interface NowScreenProps {
  now: number;
  entries: Entry[];
  timer: TimerState;
  onTapSide: (side: Side) => void;
  onResetTimer: () => void;
  onFinishTimer: () => void;
  reminderAt: string | null;
  onClearReminder: () => void;
}

export default function NowScreen({
  now,
  entries,
  timer,
  onTapSide,
  onResetTimer,
  onFinishTimer,
  reminderAt,
  onClearReminder,
}: NowScreenProps) {
  const todayLabel = useMemo(
    () =>
      new Date(now).toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    [now]
  );

  const lastFeed = lastOfKind(entries, "feed");
  const lastNappy = lastOfKind(entries, "nappy");
  const todays = entriesForDay(entries, now);
  const todayNappies = todays.filter((e) => e.kind === "nappy");
  const peeCount = todayNappies.filter((e) => e.pee).length;
  const pooCount = todayNappies.filter((e) => e.poo).length;

  const sinceFeed = lastFeed ? formatDuration(minutesAgo(lastFeed.createdAt, now)) : "—";
  const { start, finish } = lastFeed
    ? feedSides(lastFeed)
    : { start: null, finish: null };
  const lastFeedDetail = lastFeed
    ? `${lastFeed.left}m left · ${lastFeed.right}m right${
        lastFeed.ml ? ` · ${lastFeed.ml}ml` : ""
      } at ${timeLabel(lastFeed.createdAt)}`
    : "Log your first feed to get started";
  const sinceNappyLabel = lastNappy
    ? `Last one ${formatDuration(minutesAgo(lastNappy.createdAt, now))} ago`
    : "No nappies logged yet";

  const leftSec = elapsedSeconds(timer, "left", now);
  const rightSec = elapsedSeconds(timer, "right", now);
  const used = timerUsed(timer, now);
  const leftRunning = timer.activeSide === "left";
  const rightRunning = timer.activeSide === "right";
  const leftLabel = leftRunning ? "Pause" : leftSec > 0 ? "Resume" : "Start";
  const rightLabel = rightRunning ? "Pause" : rightSec > 0 ? "Resume" : "Start";

  const hasReminder = !!reminderAt;
  const reminderMins = reminderAt
    ? Math.max(0, Math.ceil((new Date(reminderAt).getTime() - now) / 60000))
    : 0;
  const reminderLabel =
    reminderMins > 0 ? `Top-up alert in ${formatDuration(reminderMins)}` : "Top-up alert due now";

  const recent = sortedByRecency(entries).slice(0, 3).map(decorateEntry);

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="flex items-baseline justify-between">
        <div className="font-serif text-[30px]">Today</div>
        <div className="text-[12.5px] text-muted-light">{todayLabel}</div>
      </div>

      <div className="flex flex-col gap-4 rounded-[20px] border border-[rgba(31,28,25,0.08)] bg-surface px-5 pt-5 pb-[18px]">
        <div>
          <div className="text-[10.5px] tracking-[0.13em] text-feed uppercase">
            Since last feed
          </div>
          <div className="mt-1.5 font-serif text-[52px] leading-none">{sinceFeed}</div>
          <div className="mt-1.5 text-[12.5px] text-muted">{lastFeedDetail}</div>
          <div className="mt-[13px] flex gap-2">
            <div className="flex-1 rounded-xl bg-feed-tint-1 px-3 py-2.5">
              <div className="text-[10px] tracking-[0.1em] text-feed-label uppercase">
                Started on
              </div>
              <div className="mt-[3px] font-serif text-[21px] leading-[1.1] text-feed-dark">
                {cap(start)}
              </div>
            </div>
            <div className="flex-1 rounded-xl bg-feed-tint-2 px-3 py-2.5">
              <div className="text-[10px] tracking-[0.1em] text-feed-label uppercase">
                Finished on
              </div>
              <div className="mt-[3px] font-serif text-[21px] leading-[1.1] text-feed-dark">
                {cap(finish)}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-[18px] rounded-[20px] border border-[rgba(31,28,25,0.08)] bg-surface p-5">
        <div className="flex h-[88px] w-[88px] flex-none flex-col items-center justify-center rounded-full bg-nappy-tint-1">
          <div className="font-serif text-[40px] leading-none text-nappy-dark">
            {todayNappies.length}
          </div>
          <div className="mt-[3px] text-[10px] tracking-[0.1em] text-nappy-label uppercase">
            today
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-[9px]">
          <div className="text-[10.5px] tracking-[0.13em] text-nappy uppercase">
            Nappy counter
          </div>
          <div className="flex gap-2">
            <div className="flex-1 rounded-[11px] bg-nappy-tint-2 px-[11px] py-[9px]">
              <div className="font-serif text-[22px] leading-none text-nappy-dark">
                {peeCount}
              </div>
              <div className="mt-[3px] text-[11.5px] text-muted">pee</div>
            </div>
            <div className="flex-1 rounded-[11px] bg-nappy-tint-2 px-[11px] py-[9px]">
              <div className="font-serif text-[22px] leading-none text-nappy-dark">
                {pooCount}
              </div>
              <div className="mt-[3px] text-[11.5px] text-muted">poo</div>
            </div>
          </div>
          <div className="text-xs text-muted-light">{sinceNappyLabel}</div>
        </div>
      </div>

      <div className="flex flex-col gap-[13px] rounded-[20px] border border-[rgba(31,28,25,0.08)] bg-surface px-[18px] pt-[18px] pb-4">
        <div className="flex items-baseline justify-between">
          <div className="text-[10.5px] tracking-[0.13em] text-feed uppercase">
            Breast timer
          </div>
          <div className="text-xs text-muted-light">
            {clockFromSeconds(leftSec + rightSec)} total
          </div>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => onTapSide("left")}
            className="flex-1 rounded-[15px] border-[1.5px] px-3.5 py-[13px] text-left transition-colors duration-150"
            style={{
              borderColor: leftRunning ? "#C0562C" : "rgba(31,28,25,0.1)",
              backgroundColor: leftRunning ? "#FAF2ED" : "#fff",
            }}
          >
            <div className="text-[11.5px] text-muted">Left</div>
            <div className="mt-0.5 font-serif text-[32px] leading-[1.1]">
              {clockFromSeconds(leftSec)}
            </div>
            <div className="mt-1 text-[11.5px] text-feed">{leftLabel}</div>
          </button>
          <button
            onClick={() => onTapSide("right")}
            className="flex-1 rounded-[15px] border-[1.5px] px-3.5 py-[13px] text-left transition-colors duration-150"
            style={{
              borderColor: rightRunning ? "#C0562C" : "rgba(31,28,25,0.1)",
              backgroundColor: rightRunning ? "#FAF2ED" : "#fff",
            }}
          >
            <div className="text-[11.5px] text-muted">Right</div>
            <div className="mt-0.5 font-serif text-[32px] leading-[1.1]">
              {clockFromSeconds(rightSec)}
            </div>
            <div className="mt-1 text-[11.5px] text-feed">{rightLabel}</div>
          </button>
        </div>
        {used && (
          <div className="flex gap-[9px]">
            <button
              onClick={onResetTimer}
              className="rounded-xl border border-[rgba(31,28,25,0.14)] px-4 py-[11px] text-[13px] text-muted"
            >
              Reset
            </button>
            <button
              onClick={onFinishTimer}
              className="flex-1 rounded-xl bg-ink py-[11px] text-center text-[13.5px] text-bg-app transition-colors hover:bg-ink-hover"
            >
              Finish &amp; log feed
            </button>
          </div>
        )}
      </div>

      {hasReminder && (
        <div className="flex items-center gap-[11px] rounded-2xl border border-[rgba(192,86,44,0.22)] bg-feed-tint-2 px-4 py-[13px]">
          <div className="h-2 w-2 flex-none rounded-full bg-feed" />
          <div className="text-[13.5px] text-feed-dark">{reminderLabel}</div>
          <div className="flex-1" />
          <button onClick={onClearReminder} className="text-[12.5px] text-feed-clear">
            Clear
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        <div className="text-[10.5px] tracking-[0.13em] text-muted-light uppercase">
          Recent
        </div>
        {recent.length === 0 && (
          <div className="rounded-2xl border border-[rgba(31,28,25,0.07)] bg-surface px-3.5 py-3 text-[13px] text-muted">
            Tap the mic below to log your first entry.
          </div>
        )}
        {recent.map((e) => (
          <div
            key={e.id}
            className="flex items-start gap-[13px] rounded-2xl border border-[rgba(31,28,25,0.07)] bg-surface px-3.5 py-3"
          >
            <div
              className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full"
              style={{ backgroundColor: e.dot }}
            />
            <div className="flex-1">
              <div className="text-sm leading-[1.35]">{e.title}</div>
              <div className="mt-0.5 text-xs text-muted">{e.detail}</div>
            </div>
            <div className="whitespace-nowrap text-xs text-muted-light">{e.time}</div>
          </div>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}
