"use client";

import { weekAggregates, weekInsight } from "@/lib/derived";
import type { Entry } from "@/lib/types";

interface WeekScreenProps {
  now: number;
  entries: Entry[];
}

export default function WeekScreen({ now, entries }: WeekScreenProps) {
  const week = weekAggregates(entries, now);
  const avgFeeds = (week.reduce((a, d) => a + d.feeds, 0) / 7).toFixed(1);
  const avgNappies = (week.reduce((a, d) => a + d.nappies, 0) / 7).toFixed(1);
  const note = weekInsight(week, entries);

  return (
    <div className="flex flex-col gap-5">
      <div className="font-serif text-[30px]">This week</div>

      <div className="rounded-[20px] border border-[rgba(31,28,25,0.08)] bg-surface px-[18px] pt-[18px] pb-3.5">
        <div className="flex items-baseline justify-between">
          <div className="text-[10.5px] tracking-[0.13em] text-feed uppercase">
            Feeds per day
          </div>
          <div className="text-xs text-muted">avg {avgFeeds}</div>
        </div>
        <div className="mt-4 flex h-[120px] items-end gap-2.5">
          {week.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="text-[11px] text-muted">{d.feeds}</div>
              <div
                className="w-full rounded-t-[6px] rounded-b-[3px]"
                style={{ height: `${d.feedH}px`, backgroundColor: d.feedFill }}
              />
              <div className="text-[11px] text-muted-light">{d.day}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[20px] border border-[rgba(31,28,25,0.08)] bg-surface px-[18px] pt-[18px] pb-3.5">
        <div className="flex items-baseline justify-between">
          <div className="text-[10.5px] tracking-[0.13em] text-nappy uppercase">
            Nappies per day
          </div>
          <div className="text-xs text-muted">avg {avgNappies}</div>
        </div>
        <div className="mt-4 flex h-24 items-end gap-2.5">
          {week.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="text-[11px] text-muted">{d.nappies}</div>
              <div
                className="w-full rounded-t-[6px] rounded-b-[3px]"
                style={{ height: `${d.nappyH}px`, backgroundColor: d.nappyFill }}
              />
              <div className="text-[11px] text-muted-light">{d.day}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-neutral-tint-2 px-[18px] py-4 text-[13.5px] leading-[1.55] text-[#5C544C]">
        {note}
      </div>
      <div className="h-24" />
    </div>
  );
}
