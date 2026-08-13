import { cap, dateLabel, feedSides, formatDuration, timeLabel } from "./format";
import type { Entry } from "./types";

const HEADERS = [
  "Date",
  "Time",
  "Type",
  "Nappy pee",
  "Nappy poo",
  "Started on",
  "Left breast (min)",
  "Right breast (min)",
  "Finished on",
  "Top-up (ml)",
  "Pumped left (ml)",
  "Pumped right (ml)",
  "Top-up alert",
];

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function rowFor(e: Entry): string[] {
  const date = dateLabel(e.createdAt);
  const time = timeLabel(e.createdAt);
  if (e.kind === "feed") {
    const { start, finish } = feedSides(e);
    return [
      date,
      time,
      "Full feed",
      "",
      "",
      cap(start),
      String(e.left),
      String(e.right),
      cap(finish),
      String(e.ml || 0),
      "",
      "",
      e.remind ? formatDuration(e.remind) : "",
    ];
  }
  if (e.kind === "pump") {
    return [
      date,
      time,
      "Breast pump",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      String(e.pumpLeft),
      String(e.pumpRight),
      "",
    ];
  }
  return [
    date,
    time,
    "Nappy change",
    e.pee ? "yes" : "no",
    e.poo ? "yes" : "no",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
  ];
}

export function buildCsv(entries: Entry[]): string {
  const sorted = [...entries].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const lines = [HEADERS, ...sorted.map(rowFor)].map((row) =>
    row.map(escapeCsvCell).join(",")
  );
  return lines.join("\r\n");
}

export function downloadCsv(entries: Entry[]): number {
  const csv = buildCsv(entries);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "baby-log.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return entries.length;
}
