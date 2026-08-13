"use client";

import type { Screen } from "@/lib/types";
import { MicIcon } from "./icons";

interface TabBarProps {
  screen: Screen;
  onNavigate: (screen: Screen) => void;
  onMic: () => void;
}

function Tab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-xl py-2.5 text-[12.5px] transition-colors ${
        active ? "bg-neutral-tint text-ink" : "bg-transparent text-muted-light"
      }`}
    >
      {label}
    </button>
  );
}

export default function TabBar({ screen, onNavigate, onMic }: TabBarProps) {
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[104px] bg-gradient-to-t from-bg-app from-62% to-transparent" />
      <div className="absolute inset-x-[22px] bottom-[38px] flex items-center gap-2">
        <Tab label="Now" active={screen === "home"} onClick={() => onNavigate("home")} />
        <Tab label="Day" active={screen === "day"} onClick={() => onNavigate("day")} />
        <button
          onClick={onMic}
          aria-label="Log by voice"
          className="relative -mt-6 flex h-[82px] w-[82px] flex-none items-center justify-center rounded-full bg-feed shadow-[0_10px_26px_rgba(192,86,44,0.34)] transition-colors hover:bg-feed-hover"
        >
          <span className="absolute inset-0 animate-pulse-ring rounded-full border-2 border-[rgba(192,86,44,0.5)]" />
          <MicIcon />
        </button>
        <Tab label="Week" active={screen === "week"} onClick={() => onNavigate("week")} />
        <Tab label="Log" active={screen === "log"} onClick={() => onNavigate("log")} />
      </div>
    </>
  );
}
