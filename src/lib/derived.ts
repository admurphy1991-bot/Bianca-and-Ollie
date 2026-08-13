import { cap, dateLabel, feedSides, formatDuration, minutesAgo, timeLabel } from "./format";
import type { Entry, FeedEntry, NappyEntry, PumpEntry } from "./types";

const DISABLED_COLOR = "#C2BBB2";

export const FEED_COLOR = "#C0562C";
export const NAPPY_COLOR = "#4C6B57";
export const PUMP_COLOR = "#6B5B8A";

export function sortedByRecency(entries: Entry[]): Entry[] {
  return [...entries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export interface DecoratedEntry {
  id: string;
  title: string;
  detail: string;
  dot: string;
  time: string;
}

export function decorateEntry(e: Entry): DecoratedEntry {
  if (e.kind === "feed") {
    const { finish } = feedSides(e);
    return {
      id: e.id,
      title: "Full feed · finished " + cap(finish),
      detail:
        `${e.left}m left · ${e.right}m right` + (e.ml ? ` · ${e.ml}ml top-up` : ""),
      dot: FEED_COLOR,
      time: timeLabel(e.createdAt),
    };
  }
  if (e.kind === "pump") {
    return {
      id: e.id,
      title: "Breast pump",
      detail: `${e.pumpLeft}ml left · ${e.pumpRight}ml right · ${
        e.pumpLeft + e.pumpRight
      }ml total`,
      dot: PUMP_COLOR,
      time: timeLabel(e.createdAt),
    };
  }
  const parts = [e.pee ? "pee" : null, e.poo ? "poo" : null].filter(Boolean);
  return {
    id: e.id,
    title: "Nappy change",
    detail: parts.length ? parts.join(" + ") : "dry",
    dot: NAPPY_COLOR,
    time: timeLabel(e.createdAt),
  };
}

export function totals(entries: Entry[]) {
  const feeds = entries.filter((e): e is FeedEntry => e.kind === "feed");
  const nappies = entries.filter((e): e is NappyEntry => e.kind === "nappy");
  const pumps = entries.filter((e): e is PumpEntry => e.kind === "pump");
  const pee = nappies.filter((n) => n.pee).length;
  const poo = nappies.filter((n) => n.poo).length;
  const pumpMl = pumps.reduce((a, e) => a + e.pumpLeft + e.pumpRight, 0);
  return {
    feeds,
    nappies,
    pumps,
    feedCount: feeds.length,
    ml: feeds.reduce((a, e) => a + (e.ml || 0), 0),
    breastMin: feeds.reduce((a, e) => a + e.left + e.right, 0),
    leftMin: feeds.reduce((a, e) => a + e.left, 0),
    rightMin: feeds.reduce((a, e) => a + e.right, 0),
    nappyCount: nappies.length,
    pee,
    poo,
    pumpCount: pumps.length,
    pumpMl,
    pumpLeft: pumps.reduce((a, e) => a + e.pumpLeft, 0),
    pumpRight: pumps.reduce((a, e) => a + e.pumpRight, 0),
  };
}

export function lastOfKind<K extends Entry["kind"]>(
  entries: Entry[],
  kind: K
): Extract<Entry, { kind: K }> | undefined {
  const sorted = sortedByRecency(entries).filter((e) => e.kind === kind);
  return sorted[0] as Extract<Entry, { kind: K }> | undefined;
}

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface WeekDay {
  day: string;
  date: string; // yyyy-mm-dd, local
  isToday: boolean;
  feeds: number;
  nappies: number;
  feedH: number;
  nappyH: number;
  feedFill: string;
  nappyFill: string;
}

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/** Entries whose createdAt falls on the same local calendar day as `now`. */
export function entriesForDay(entries: Entry[], now: number): Entry[] {
  const key = localDayKey(new Date(now));
  return entries.filter((e) => localDayKey(new Date(e.createdAt)) === key);
}

export function weekAggregates(entries: Entry[], now: number): WeekDay[] {
  const today = new Date(now);
  const todayKey = localDayKey(today);
  // Monday-start week containing today
  const dow = (today.getDay() + 6) % 7; // 0 = Monday
  const monday = new Date(today);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - dow);

  const byDay = new Map<string, { feeds: number; nappies: number }>();
  for (const e of entries) {
    const key = localDayKey(new Date(e.createdAt));
    const bucket = byDay.get(key) ?? { feeds: 0, nappies: 0 };
    if (e.kind === "feed") bucket.feeds++;
    if (e.kind === "nappy") bucket.nappies++;
    byDay.set(key, bucket);
  }

  return DAY_LABELS.map((label, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = localDayKey(d);
    const isToday = key === todayKey;
    const bucket = byDay.get(key) ?? { feeds: 0, nappies: 0 };
    return {
      day: label,
      date: key,
      isToday,
      feeds: bucket.feeds,
      nappies: bucket.nappies,
      feedH: Math.min(92, Math.round((bucket.feeds / 10) * 92)),
      nappyH: Math.min(72, Math.round((bucket.nappies / 10) * 72)),
      feedFill: isToday ? FEED_COLOR : "#EFD9CB",
      nappyFill: isToday ? NAPPY_COLOR : "#D8E0D6",
    };
  });
}

export function weekInsight(week: WeekDay[], entries: Entry[]): string {
  const feeds = entries.filter((e): e is FeedEntry => e.kind === "feed");
  if (feeds.length < 3) {
    return "Log a few more feeds and nappies to start seeing patterns here.";
  }
  const hourCounts = new Array(24).fill(0);
  for (const f of feeds) hourCounts[new Date(f.createdAt).getHours()]++;
  let bestStart = 0;
  let bestCount = -1;
  for (let h = 0; h < 24; h++) {
    const windowCount = hourCounts[h] + hourCounts[(h + 1) % 24];
    if (windowCount > bestCount) {
      bestCount = windowCount;
      bestStart = h;
    }
  }
  const fmt = (h: number) => {
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    const suffix = h < 12 ? "am" : "pm";
    return `${hour12}${suffix}`;
  };
  const withTopUp = feeds.filter((f) => f.ml > 0);
  const avgMl = withTopUp.length
    ? Math.round(withTopUp.reduce((a, f) => a + f.ml, 0) / withTopUp.length)
    : 0;
  const topUpLine = withTopUp.length
    ? ` Top-ups average ${avgMl}ml when used.`
    : "";
  return `Feeds cluster between ${fmt(bestStart)} and ${fmt(
    (bestStart + 2) % 24
  )}.${topUpLine}`;
}

export interface LogRow {
  id: string;
  date: string;
  time: string;
  type: string;
  typeColor: string;
  pee: string;
  peeColor: string;
  poo: string;
  pooColor: string;
  startedOn: string;
  left: string;
  right: string;
  finishedOn: string;
  ml: string;
  pumpLeft: string;
  pumpRight: string;
  alert: string;
  alertColor: string;
}

export function buildLogRows(entries: Entry[]): LogRow[] {
  return sortedByRecency(entries).map((e) => {
    if (e.kind === "feed") {
      const { start, finish } = feedSides(e);
      return {
        id: e.id,
        date: dateLabel(e.createdAt),
        time: timeLabel(e.createdAt),
        type: "Full feed",
        typeColor: FEED_COLOR,
        pee: "–",
        peeColor: DISABLED_COLOR,
        poo: "–",
        pooColor: DISABLED_COLOR,
        startedOn: cap(start),
        left: e.left ? `${e.left}m` : "—",
        right: e.right ? `${e.right}m` : "—",
        finishedOn: cap(finish),
        ml: e.ml ? `${e.ml}ml` : "—",
        pumpLeft: "—",
        pumpRight: "—",
        alert: e.remind ? formatDuration(e.remind) : "—",
        alertColor: e.remind ? FEED_COLOR : DISABLED_COLOR,
      };
    }
    if (e.kind === "pump") {
      return {
        id: e.id,
        date: dateLabel(e.createdAt),
        time: timeLabel(e.createdAt),
        type: "Breast pump",
        typeColor: PUMP_COLOR,
        pee: "–",
        peeColor: DISABLED_COLOR,
        poo: "–",
        pooColor: DISABLED_COLOR,
        startedOn: "—",
        left: "—",
        right: "—",
        finishedOn: "—",
        ml: "—",
        pumpLeft: `${e.pumpLeft}ml`,
        pumpRight: `${e.pumpRight}ml`,
        alert: "—",
        alertColor: DISABLED_COLOR,
      };
    }
    return {
      id: e.id,
      date: dateLabel(e.createdAt),
      time: timeLabel(e.createdAt),
      type: "Nappy change",
      typeColor: NAPPY_COLOR,
      pee: e.pee ? "✓" : "–",
      peeColor: e.pee ? NAPPY_COLOR : DISABLED_COLOR,
      poo: e.poo ? "✓" : "–",
      pooColor: e.poo ? NAPPY_COLOR : DISABLED_COLOR,
      startedOn: "—",
      left: "—",
      right: "—",
      finishedOn: "—",
      ml: "—",
      pumpLeft: "—",
      pumpRight: "—",
      alert: "—",
      alertColor: DISABLED_COLOR,
    };
  });
}

export { minutesAgo };
