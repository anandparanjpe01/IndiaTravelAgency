# Spec: Traveller-card PDF with chat notes and day maps

**Milestone:** M4 · **Status:** Draft (waiting for approval)

## 1. Why
As a traveller, I want the PDF of my plan to look like a set of cards I can show on my phone or on paper, with each day's route map and the useful answers from my chat, so that everything I need on the day is in one place.

## 2. Done when
<!-- Drafted from your messages; edit these lines if they're not what you mean. -->
- [ ] When I press **Print or save as PDF**, I get a trip cover card, then one card per day: date, city, hotel, and each stop with time, address and hours.
- [ ] Each day card shows a map of that day's route, from the first stop to the last.
- [ ] After chatting, I can press **Add chat notes to PDF**. A short "Notes from our chat" card then appears in the plan and the PDF.
- [ ] A card never splits across two pages.
- [ ] If the chat summary fails, I see a friendly message, and the PDF still prints without it.

## 3. Not now
- A server-made PDF file (we keep the browser's "Save as PDF").
- QR codes, offline maps, or turn-by-turn directions.
- Saving chat notes in share links (they're kept on this device only).

---

## 4. Plan
- **Card layout (print only, `app/globals.css` + `components/trip-plan-view.tsx`):**
  - Each day becomes a bordered card with rounded corners. It has a header strip ("Day 3 · Tue 16 Dec · Munich"), the hotel line, then the stops as a compact timeline: time · name · address · hours · walk minutes.
  - Cards use `break-inside: avoid`, two per A4/Letter page where they fit. The first card is a **cover card**: travellers (2 adults and an 11-year-old), the date range, the cities with nights and hotels, and the train legs.
  - The buttons, the chat box and the "near hotel" filter stay hidden in print. On screen the plan looks the same as today.
- **Day maps in the PDF:**
  - Our data has addresses but no coordinates, and there's no keyless static map service, so a map image isn't possible without a new API key.
  - Plan: print the same Google Maps walking-route embed that "Show map" uses, inside each day card. A hidden copy renders for print even when the map is closed on screen, at a fixed size (about 9 × 5 cm), with lazy loading off so it's ready before printing.
  - Backup on every card: a printed **route strip** (① Marienplatz → 8 min → ② Frauenkirche → …) and the short Google Maps route link, so the card is useful even if a printer drops the map.
- **Chat notes:**
  - `components/trip-chat.tsx` reports its messages up to `TripPlanView` (an `onMessagesChange` prop).
  - New button **Add chat notes to PDF** (shown after at least one answer) calls `POST /api/chat-notes`.
  - `app/api/chat-notes/route.ts` (new, server only) calls `generateText` with `Output.object` and a Zod schema `{ notes: string[] (max 8, each ≤ 200 chars) }`. The prompt lives in `lib/prompts.ts` (`chatNotesPrompt`): "turn this chat into short, practical notes for the traveller card".
  - The notes are saved in localStorage next to the plan and shown in a "Notes from our chat" card that prints after the day cards. Each note has a ✕ to remove it.
- **Also:** the chat prompt asks for plain text (no Markdown stars).
- **Data shapes:** `ChatNotesRequest { plan: TripPlanInput, messages: UIMessage[] (≤ 20) }` → `{ notes: string[] }`.
- **No new dependencies.** The model comes from `GEMINI_MODEL`, the key stays server-side, and the build passes with no key.

## 5. Tasks
- [ ] Plain-text answers in the chat prompt.
- [ ] Day cards and cover card: print CSS and markup.
- [ ] Day map and route strip printed in each card.
- [ ] Lift chat messages up; add `/api/chat-notes` with a Zod schema and a prompt in `lib/prompts.ts`.
- [ ] "Add chat notes to PDF" button, the notes card, and localStorage.
- [ ] Render the PDF locally with Playwright and check the cards, maps and notes; then lint, a keyless build, push, and check the live site.

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [ ] `npm run lint` and `npm run build` pass
