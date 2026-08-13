"use client";

import { buildLogRows } from "@/lib/derived";
import type { Entry } from "@/lib/types";
import { DownloadIcon } from "./icons";

interface LogScreenProps {
  entries: Entry[];
  onExport: () => void;
}

const COLUMNS =
  "70px 48px 92px 38px 38px 52px 44px 44px 52px 54px 54px 54px 54px";

export default function LogScreen({ entries, onExport }: LogScreenProps) {
  const rows = buildLogRows(entries);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between">
        <div className="font-serif text-[30px]">Log book</div>
        <div className="text-[12.5px] text-muted-light">{entries.length} entries</div>
      </div>

      <button
        onClick={onExport}
        disabled={entries.length === 0}
        className="flex items-center justify-center gap-2.5 rounded-2xl bg-ink py-3.5 text-sm text-bg-app transition-colors hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-40"
      >
        <DownloadIcon />
        Export CSV
      </button>
      <div className="-mt-1.5 text-xs text-muted">
        All fields, one row per entry. Share with your midwife or open in a
        spreadsheet.
      </div>

      <div className="overflow-auto rounded-2xl border border-[rgba(31,28,25,0.08)] bg-surface">
        <div className="min-w-[730px]">
          <div
            className="grid gap-0 border-b border-[rgba(31,28,25,0.09)] px-3.5 py-[11px] text-[10.5px] tracking-[0.06em] text-muted-light uppercase"
            style={{ gridTemplateColumns: COLUMNS }}
          >
            <div>Date</div>
            <div>Time</div>
            <div>Type</div>
            <div>Pee</div>
            <div>Poo</div>
            <div>Start</div>
            <div>Left</div>
            <div>Right</div>
            <div>Finish</div>
            <div>Top-up</div>
            <div>Pmp L</div>
            <div>Pmp R</div>
            <div>Alert</div>
          </div>
          {rows.length === 0 && (
            <div className="px-3.5 py-6 text-center text-[13px] text-muted">
              No entries yet.
            </div>
          )}
          {rows.map((r) => (
            <div
              key={r.id}
              className="grid items-center gap-0 border-b border-[rgba(31,28,25,0.05)] px-3.5 py-3 text-[12.5px]"
              style={{ gridTemplateColumns: COLUMNS }}
            >
              <div className="text-muted">{r.date}</div>
              <div>{r.time}</div>
              <div style={{ color: r.typeColor }}>{r.type}</div>
              <div style={{ color: r.peeColor }}>{r.pee}</div>
              <div style={{ color: r.pooColor }}>{r.poo}</div>
              <div className="text-muted">{r.startedOn}</div>
              <div>{r.left}</div>
              <div>{r.right}</div>
              <div className="text-feed-dark">{r.finishedOn}</div>
              <div>{r.ml}</div>
              <div className="text-pump">{r.pumpLeft}</div>
              <div className="text-pump">{r.pumpRight}</div>
              <div style={{ color: r.alertColor }}>{r.alert}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="h-24" />
    </div>
  );
}
