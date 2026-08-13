"use client";

import { decorateEntry, entriesForDay, sortedByRecency, totals } from "@/lib/derived";
import type { Entry } from "@/lib/types";

interface DayScreenProps {
  now: number;
  entries: Entry[];
}

function StatTile({
  label,
  labelColor,
  value,
  unit,
  sub,
}: {
  label: string;
  labelColor: string;
  value: number;
  unit?: string;
  sub?: string;
}) {
  return (
    <div className="rounded-[18px] border border-[rgba(31,28,25,0.08)] bg-surface p-4">
      <div
        className="text-[10.5px] tracking-[0.13em] uppercase"
        style={{ color: labelColor }}
      >
        {label}
      </div>
      <div className="mt-1 font-serif text-[40px] leading-[1.05]">
        {value}
        {unit && <span className="text-base text-muted"> {unit}</span>}
      </div>
      {sub && <div className="mt-1.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export default function DayScreen({ now, entries }: DayScreenProps) {
  const todays = entriesForDay(entries, now);
  const t = totals(todays);
  const timeline = sortedByRecency(todays).map(decorateEntry);

  return (
    <div className="flex flex-col gap-[18px]">
      <div className="font-serif text-[30px]">Daily totals</div>

      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Feeds" labelColor="#C0562C" value={t.feedCount} />
        <StatTile label="Top-ups" labelColor="#C0562C" value={t.ml} unit="ml" />
        <StatTile
          label="Breast time"
          labelColor="#C0562C"
          value={t.breastMin}
          unit="min"
          sub={`${t.leftMin} left · ${t.rightMin} right`}
        />
        <StatTile
          label="Pumped"
          labelColor="#6B5B8A"
          value={t.pumpMl}
          unit="ml"
          sub={`${t.pumpLeft} left · ${t.pumpRight} right`}
        />
        <StatTile
          label="Nappies"
          labelColor="#4C6B57"
          value={t.nappyCount}
          sub={`${t.pee} pee · ${t.poo} poo`}
        />
      </div>

      <div className="mt-1 text-[10.5px] tracking-[0.13em] text-muted-light uppercase">
        Timeline
      </div>
      <div className="flex flex-col">
        {timeline.length === 0 && (
          <div className="py-6 text-center text-[13px] text-muted">
            Nothing logged today yet.
          </div>
        )}
        {timeline.map((e) => (
          <div key={e.id} className="flex items-start gap-3.5">
            <div className="w-11 flex-none pt-3.5 text-right text-xs text-muted-light">
              {e.time}
            </div>
            <div className="relative flex-none self-stretch w-px bg-[rgba(31,28,25,0.1)]">
              <div
                className="absolute top-[17px] h-2 w-2 rounded-full"
                style={{ left: "-3.5px", backgroundColor: e.dot }}
              />
            </div>
            <div className="flex-1 py-3 pl-0.5">
              <div className="text-sm">{e.title}</div>
              <div className="mt-0.5 text-xs text-muted">{e.detail}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="h-24" />
    </div>
  );
}
