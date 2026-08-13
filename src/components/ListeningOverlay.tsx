"use client";

import { useState } from "react";

interface ListeningOverlayProps {
  transcript: string;
  manualMode: boolean;
  onCancel: () => void;
  onStop: () => void;
  onManualSubmit: (text: string) => void;
}

const BARS = [0, 0.12, 0.24, 0.36, 0.48];

export default function ListeningOverlay({
  transcript,
  manualMode,
  onCancel,
  onStop,
  onManualSubmit,
}: ListeningOverlayProps) {
  const [manualText, setManualText] = useState("");

  return (
    <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center gap-[34px] bg-ink px-10">
      <div className="flex h-16 items-end gap-[7px]">
        {BARS.map((delay, i) => (
          <div
            key={i}
            className="animate-wv w-[7px] rounded-[7px]"
            style={{
              height: "64px",
              backgroundColor: i === 2 ? "#F0A57F" : "#E2794C",
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>

      {!manualMode && (
        <>
          <div
            className="text-center font-serif text-[26px] leading-[1.3] text-[#F5EFE7]"
            style={{ textWrap: "pretty" }}
          >
            {transcript || "Listening…"}
          </div>
          <button
            onClick={onStop}
            className="rounded-xl bg-feed px-8 py-3 text-[14px] text-white transition-colors hover:bg-feed-hover"
          >
            Done speaking
          </button>
        </>
      )}

      {manualMode && (
        <div className="flex w-full max-w-[300px] flex-col gap-3">
          <div className="text-center text-[13px] leading-[1.5] text-[#8A8078]">
            Voice input isn&apos;t available here — type what you&apos;d say instead.
          </div>
          <input
            autoFocus
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && manualText.trim()) onManualSubmit(manualText.trim());
            }}
            placeholder="This is a full feed…"
            className="rounded-xl border border-[rgba(245,239,231,0.2)] bg-transparent px-3.5 py-3 text-[15px] text-[#F5EFE7] placeholder:text-[#6b625a] focus:border-feed focus:outline-none"
          />
          <button
            onClick={() => manualText.trim() && onManualSubmit(manualText.trim())}
            disabled={!manualText.trim()}
            className="rounded-xl bg-feed py-3 text-[14px] text-white transition-colors hover:bg-feed-hover disabled:opacity-40"
          >
            Done
          </button>
        </div>
      )}

      <button onClick={onCancel} className="px-5 py-2.5 text-[13px] text-[#8A8078]">
        Cancel
      </button>
    </div>
  );
}
