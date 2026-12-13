# Spec: Quality and UX pass

**Milestone:** M5 · **Status:** Draft (waiting for approval)

## 1. Why
As a family planning a Germany trip, I want the app to feel as smooth and trustworthy as the best travel apps, so that I get a great plan quickly on my phone or laptop without getting lost or stuck.

## 2. What the review found (13 Dec 2026)
I tested phone (390 px) and laptop (1440 px) sizes, ran an axe accessibility scan, checked print, and read the builder, plan, chat and API code.

**Working well:** no console errors, no sideways scrolling on phones, the home page loads in under 0.2 s, the key stays on the server, and axe finds no problems on desktop.

| # | Finding | Impact |
|---|---------|--------|
| 1 | With 0 picks you can still build a plan, and you get 10 "Free day: nothing planned yet" cards. This is the first thing a new visitor sees. | High |
| 2 | The phone page is about 13,000 px long: 39 checkboxes, every category open, and the sample plan underneath. It's easy to lose your place. | High |
| 3 | On phones the chat sits at the very bottom of a long plan. | High |
| 4 | Building a plan takes 4–15 s, and only the button text changes while you wait. | Medium |
| 5 | The PDF isn't yet a traveller card with maps and chat notes (see the M4 spec). | Medium |
| 6 | Accessibility: 2 scrollable areas can't be reached by keyboard (axe "serious"). "Link copied", "plan ready" and streaming chat aren't announced to screen readers. | Medium |
| 7 | When copying fails, the share link falls back to a blocking browser pop-up. | Low |
| 8 | There are no automated tests, so a change can break planning or the chat without anyone noticing. | Medium |
| 9 | `/api/plan` and `/api/chat` are public and use your Gemini quota, with no rate limit. | Medium |

## 3. Done when
- [ ] With no picks, **Build my plan** offers **Pick for me**, which fills each city with family-fit top picks, so no plan is all free days.
- [ ] A sticky step bar (1 Cities · 2 Picks · 3 Plan) jumps to each step. Categories fold open and shut and show counts ("Museums · 2 picked"). The sample trip sits behind "See a sample trip".
- [ ] On phones a floating **💬 Ask** button opens the chat as a bottom sheet over the plan.
- [ ] While Gemini plans, the plan area shows placeholder day cards and a progress line.
- [ ] axe reports no problems on phone or laptop. Status messages are announced, and every control has a visible focus ring.
- [ ] The share link has an inline "copy" box instead of a pop-up.
- [ ] `npm test` runs unit tests for the plan builder, dates, train times and schemas, plus a browser smoke test (build a plan, the chat error state, a print-only plan).
- [ ] Each visitor is limited to a sensible number of plan and chat calls per minute, with a friendly "slow down" message.

## 4. Not now
- Editing the plan in place (dragging stops between days); that's a good next milestone.
- User accounts, saved trips on a server, analytics.

---

## 5. Plan
- **Pick for me:** `lib/plan-builder.ts` gets `suggestPicks(stops, prefs)`. It takes the top 2 sights, 1 restaurant and 1 bar per day in each city from our own data and respects the family-fit filters. No model call.
- **Wayfinding:** a new `components/step-nav.tsx` (sticky, client). Each category in `trip-builder.tsx` becomes a `<details>` with a count. The sample plan on `app/germany/page.tsx` moves inside a `<details>`.
- **Mobile chat:** below `lg`, `trip-chat.tsx` renders a floating button and a bottom sheet (`dialog` element, focus trapped, Esc closes). At `lg` and up it keeps the right-side panel.
- **Loading:** a `PlanSkeleton` component, plus an `aria-live` progress line.
- **Accessibility:** add `tabIndex={0}` and a label to the scroll areas; one `aria-live="polite"` region for status messages; `focus-visible` rings; a label on the chat input.
- **Rate limit:** `lib/rate-limit.ts`, a small per-IP limit with a sliding window, used by both routes, returning 429 with a friendly message. It's per server instance, which is best effort on Vercel. For a hard limit, I'd show you Vercel's Firewall rate-limit rule.
- **Tests (new dev dependencies: `vitest` and `@playwright/test`):** `tests/unit/*.test.ts` and `tests/e2e/smoke.spec.ts`, run with no API key. The browser test uses the Chromium that's already installed.
- **PDF (item 5):** built as written in `m4-traveller-card-pdf.md`, after this pass.

## 6. Tasks
- [ ] Pick for me + empty-plan guard
- [ ] Step bar, folding categories, sample trip behind a toggle
- [ ] Mobile chat button + bottom sheet
- [ ] Plan skeleton + progress line
- [ ] Accessibility fixes, re-run axe at phone and laptop sizes
- [ ] Inline share-link box
- [ ] Rate limit on /api/plan and /api/chat
- [ ] Unit tests + browser smoke test, `npm test`
- [ ] Lint, keyless build, push, test the live site on phone and laptop sizes

## 7. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes, including the feature checks
- [ ] `npm run lint`, `npm test` and `npm run build` pass
