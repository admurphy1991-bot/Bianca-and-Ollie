import type { Draft, Side } from "./types";

export type ParsedKind = "feed" | "pump" | "nappy" | null;

/**
 * The leading phrase selects the record type ("This is a full feed…" /
 * "This is a breast pump…" / "This is just a nappy change…"). Falls back to
 * keyword scoring for phrasing that doesn't match the exact lead-in, since
 * real speech-to-text output varies.
 */
export function classifyKind(transcript: string): ParsedKind {
  const t = transcript.trim().toLowerCase();
  if (!t) return null;
  if (/^this is a full feed/.test(t)) return "feed";
  if (/^this is a breast pump/.test(t)) return "pump";
  if (/^this is (just )?a nappy change/.test(t)) return "nappy";
  if (/\bnappy\b|\bdiaper\b/.test(t)) return "nappy";
  if (/\bpump(ed|ing)?\b/.test(t)) return "pump";
  if (/\bfeed(ing)?\b/.test(t)) return "feed";
  return null;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Splits on "and"/"," (clause boundaries in spoken lists) with each piece's start offset. */
function clausesWithOffsets(text: string): { text: string; start: number }[] {
  const parts = text.split(/(,|\band\b)/);
  const result: { text: string; start: number }[] = [];
  let pos = 0;
  for (const part of parts) {
    if (part !== "," && part !== "and") {
      result.push({ text: part, start: pos });
    }
    pos += part.length;
  }
  return result;
}

function nearestNumberIn(
  text: string,
  keyword: string,
  kIdx: number,
  maxDistance: number
): number | null {
  let best: { val: number; dist: number } | null = null;
  for (const m of text.matchAll(/\d+/g)) {
    const idx = m.index ?? 0;
    const dist = Math.abs(idx - kIdx);
    if (dist <= maxDistance && (!best || dist < best.dist)) {
      best = { val: parseInt(m[0], 10), dist };
    }
  }
  return best ? best.val : null;
}

/**
 * Nearest digit run to a keyword. Numbers are scoped to the keyword's own
 * clause first (split on "and"/",") so "left boob for 10 and right for 8"
 * doesn't let "8" leak into the "left" match — falling back to a
 * transcript-wide search only if the clause itself has no number.
 */
function nearestNumber(text: string, keyword: string, maxDistance = 40): number | null {
  const kIdx = text.indexOf(keyword);
  if (kIdx === -1) return null;

  const clause = clausesWithOffsets(text).find(
    (c) => kIdx >= c.start && kIdx < c.start + c.text.length
  );
  if (clause) {
    const inClause = nearestNumberIn(clause.text, keyword, kIdx - clause.start, maxDistance);
    if (inClause !== null) return inClause;
  }
  return nearestNumberIn(text, keyword, kIdx, maxDistance);
}

function firstSideMentioned(text: string): Side | null {
  const l = text.indexOf("left");
  const r = text.indexOf("right");
  if (l === -1 && r === -1) return null;
  if (l === -1) return "right";
  if (r === -1) return "left";
  return l < r ? "left" : "right";
}

function parseFeed(transcript: string): Draft {
  const t = transcript.toLowerCase();

  const startedOn = /started on (left|right)/.exec(t)?.[1] as Side | undefined;
  const startSide: Side = startedOn ?? firstSideMentioned(t) ?? "left";

  const left = clamp(nearestNumber(t, "left") ?? 0, 0, 60);
  const right = clamp(nearestNumber(t, "right") ?? 0, 0, 60);
  const ml = clamp(nearestNumber(t, "ml") ?? nearestNumber(t, "top") ?? 0, 0, 250);

  const remindIdx = t.indexOf("remind");
  let remind = 0;
  if (remindIdx !== -1) {
    const window = t.slice(remindIdx, remindIdx + 30);
    const num = window.match(/\d+/)?.[0];
    if (num) {
      const isHours = /hour|hr\b/.test(window);
      remind = clamp(
        Math.round((isHours ? parseInt(num, 10) * 60 : parseInt(num, 10)) / 30) * 30,
        0,
        480
      );
    }
  }

  return { kind: "feed", left, right, ml, remind, startSide };
}

function parsePump(transcript: string): Draft {
  const t = transcript.toLowerCase();
  const pumpLeft = clamp(nearestNumber(t, "left") ?? 0, 0, 400);
  const pumpRight = clamp(nearestNumber(t, "right") ?? 0, 0, 400);
  return { kind: "pump", pumpLeft, pumpRight };
}

function parseNappy(transcript: string): Draft {
  const t = transcript.toLowerCase();
  const pee = /\bno\s+(pee|wee)\b/.test(t) ? false : /\b(pee|wee|wet)\b/.test(t);
  const poo = /\bno\s+(poo|poop)\b/.test(t) ? false : /\b(poo|poop|dirty)\b/.test(t);
  return { kind: "nappy", pee, poo };
}

/** Parses a transcript into an editable draft. Returns null if the type can't be determined. */
export function parseTranscript(transcript: string): Draft | null {
  const kind = classifyKind(transcript);
  if (kind === "feed") return parseFeed(transcript);
  if (kind === "pump") return parsePump(transcript);
  if (kind === "nappy") return parseNappy(transcript);
  return null;
}
