# Handoff: Baby Activity Logger (voice-first)

## Overview
A mobile app for logging a baby's feeds, pumping sessions and nappy changes by speaking a single sentence. The user taps the mic, says one phrase, and the app parses it into a structured entry that they confirm (and can adjust) before saving. Date and time are stamped automatically — never spoken.

Three entry types, determined by **the first words of the utterance**:

| Opening phrase | Type | Fields captured |
|---|---|---|
| "This is a full feed…" | `feed` | started-on side, left minutes, right minutes, finished-on side (derived), top-up ml, top-up alert |
| "This is a breast pump…" | `pump` | ml pumped from left, ml pumped from right |
| "This is just a nappy change…" | `nappy` | pee (bool), poo (bool) |

Secondary features: a running nappy counter, a manual breast stopwatch, a daily-totals view, a weekly patterns view, and a full log book with CSV export.

## About the Design Files
The files in this bundle are **design references created in HTML** — a prototype showing intended look and behavior, not production code to copy directly. `Baby Voice Log.dc.html` is a single-file React-ish prototype using an internal component format; treat it as a visual and behavioral spec.

The task is to **recreate this design in the target codebase's environment** using its established patterns and libraries. If no codebase exists yet (the stated goal is GitHub + Vercel), the recommended stack is **Next.js (App Router) + TypeScript + Tailwind**, deployed to Vercel. See "Suggested implementation notes" at the end.

`ios-frame.jsx` is only the device bezel used to present the mockup — **do not port it**. It is not part of the product.

## Fidelity
**High-fidelity.** Final colors, typography, spacing, radii and interactions are specified below and should be recreated faithfully. Where the codebase already has a design system, map these values onto it rather than duplicating tokens.

## Screens / Views

The app is a single-screen shell: a scrolling content area, a fixed bottom tab bar with a raised central mic button, and two full-screen overlays (Listening, Draft confirm).

Device canvas: 402 × 874 (iPhone logical size). Content area padding `66px 22px 8px` (top padding clears the status bar). Background `#FBF7F1`. Body text color `#1F1C19`.

---

### 1. Now (tab: "Now", default)

Purpose: at-a-glance state at 3am — how long since the last feed, how many nappies today, and a one-tap way to log.

Vertical stack, `display:flex; flex-direction:column; gap:18px`.

**Header row** — `display:flex; align-items:baseline; justify-content:space-between`
- Left: "Today" — Instrument Serif 30px
- Right: current date, e.g. "Wed 13 Aug" (`toLocaleDateString('en-GB', {weekday:'short', day:'numeric', month:'short'})`) — 12.5px, `#A8A099`

**Feed clock card** — white, `1px solid rgba(31,28,25,.08)`, radius 20, padding `20px 20px 18px`, `gap:16px` column
- Eyebrow "SINCE LAST FEED" — 10.5px, letter-spacing .13em, uppercase, `#C0562C`
- Big value — Instrument Serif 52px / line-height 1, e.g. "1h 42m" (or "just now")
- Detail line — 12.5px `#8A8078`, e.g. "11m left · 7m right · 30ml at 12:30"
- Two chips, `display:flex; gap:8px; margin-top:13px`, each `flex:1`, radius 12, padding `10px 12px`:
  - Started on — bg `#FAF2ED`, eyebrow 10px uppercase `#B5897A`, value Instrument Serif 21px `#8A3F1F`
  - Finished on — bg `#F3E7DF`, same type treatment

**Nappy counter card** — white, radius 20, padding 20, `display:flex; align-items:center; gap:18px`
- Left: 88×88 circle, bg `#EDF1EA`, containing the day's total in Instrument Serif 40px `#3C5A4B` and "TODAY" 10px uppercase `#7D9086`
- Right column (`flex:1`, gap 9): eyebrow "NAPPY COUNTER" 10.5px uppercase `#4C6B57`; two tiles side by side (`flex:1`, bg `#F5F7F3`, radius 11, padding `9px 11px`) showing pee count and poo count in Instrument Serif 22px `#3C5A4B` with an 11.5px `#8A8078` label; footer line "Last one 38m ago" 12px `#A8A099`

**Breast timer card** — white, radius 20, padding `18px 18px 16px`, gap 13
- Header row: "BREAST TIMER" eyebrow `#C0562C`; right "0:00 total" 12px `#A8A099`
- Two tappable side panels (`flex:1`, radius 15, padding `13px 14px`, `1.5px` border, transition `border-color .15s, background .15s`):
  - idle: border `rgba(31,28,25,.1)`, bg `#fff` · running: border `#C0562C`, bg `#FAF2ED`
  - contents: "Left"/"Right" 11.5px `#8A8078`; elapsed `m:ss` Instrument Serif 32px; action label 11.5px `#C0562C` reading Start / Pause / Resume
- When any time is on the clock: a row with "Reset" (bordered, 13px `#8A8078`) and "Finish & log feed" (`flex:1`, bg `#1F1C19`, text `#FBF7F1`, radius 12, hover `#3A342E`)

**Top-up alert pill** (only when a reminder is set) — bg `#F3E7DF`, border `rgba(192,86,44,.22)`, radius 16, padding `13px 16px`; 8px `#C0562C` dot, "Top-up alert in 3h 00m" 13.5px `#8A3F1F`, and a "Clear" affordance 12.5px `#B08A78`

**Recent** — eyebrow "RECENT", then the three most recent entries as white rows (border `rgba(31,28,25,.07)`, radius 14, padding `12px 14px`, gap 13): a 6px type-colored dot, title + detail, and the time right-aligned 12px `#A8A099`

Bottom spacer: 96px (clears the tab bar).

---

### 2. Day (tab: "Day")

Purpose: daily totals and a full timeline.

- Title "Daily totals" — Instrument Serif 30px
- 2-column grid of stat tiles, `gap:12px`, each white, radius 18, padding 16: eyebrow (uppercase 10.5px, type-colored) + value Instrument Serif 40px, optional 12px `#8A8078` sub-line
  - Feeds (count) · Top-ups (ml) · Breast time (min, sub-line "34 left · 25 right") · Pumped (ml, sub-line "70 left · 55 right", eyebrow `#6B5B8A`) · Nappies (count, sub-line "3 pee · 1 poo", eyebrow `#4C6B57`)
- "TIMELINE" eyebrow, then rows: 44px right-aligned time gutter (12px `#A8A099`), a 1px vertical rule `rgba(31,28,25,.1)` with an 8px type-colored dot at `top:17px`, then title (14px) + detail (12px `#8A8078`)

---

### 3. Week (tab: "Week")

Purpose: spot patterns.

- Title "This week" — Instrument Serif 30px
- Two chart cards (white, radius 20, padding `18px 18px 14px`):
  - "FEEDS PER DAY" (`#C0562C`) with "avg 8.4" right-aligned; 120px-tall row of 7 bars, `gap:9px`, each bar `border-radius:6px 6px 3px 3px`, height = `count / 10 * 92px`; value above, day label below (11px `#A8A099`). Past days `#EFD9CB`, today `#C0562C`.
  - "NAPPIES PER DAY" (`#4C6B57`), 96px tall, height = `count / 10 * 72px`. Past days `#D8E0D6`, today `#4C6B57`.
- Insight card — bg `#F3EDE3`, radius 18, padding `16px 18px`, 13.5px/1.55 `#5C544C`

---

### 4. Log (tab: "Log")

Purpose: the complete record, and CSV export.

- Title "Log book" + entry count
- Export button — full width, bg `#1F1C19`, text `#FBF7F1`, radius 15, padding `14px 0`, 14px, with a 15px download glyph; hover `#3A342E`
- Helper line 12px `#8A8078`: "All fields, one row per entry. Share with your midwife or open in a spreadsheet."
- Table — bordered container radius 16, `overflow:auto`, inner `min-width:730px`. CSS grid, columns:
  `70px 48px 92px 38px 38px 52px 44px 44px 52px 54px 54px 54px 54px`
  Headers: Date · Time · Type · Pee · Poo · Start · Left · Right · Finish · Top-up · Pmp L · Pmp R · Alert
  Header row 10.5px uppercase `#A8A099`, border-bottom `rgba(31,28,25,.09)`. Body rows 12.5px, border-bottom `rgba(31,28,25,.05)`, padding `12px 14px`.
  Cells not applicable to the row's type render an em-dash and keep their grid position. Type cell is colored by type. Pee/poo render ✓ (in `#4C6B57`) or – (in `#C2BBB2`).

---

### 5. Listening overlay

Full-bleed `#1F1C19`, centered column, gap 34, z-index 70.
- Five waveform bars: 7px wide, 64px tall, radius 7, `gap:7px`, colors `#E2794C` with the middle bar `#F0A57F`; animation `wv .9s ease-in-out infinite` with 0/.12/.24/.36/.48s delays, keyframes `0%,100% { transform: scaleY(.22) } 50% { transform: scaleY(1) }`
- Live transcript — Instrument Serif 26px/1.3 `#F5EFE7`, centered, `text-wrap:pretty`. Reveals progressively over ~1.5s (see State Management for the timing caveat).
- "Cancel" — 13px `#8A8078`

---

### 6. Draft confirm sheet

Scrim `rgba(31,28,25,.42)`, sheet anchored bottom: bg `#FBF7F1`, radius `28px 28px 0 0`, padding `26px 22px 40px`, gap 16, animation `rise .28s ease-out` (`from { opacity:0; transform: translateY(14px) }`).
- Header: 9px type-colored dot + title (Instrument Serif 26px) — "Full feed" / "Breast pump" / "Nappy change"; right "stamped 14:12" 12.5px `#A8A099`
- Transcript echo — 13px italic `#8A8078` in quotes
- Field rows — white, border `rgba(31,28,25,.08)`, radius 14, padding `13px 14px`, gap 8 between rows. Label 14px on the left, control on the right:
  - **Stepper** (numeric): − and + as 28px circles bg `#F1EBE2`, value centered in a 62px min-width box, 15px
  - **Toggle** (bool): 58×31 track radius 31 (`#4C6B57` on / `#DED6CA` off), 25px white knob at `left:3px` / `left:30px`, `transition: .18s`
  - **Side picker**: two pills, padding `7px 15px`, radius 10, 13px — selected `#1F1C19`/`#FBF7F1`, unselected `#F1EBE2`/`#8A8078`
- Actions: "Discard" (`flex:1`, bordered, `#5C544C`) and "Save entry" (`flex:2`, bg `#1F1C19`, text `#FBF7F1`, radius 15, padding `15px 0`, 14.5px, hover `#3A342E`)

Field rows by type:
- feed → Started on (side picker) · Left breast (min, step 1, 0–60) · Right breast (min, step 1, 0–60) · Top-up (ml, step 5, 0–250) · Top-up alert (step 30min, 0–480, displays "3h 00m" or "off")
- pump → Pumped — left (ml, step 10, 0–400) · Pumped — right (ml, step 10, 0–400)
- nappy → Pee (toggle) · Poo (toggle)

---

### Tab bar (fixed)

Positioned `left:22px; right:22px; bottom:38px`, `display:flex; align-items:center; gap:8px`. Above it, a 104px gradient fade `linear-gradient(to top, #FBF7F1 62%, transparent)` (pointer-events none).

Order: **Now · Day · [mic] · Week · Log**. Text tabs are `flex:1`, 12.5px, padding `10px 0`, radius 12; active = `#1F1C19` on `#F1EBE2`, inactive = `#A8A099` on transparent.

Mic button: 82px circle, bg `#C0562C` (hover `#A8481F`), `margin-top:-24px`, shadow `0 10px 26px rgba(192,86,44,.34)`, white mic glyph, plus a pulsing ring — `2px solid rgba(192,86,44,.5)`, animation `pulse 2.6s ease-out infinite`, keyframes `0% { transform: scale(1); opacity:.5 } 100% { transform: scale(1.7); opacity:0 }`.

### Toast

`left:22px; right:22px; bottom:140px`, bg `#1F1C19`, text `#F5EFE7`, radius 15, padding `14px 18px`, 13.5px, `rise .24s ease-out`, auto-dismiss after 3200ms.

## Interactions & Behavior

**Voice capture flow**
1. Tap mic → Listening overlay opens, transcript reveals progressively.
2. On completion (prototype: fixed 1.5s + 500ms) → Draft confirm sheet opens with parsed fields.
3. User adjusts any field with steppers/toggles/pickers.
4. "Save entry" → entry prepended to the log, overlay closes, toast shows; a feed with a non-zero alert sets `reminderMins`.
5. "Discard" or "Cancel" → all timers cleared, state returns to idle.

**Type routing** — the leading phrase selects the record type. In production this is an intent classification over the transcript; in the prototype it is passed in directly. Only the matching type's fields are collected.

**Nappy independence** — saving a nappy must not touch the feed clock or feed totals. This was an explicit requirement: "one more nappy with pee and no poo" bumps the nappy counter only.

**Breast stopwatch** — tapping a side starts it; tapping the other side switches (auto-pausing the first, single-active-side invariant); tapping the running side pauses. "Finish & log feed" clears the timer, converts seconds to whole minutes (`Math.round(sec/60)`), sets `startSide` to whichever side was tapped first, and opens the draft sheet pre-filled (top-up 0, alert off).

**Finished-on derivation** — if both sides have time, finished = the opposite of `startSide`; if only one side has time, started and finished are both that side; if neither, em-dash.

**CSV export** — builds a `text/csv` Blob and triggers a download named `baby-log.csv`; shows a toast with the row count. Headers:
`Date, Time, Type, Nappy pee, Nappy poo, Started on, Left breast (min), Right breast (min), Finished on, Top-up (ml), Pumped left (ml), Pumped right (ml), Top-up alert`
Cells not applicable to a row are empty strings in the CSV (em-dashes are display-only). **Note for production:** values must be quoted/escaped — the prototype naively joins on commas.

**Ordering invariant** — every list (Recent, Timeline, Log) renders from a single array sorted strictly by recency. This bit twice during design; derive the display time from one timestamp rather than storing time and "minutes ago" separately.

## State Management

Prototype state (flat):

| Key | Type | Purpose |
|---|---|---|
| `screen` | `'home' \| 'day' \| 'week' \| 'log'` | active tab |
| `voice` | `'idle' \| 'listening' \| 'draft'` | overlay state |
| `transcript` | string | text revealed so far |
| `draft` | object \| null | parsed, editable entry |
| `entries` | Entry[] | the log |
| `reminderMins` | number | minutes until the next top-up alert (0 = none) |
| `toast` | string | transient confirmation |
| `tLeft`, `tRight` | number (sec) | stopwatch accumulators |
| `tActive` | `'left' \| 'right' \| null` | which side is running |
| `tStart` | `'left' \| 'right' \| null` | first side tapped this session |

Entry shape:
```ts
type Entry =
  | { id: number; kind: 'feed';  time: string; ago: number;
      left: number; right: number; ml: number; remind: number; startSide: 'left'|'right' }
  | { id: number; kind: 'pump';  time: string; ago: number; pumpLeft: number; pumpRight: number }
  | { id: number; kind: 'nappy'; time: string; ago: number; pee: boolean; poo: boolean };
```
In production replace `time` + `ago` with a single ISO `createdAt` and derive both.

Derived per render: totals (feed count, top-up ml, breast minutes, pump ml, nappy count, pee/poo split), sorted entry list, weekly aggregates, the CSV row set.

Timers: one 1s interval for the stopwatch (cleared whenever no side is active), one interval for the transcript reveal, and one timeout that guarantees the hand-off to the draft state. **Do not chain per-character timeouts** — backgrounded tabs throttle them and the flow stalls. All timers are cleared on unmount, cancel and save.

Data fetching: none in the prototype (all local). Production needs persistence (feeds/pumps/nappies per baby per user), speech-to-text, intent+entity parsing, and local notification scheduling for the top-up alert.

## Design Tokens

**Colors**
| Token | Hex | Use |
|---|---|---|
| bg-app | `#FBF7F1` | app background |
| bg-canvas | `#EDE7DD` | presentation canvas only |
| surface | `#FFFFFF` | cards, rows |
| ink | `#1F1C19` | primary text, primary button |
| ink-hover | `#3A342E` | primary button hover |
| muted | `#8A8078` | secondary text |
| muted-light | `#A8A099` | tertiary text, inactive tabs |
| disabled | `#C2BBB2` | empty table cells |
| feed | `#C0562C` | feed accent |
| feed-dark | `#8A3F1F` | feed text on tint |
| feed-hover | `#A8481F` | mic hover |
| feed-tint-1 | `#FAF2ED` | started-on chip, active timer side |
| feed-tint-2 | `#F3E7DF` | finished-on chip, alert pill |
| feed-bar | `#EFD9CB` | inactive chart bars |
| feed-wave | `#E2794C` / `#F0A57F` | waveform |
| nappy | `#4C6B57` | nappy accent, toggles on |
| nappy-dark | `#3C5A4B` | nappy numerals |
| nappy-tint-1 | `#EDF1EA` | counter circle |
| nappy-tint-2 | `#F5F7F3` | pee/poo tiles |
| nappy-bar | `#D8E0D6` | inactive chart bars |
| pump | `#6B5B8A` | pump accent |
| neutral-tint | `#F1EBE2` | steppers, active tab |
| neutral-tint-2 | `#F3EDE3` | insight card |
| toggle-off | `#DED6CA` | toggle track off |
| overlay | `rgba(31,28,25,.42)` | sheet scrim |
| border | `rgba(31,28,25,.08)` | card borders |
| border-strong | `rgba(31,28,25,.14)` | secondary buttons |
| divider | `rgba(31,28,25,.05–.10)` | table/row rules |

**Typography** — Instrument Serif (display numerals and titles) + Instrument Sans (all UI text), Google Fonts.
Scale: 52 / 40 / 32 / 30 / 26 / 22 / 21 / 15 / 14.5 / 14 / 13.5 / 13 / 12.5 / 12 / 11.5 / 11 / 10.5 / 10 px.
Eyebrows: 10–10.5px, `letter-spacing: .13em`, uppercase.

**Spacing** — 2 · 3 · 4 · 6 · 8 · 9 · 10 · 12 · 13 · 14 · 16 · 18 · 20 · 22 · 26 · 34 · 40 (px). Card gap 18, inner gap 8–16.

**Radius** — 10 · 11 · 12 · 14 · 15 · 16 · 18 · 20 · 28 (sheet top) · 9999 (pills, circles).

**Shadows** — mic `0 10px 26px rgba(192,86,44,.34)`; toggle knob `0 1px 3px rgba(0,0,0,.2)`. Cards use borders, not shadows.

**Motion** — `wv` .9s waveform · `pulse` 2.6s mic ring · `rise` .24–.28s ease-out for sheet and toast · .15s color transitions on timer panels · .18s on toggles.

## Assets
No images. Two inline SVGs: the mic glyph (26×34) and the download glyph (15×15) — both stroke-based, `stroke-width` 1.5–2.4, round caps. Fonts load from Google Fonts (`Instrument Sans` 400–700 + italic, `Instrument Serif`). No third-party icon library.

## Files
- `Baby Voice Log.dc.html` — the full prototype (template + logic in one file). All screens, the voice flow, the stopwatch, and CSV export.
- `ios-frame.jsx` — presentation-only device bezel. Not part of the product; do not port.

## Suggested implementation notes (Next.js + Vercel)

- **Stack**: Next.js App Router, TypeScript, Tailwind. Map the tokens above into `tailwind.config.ts` (`feed`, `nappy`, `pump`, `ink`, `muted`, surface tints) rather than hard-coding hexes.
- **Persistence**: this is a phone-in-the-dark app used by one or two people. Start with local persistence (IndexedDB or `localStorage`) so it works offline, then layer a hosted DB (Vercel Postgres / Supabase) if the log needs to sync between parents.
- **Voice**: the Web Speech API (`SpeechRecognition`) covers dictation in Chrome and Safari for a PWA. Parsing can start as regex over the transcript (leading-phrase → type; `\d+` + unit → field) and move to an LLM call if phrasing varies. Keep the confirm card either way — it is the safety net.
- **Alerts**: a scheduled local notification via a service worker; a PWA installed to the home screen is the cheapest route to that on iOS.
- **PWA**: add a manifest and install prompt. This is a one-handed, middle-of-the-night app; make it launch full-screen with no browser chrome.
- **Accessibility**: 44px minimum hit targets are respected throughout; keep them. Consider a dark theme for night use — the palette has the tints for it but it is not designed yet.
