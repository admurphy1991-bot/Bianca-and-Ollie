"use client";

import type { ReactNode } from "react";
import { FEED_COLOR, NAPPY_COLOR, PUMP_COLOR } from "@/lib/derived";
import { formatDuration } from "@/lib/format";
import type { Draft, FeedDraft, NappyDraft, PumpDraft, Side } from "@/lib/types";

interface DraftSheetProps {
  draft: Draft;
  transcript: string;
  stampLabel: string;
  onChange: (updater: (prev: Draft) => Draft) => void;
  onSave: () => void;
  onDiscard: () => void;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function FieldRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[rgba(31,28,25,0.08)] bg-surface px-3.5 py-[13px]">
      <div className="flex-1 text-sm">{label}</div>
      {children}
    </div>
  );
}

function Stepper({
  display,
  onDec,
  onInc,
}: {
  display: string;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onDec}
        aria-label="Decrease"
        className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-tint text-base text-[#5C544C]"
      >
        −
      </button>
      <div className="min-w-[62px] text-center text-[15px]">{display}</div>
      <button
        onClick={onInc}
        aria-label="Increase"
        className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-tint text-base text-[#5C544C]"
      >
        +
      </button>
    </div>
  );
}

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      className="relative h-[31px] w-[58px] rounded-full transition-colors duration-[180ms]"
      style={{ backgroundColor: on ? "#4C6B57" : "#DED6CA" }}
    >
      <span
        className="absolute top-[3px] h-[25px] w-[25px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.2)] transition-[left] duration-[180ms]"
        style={{ left: on ? "30px" : "3px" }}
      />
    </button>
  );
}

function SidePicker({
  value,
  onPick,
}: {
  value: Side;
  onPick: (side: Side) => void;
}) {
  const pill = (side: Side, label: string) => {
    const active = value === side;
    return (
      <button
        onClick={() => onPick(side)}
        className="rounded-[10px] px-[15px] py-[7px] text-[13px]"
        style={{
          backgroundColor: active ? "#1F1C19" : "#F1EBE2",
          color: active ? "#FBF7F1" : "#8A8078",
        }}
      >
        {label}
      </button>
    );
  };
  return (
    <div className="flex gap-1.5">
      {pill("left", "Left")}
      {pill("right", "Right")}
    </div>
  );
}

export default function DraftSheet({
  draft,
  transcript,
  stampLabel,
  onChange,
  onSave,
  onDiscard,
}: DraftSheetProps) {
  const title =
    draft.kind === "feed" ? "Full feed" : draft.kind === "pump" ? "Breast pump" : "Nappy change";
  const color =
    draft.kind === "feed" ? FEED_COLOR : draft.kind === "pump" ? PUMP_COLOR : NAPPY_COLOR;

  // Functional updates so rapid taps never clobber each other with a stale `draft` closure.
  const patchFeed = (fn: (d: FeedDraft) => FeedDraft) =>
    onChange((prev) => (prev.kind === "feed" ? fn(prev) : prev));
  const patchPump = (fn: (d: PumpDraft) => PumpDraft) =>
    onChange((prev) => (prev.kind === "pump" ? fn(prev) : prev));
  const patchNappy = (fn: (d: NappyDraft) => NappyDraft) =>
    onChange((prev) => (prev.kind === "nappy" ? fn(prev) : prev));

  return (
    <div className="absolute inset-0 z-[80] flex items-end bg-[rgba(31,28,25,0.42)]">
      <div className="animate-rise flex w-full flex-col gap-4 rounded-t-[28px] bg-bg-app px-[22px] pt-[26px] pb-10">
        <div className="flex items-baseline justify-between">
          <div className="flex items-center gap-[9px]">
            <div className="h-[9px] w-[9px] rounded-full" style={{ backgroundColor: color }} />
            <div className="font-serif text-[26px]">{title}</div>
          </div>
          <div className="text-[12.5px] text-muted-light">{stampLabel}</div>
        </div>

        {transcript && (
          <div className="text-[13px] leading-[1.5] text-muted italic">
            &ldquo;{transcript}&rdquo;
          </div>
        )}

        <div className="flex flex-col gap-2">
          {draft.kind === "feed" && (
            <>
              <FieldRow label="Started on">
                <SidePicker
                  value={draft.startSide}
                  onPick={(side) => patchFeed((d) => ({ ...d, startSide: side }))}
                />
              </FieldRow>
              <FieldRow label="Left breast">
                <Stepper
                  display={`${draft.left} min`}
                  onDec={() => patchFeed((d) => ({ ...d, left: clamp(d.left - 1, 0, 60) }))}
                  onInc={() => patchFeed((d) => ({ ...d, left: clamp(d.left + 1, 0, 60) }))}
                />
              </FieldRow>
              <FieldRow label="Right breast">
                <Stepper
                  display={`${draft.right} min`}
                  onDec={() => patchFeed((d) => ({ ...d, right: clamp(d.right - 1, 0, 60) }))}
                  onInc={() => patchFeed((d) => ({ ...d, right: clamp(d.right + 1, 0, 60) }))}
                />
              </FieldRow>
              <FieldRow label="Top-up">
                <Stepper
                  display={`${draft.ml} ml`}
                  onDec={() => patchFeed((d) => ({ ...d, ml: clamp(d.ml - 5, 0, 250) }))}
                  onInc={() => patchFeed((d) => ({ ...d, ml: clamp(d.ml + 5, 0, 250) }))}
                />
              </FieldRow>
              <FieldRow label="Top-up alert">
                <Stepper
                  display={draft.remind ? formatDuration(draft.remind) : "off"}
                  onDec={() => patchFeed((d) => ({ ...d, remind: clamp(d.remind - 30, 0, 480) }))}
                  onInc={() => patchFeed((d) => ({ ...d, remind: clamp(d.remind + 30, 0, 480) }))}
                />
              </FieldRow>
            </>
          )}

          {draft.kind === "pump" && (
            <>
              <FieldRow label="Pumped — left">
                <Stepper
                  display={`${draft.pumpLeft} ml`}
                  onDec={() =>
                    patchPump((d) => ({ ...d, pumpLeft: clamp(d.pumpLeft - 10, 0, 400) }))
                  }
                  onInc={() =>
                    patchPump((d) => ({ ...d, pumpLeft: clamp(d.pumpLeft + 10, 0, 400) }))
                  }
                />
              </FieldRow>
              <FieldRow label="Pumped — right">
                <Stepper
                  display={`${draft.pumpRight} ml`}
                  onDec={() =>
                    patchPump((d) => ({ ...d, pumpRight: clamp(d.pumpRight - 10, 0, 400) }))
                  }
                  onInc={() =>
                    patchPump((d) => ({ ...d, pumpRight: clamp(d.pumpRight + 10, 0, 400) }))
                  }
                />
              </FieldRow>
            </>
          )}

          {draft.kind === "nappy" && (
            <>
              <FieldRow label="Pee">
                <Toggle on={draft.pee} onToggle={() => patchNappy((d) => ({ ...d, pee: !d.pee }))} />
              </FieldRow>
              <FieldRow label="Poo">
                <Toggle on={draft.poo} onToggle={() => patchNappy((d) => ({ ...d, poo: !d.poo }))} />
              </FieldRow>
            </>
          )}
        </div>

        <div className="mt-1 flex gap-2.5">
          <button
            onClick={onDiscard}
            className="flex-1 rounded-2xl border border-[rgba(31,28,25,0.14)] py-[15px] text-center text-[14.5px] text-[#5C544C]"
          >
            Discard
          </button>
          <button
            onClick={onSave}
            className="flex-[2] rounded-2xl bg-ink py-[15px] text-center text-[14.5px] text-bg-app transition-colors hover:bg-ink-hover"
          >
            Save entry
          </button>
        </div>
      </div>
    </div>
  );
}
