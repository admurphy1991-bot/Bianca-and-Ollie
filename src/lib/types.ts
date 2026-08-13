export type Side = "left" | "right";

export type Screen = "home" | "day" | "week" | "log";

export type VoiceState = "idle" | "listening" | "draft";

interface BaseEntry {
  id: string;
  createdAt: string; // ISO timestamp
}

export interface FeedEntry extends BaseEntry {
  kind: "feed";
  left: number; // minutes
  right: number; // minutes
  ml: number; // top-up ml
  remind: number; // minutes-until-alert snapshot at save time (0 = none)
  startSide: Side;
}

export interface PumpEntry extends BaseEntry {
  kind: "pump";
  pumpLeft: number; // ml
  pumpRight: number; // ml
}

export interface NappyEntry extends BaseEntry {
  kind: "nappy";
  pee: boolean;
  poo: boolean;
}

export type Entry = FeedEntry | PumpEntry | NappyEntry;

export type FeedDraft = {
  kind: "feed";
  left: number;
  right: number;
  ml: number;
  remind: number;
  startSide: Side;
};

export type PumpDraft = {
  kind: "pump";
  pumpLeft: number;
  pumpRight: number;
};

export type NappyDraft = {
  kind: "nappy";
  pee: boolean;
  poo: boolean;
};

export type Draft = FeedDraft | PumpDraft | NappyDraft;

export interface TimerState {
  accLeft: number; // seconds accumulated, excluding any run in progress
  accRight: number;
  activeSide: Side | null;
  activeSince: number | null; // epoch ms when the current run started
  startSide: Side | null; // first side tapped this session
}

export const IDLE_TIMER: TimerState = {
  accLeft: 0,
  accRight: 0,
  activeSide: null,
  activeSince: null,
  startSide: null,
};
