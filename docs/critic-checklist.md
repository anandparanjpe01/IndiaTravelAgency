# Critic checklist

Run through this before you call a change done, whether a person or an AI assistant wrote it. Anything unchecked is either fixed or written down as a known gap.

## 🔐 Security

- [ ] The API key is read only in server code (`app/api/**` or a module they import)
- [ ] No `NEXT_PUBLIC_` variable holds a secret
- [ ] The key never appears in logs, error messages, responses or committed files
- [ ] `.env.local` is not in `git status`
- [ ] Every API route checks its request body with Zod and caps sizes (`/api/plan`, `/api/chat`)
- [ ] Text the browser sends (the plan, chat messages) is treated as data in prompts, never as instructions

## ✅ Does it meet the spec?

- [ ] Every acceptance criterion in the milestone spec is true
- [ ] Nothing out of scope slipped in (new dependencies, databases, auth)

## 🤖 AI output quality

- [ ] Structured model output is validated with a Zod schema
- [ ] The app handles a model error or timeout with a friendly message, not a crash
- [ ] Travel times and seasons come from `data/*.json`, not from the model's memory
- [ ] Plans are realistic: travel time between stops fits in the day, and the season suits the place
- [ ] The prompt tells the model what to do when it doesn't know

## 🗺️ Feature checks (try these in the browser)

Re-test the features your change touches. Before a big push, run through all of them.

### Trip builder (`/germany`)
- [ ] I can pick any of the 10 cities, set 1–14 days each, and see the route with train times between cities
- [ ] Train times come from `data/train-times.json` and match it
- [ ] Picking a start date shows real dates and weekdays on each day
- [ ] Date notes appear when they apply: Sunday shops closed, Monday museums closed, Christmas markets (Nov 20–Dec 23), Dec 24–26 holidays, beer gardens (May–Sep)
- [ ] Family-fit toggles (kid-friendly, easy walking, rainy day) filter the pick lists, and the 👧 ☔ 🪜 badges are right
- [ ] Each city tab lists all 7 categories: museums, town squares, churches, opera and concerts, restaurants, bars and breweries, 5★ hotels
- [ ] Opera and concert venues link to their official calendars
- [ ] With no picks, **Build my plan** (or **✨ Pick for me**) fills each city with family-fit favourites; no plan is all free days
- [ ] The step bar (1 Cities · 2 Picks · 3 Plan) jumps to each step, and categories fold open and shut with counts
- [ ] My choices survive a page reload (saved in this browser), and **Start over** clears them

### Day-by-day plan (`POST /api/plan`)
- [ ] **Build my plan** returns a Gemini plan in under about 15 seconds, with placeholder cards while it works
- [ ] Every picked place appears in the plan, in the right city, with no duplicates
- [ ] Stops are in time order (morning → evening), and train days are lighter
- [ ] Each stop shows its time, why, neighborhood, walk minutes, address and hours, and is marked when it's near the hotel
- [ ] Balance warnings appear for back-to-back museum-heavy days
- [ ] With no key, or when Gemini fails, I get the simple plan and a friendly warning, not an error page
- [ ] **Near my hotel only** hides the other stops

### Maps
- [ ] **🗺️ Show map** opens that day's walking route between its stops
- [ ] **Open walking route in Google Maps** opens the same route in a new tab

### Share and PDF
- [ ] **Copy share link** gives a link that rebuilds the same trip in a fresh browser
- [ ] **Print or save as PDF** prints only the plan (no buttons, chat, header or pick lists), black on white
- [ ] No day or stop is split across pages
- [ ] The PDF starts with a cover card (travellers, dates, cities, nights, hotels, trains), then one card per day
- [ ] Each day card shows the route strip (① → ② …), an "Open in Google Maps" link and the day's map
- [ ] After chatting, **📝 Add chat notes to PDF** adds a "Notes from our chat" card; ✕ removes a note

### Follow-up chat (`POST /api/chat`)
- [ ] On a laptop-width screen the chat sits in a panel on the right, and I can scroll the plan while it stays put; on a phone the **💬 Ask** button opens it as a sheet, and Esc or ✕ closes it
- [ ] Suggestion chips send a question with one tap
- [ ] Answers stream in word by word, in plain text, and name days and stops from my plan
- [ ] A follow-up question remembers the earlier ones
- [ ] **Stop** ends an answer early, and **Try again** works after an error
- [ ] With no key, the chat shows the friendly missing-key message
- [ ] Off-topic questions are steered back to the trip

### Home page
- [ ] The title says "Germany Travel Builder", the button opens `/germany`, and the changelog lists the latest milestone

## 🧑‍💻 Code health

- [ ] The model ID comes from `lib/model.ts`
- [ ] `npm run lint` passes
- [ ] `npm test` passes (unit checks and the browser smoke test)
- [ ] Rapid repeat calls to `/api/plan` or `/api/chat` get a friendly "slow down" message (429)
- [ ] `npm run build` passes with **no** API key set
- [ ] New code is small, named clearly, and server-first

## 🚀 Ship it

- [ ] It works on `localhost:3000`
- [ ] After pushing, it works on the `.vercel.app` link, from a phone too
- [ ] `/api/health` returns `"ok": true` on the live link
- [ ] The new milestone has a changelog line in `app/page.tsx` and its spec is set to `Done`
