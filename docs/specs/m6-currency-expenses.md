# Spec: Multiple currencies and trip expenses

**Milestone:** M6 · **Status:** Draft (waiting for approval)

## 1. Why
As a family travelling from home to Germany, I want to record what we spend in any currency and see totals in euros and in our home currency, so that we know where the money goes and stay on budget.

## 2. Done when
<!-- Drafted from your message; edit these lines if they're not what you mean. -->
- [ ] I can pick my home currency (default USD; INR, GBP, CAD and others from Frankfurter's list).
- [ ] A quick converter shows "€25 ≈ $27.04" and the other way round, with the rate's date.
- [ ] I can add an expense with day, city, category (hotel, food, transport, tickets, shopping, other), a note, an amount and a currency, and I can edit or delete it.
- [ ] Each stop in my plan has **+ Expense**, which fills in the day, city and category for me.
- [ ] I see totals in EUR and my home currency: for the whole trip, per day, per city and per category. An optional budget shows "€X left".
- [ ] Expenses survive a reload and travel with the share link.
- [ ] If Frankfurter is down, I see the last rates we saved with their date, or a friendly message. Amounts entered in euros still work.

## 3. Not now
- Splitting costs between people, receipts or photos, bank or card import.
- Predicting costs for each stop with Gemini (made-up prices would be unreliable).
- Expenses in the PDF (could follow the traveller-card PDF).

---

## 4. Plan
- **Rates source:** Frankfurter v2, free with no key: `GET https://api.frankfurter.dev/v2/rates?base=EUR&quotes=USD,INR,…`. It returns `[{ date, base, quote, rate }]`. I checked this live today: EUR→USD 1.0814 on 2026-12-13.
- **Files:**
  - `app/api/rates/route.ts` (new, server): fetches EUR-based rates for every currency once, validates them with Zod, and caches them for 12 hours (`next: { revalidate: 43200 }`). Returns `{ date, base: "EUR", rates: { USD: 1.0814, … } }`. The browser calls our route rather than Frankfurter directly, so we get one cached call and a single place to handle errors.
  - `lib/currency.ts` (new): `RatesResponse` Zod schema, `convert(amount, from, to, rates)` (via EUR), `formatMoney(amount, currency)` with `Intl.NumberFormat`, and the list of currencies we offer.
  - `lib/expenses.ts` (new): `Expense` Zod schema `{ id, day?, city?, category, note (≤ 120), amount (> 0, ≤ 1,000,000), currency (3 letters) }`, the categories, and `totals(expenses, rates, home)` → by trip, day, city and category.
  - `components/expenses-panel.tsx` (new, client): home-currency picker, budget, converter, add/edit form, list, and totals (simple bars, no chart library). It sits below the plan as a "💶 Money" section.
  - `components/trip-plan-view.tsx`: an **+ Expense** link on each stop and day, which opens the form prefilled.
  - `components/trip-builder.tsx`: expenses, home currency and budget join the saved state (localStorage) and the share link (with the existing size limits).
- **Rounding:** amounts are stored as entered, in their own currency, and converted only for display with the latest rates. The UI shows the rate date ("Rates from 13 Dec 2026, European Central Bank and others via Frankfurter").
- **Security:** no keys involved. The rates route only calls the fixed Frankfurter URL; no user input goes into it. No new dependencies.

## 5. Tasks
- [ ] `lib/currency.ts` + `app/api/rates/route.ts` with caching and a friendly fallback
- [ ] `lib/expenses.ts` schema and totals, with a few unit checks
- [ ] Money panel: home currency, converter, add/edit/delete, totals, budget
- [ ] "+ Expense" on plan stops; save in localStorage and the share link
- [ ] Changelog line, critic-checklist feature checks for money, lint, keyless build, push, live test

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [ ] `npm run lint` and `npm run build` pass
