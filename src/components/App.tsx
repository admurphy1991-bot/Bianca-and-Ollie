"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { downloadCsv } from "@/lib/csv";
import { clockFromSeconds, timeLabel } from "@/lib/format";
import { parseTranscript } from "@/lib/parse";
import { loadPersisted, savePersisted } from "@/lib/storage";
import { elapsedSeconds, resetTimer, tapSide as tapSideTimer } from "@/lib/timer";
import { IDLE_TIMER } from "@/lib/types";
import type { Draft, Entry, Screen, Side, TimerState, VoiceState } from "@/lib/types";
import { useNow } from "@/lib/useNow";
import { useSpeechRecognition } from "@/lib/useSpeechRecognition";
import DayScreen from "./DayScreen";
import DraftSheet from "./DraftSheet";
import ListeningOverlay from "./ListeningOverlay";
import LogScreen from "./LogScreen";
import NowScreen from "./NowScreen";
import TabBar from "./TabBar";
import Toast from "./Toast";
import WeekScreen from "./WeekScreen";

function stampNow(): string {
  return "stamped " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function ensureNotificationPermission() {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

export default function App() {
  // App is only ever mounted client-side (see page.tsx's dynamic ssr:false
  // import), so it's safe to read localStorage directly in lazy initializers
  // rather than an effect — no hydration mismatch, no loading flicker.
  const [persistedInit] = useState(() => loadPersisted());
  const [screen, setScreen] = useState<Screen>("home");
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [manualMode, setManualMode] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftStamp, setDraftStamp] = useState("");
  const [entries, setEntries] = useState<Entry[]>(persistedInit?.entries ?? []);
  const [reminderAt, setReminderAt] = useState<string | null>(
    persistedInit?.reminderAt ?? null
  );
  const [timer, setTimer] = useState<TimerState>(persistedInit?.timer ?? IDLE_TIMER);
  const [toast, setToastMsg] = useState("");

  const transcriptRef = useRef("");
  const voiceStateRef = useRef<VoiceState>("idle");
  const firedReminderRef = useRef<string | null>(null);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);
  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  const now = useNow(timer.activeSide ? 1000 : 20000);

  useEffect(() => {
    savePersisted({ entries, reminderAt, timer });
  }, [entries, reminderAt, timer]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToastMsg(""), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  // Fire (once) when a top-up reminder comes due.
  useEffect(() => {
    if (!reminderAt) return;
    if (now < new Date(reminderAt).getTime()) return;
    if (firedReminderRef.current === reminderAt) return;
    firedReminderRef.current = reminderAt;
    setToastMsg("Top-up alert — time for a top-up");
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("Top-up alert", { body: "Time for a top-up" });
      } catch {
        // ignore
      }
    }
  }, [reminderAt, now]);

  const finalizeTranscript = useCallback((text: string) => {
    // Guards against double-finalizing when a manual stop and the
    // recognizer's own end/result events both fire for the same capture.
    if (voiceStateRef.current !== "listening") return;
    const parsed = parseTranscript(text);
    if (!parsed) {
      setVoiceState("idle");
      setTranscript("");
      setManualMode(false);
      setToastMsg("Didn't catch that — try again");
      return;
    }
    setDraft(parsed);
    setDraftStamp(stampNow());
    setVoiceState("draft");
  }, []);

  const speech = useSpeechRecognition({
    onResult: (text, isFinal) => {
      setTranscript(text);
      if (isFinal) finalizeTranscript(text);
    },
    onEnd: () => {
      if (voiceStateRef.current === "listening") {
        const text = transcriptRef.current;
        if (text) finalizeTranscript(text);
        else setManualMode(true);
      }
    },
    onError: (message) => {
      if (message === "no-speech") {
        setManualMode(true);
      } else if (message !== "aborted") {
        setManualMode(true);
      }
    },
  });

  const startVoice = useCallback(() => {
    setToastMsg("");
    setTranscript("");
    setDraft(null);
    setManualMode(false);
    setVoiceState("listening");
    if (speech.supported) {
      speech.start();
    } else {
      setManualMode(true);
    }
  }, [speech]);

  const cancelVoice = useCallback(() => {
    speech.stop();
    setVoiceState("idle");
    setDraft(null);
    setTranscript("");
    setManualMode(false);
  }, [speech]);

  // Speech recognition's automatic silence-detection isn't reliable across
  // browsers/devices — this lets the user end capture on their own terms
  // instead of the overlay hanging on "Listening…" indefinitely.
  const stopVoice = useCallback(() => {
    speech.stop();
    const text = transcriptRef.current;
    if (text) finalizeTranscript(text);
    else setManualMode(true);
  }, [speech, finalizeTranscript]);

  const onManualSubmit = useCallback(
    (text: string) => {
      speech.stop();
      setTranscript(text);
      finalizeTranscript(text);
    },
    [speech, finalizeTranscript]
  );

  const save = useCallback(() => {
    if (!draft) return;
    const createdAt = new Date().toISOString();
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now());
    const time = timeLabel(createdAt);
    let entry: Entry;
    let message: string;

    if (draft.kind === "feed") {
      entry = {
        id,
        createdAt,
        kind: "feed",
        left: draft.left,
        right: draft.right,
        ml: draft.ml,
        remind: draft.remind,
        startSide: draft.startSide,
      };
      message = `Full feed logged at ${time}` + (draft.remind ? " · alert set" : "");
      if (draft.remind > 0) {
        setReminderAt(new Date(Date.now() + draft.remind * 60000).toISOString());
        ensureNotificationPermission();
      } else {
        setReminderAt(null);
      }
    } else if (draft.kind === "pump") {
      entry = {
        id,
        createdAt,
        kind: "pump",
        pumpLeft: draft.pumpLeft,
        pumpRight: draft.pumpRight,
      };
      message = `Pump logged at ${time} · ${draft.pumpLeft + draft.pumpRight}ml`;
    } else {
      entry = { id, createdAt, kind: "nappy", pee: draft.pee, poo: draft.poo };
      message = `Nappy logged at ${time} · counter updated`;
    }

    setEntries((prev) => [entry, ...prev]);
    setVoiceState("idle");
    setDraft(null);
    setTranscript("");
    setToastMsg(message);
  }, [draft]);

  const tapSideHandler = useCallback(
    (side: Side) => setTimer((t) => tapSideTimer(t, side, Date.now())),
    []
  );
  const resetTimerHandler = useCallback(() => setTimer(resetTimer()), []);
  const finishTimerHandler = useCallback(() => {
    const t = Date.now();
    const left = elapsedSeconds(timer, "left", t);
    const right = elapsedSeconds(timer, "right", t);
    setDraft({
      kind: "feed",
      left: Math.round(left / 60),
      right: Math.round(right / 60),
      ml: 0,
      remind: 0,
      startSide: timer.startSide || "left",
    });
    setTranscript(
      `Timed on the breast — ${clockFromSeconds(left)} left, ${clockFromSeconds(right)} right`
    );
    setDraftStamp(stampNow());
    setVoiceState("draft");
    setTimer(IDLE_TIMER);
  }, [timer]);

  const clearReminder = useCallback(() => setReminderAt(null), []);

  const exportCsvHandler = useCallback(() => {
    const count = downloadCsv(entries);
    setToastMsg(`baby-log.csv exported · ${count} entries`);
  }, [entries]);

  return (
    <div className="flex min-h-screen justify-center bg-bg-canvas sm:py-8">
      <div className="relative flex min-h-screen w-full max-w-[440px] flex-col overflow-hidden bg-bg-app text-ink sm:min-h-[874px] sm:rounded-[32px] sm:border sm:border-[rgba(31,28,25,0.06)] sm:shadow-[0_30px_60px_rgba(31,28,25,0.18)]">
        <div
          className="flex-1 overflow-auto px-[22px] pb-2"
          style={{ paddingTop: "max(66px, calc(env(safe-area-inset-top) + 24px))" }}
        >
          {screen === "home" && (
            <NowScreen
              now={now}
              entries={entries}
              timer={timer}
              onTapSide={tapSideHandler}
              onResetTimer={resetTimerHandler}
              onFinishTimer={finishTimerHandler}
              reminderAt={reminderAt}
              onClearReminder={clearReminder}
            />
          )}
          {screen === "day" && <DayScreen now={now} entries={entries} />}
          {screen === "week" && <WeekScreen now={now} entries={entries} />}
          {screen === "log" && <LogScreen entries={entries} onExport={exportCsvHandler} />}
        </div>

        <TabBar screen={screen} onNavigate={setScreen} onMic={startVoice} />

        {voiceState === "listening" && (
          <ListeningOverlay
            transcript={transcript}
            manualMode={manualMode}
            onCancel={cancelVoice}
            onStop={stopVoice}
            onManualSubmit={onManualSubmit}
          />
        )}

        {voiceState === "draft" && draft && (
          <DraftSheet
            draft={draft}
            transcript={transcript}
            stampLabel={draftStamp}
            onChange={(updater) => setDraft((prev) => (prev ? updater(prev) : prev))}
            onSave={save}
            onDiscard={cancelVoice}
          />
        )}

        {toast && <Toast message={toast} />}
      </div>
    </div>
  );
}
