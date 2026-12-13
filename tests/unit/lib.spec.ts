import { expect, test } from "@playwright/test";
import { CATEGORIES, CITY_OPTIONS } from "@/lib/germany-picks";
import { fitsPrefs, simplePlan, skeleton, suggestPicks, TIME_ORDER } from "@/lib/plan-builder";
import { ChatRequest, PlanRequest } from "@/lib/plan-schema";
import { rateLimit } from "@/lib/rate-limit";
import { formatMinutes, trainMinutes } from "@/lib/train-times";
import { addDays, dateNotes, weekday } from "@/lib/trip-dates";

const NO_PREFS = { kid: false, easyWalking: false, rainy: false };
const cities = CITY_OPTIONS.map((c) => c.city);

test.describe("train times", () => {
  test("every city pair has a time, the same both ways", () => {
    for (const a of cities)
      for (const b of cities) {
        if (a === b) continue;
        const m = trainMinutes(a, b);
        expect(m, `${a} → ${b}`).toBeGreaterThan(0);
        expect(trainMinutes(b, a)).toBe(m);
      }
  });
  test("formats minutes for people", () => {
    expect(formatMinutes(65)).toBe("1 h 5 min");
    expect(formatMinutes(120)).toBe("2 h");
    expect(formatMinutes(45)).toBe("45 min");
  });
});

test.describe("trip dates", () => {
  test("adds days across months and years", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(weekday("2026-12-14")).toBe("Monday");
  });
  test("notes closures, markets and holidays", () => {
    expect(dateNotes("2026-12-14").join(" ")).toMatch(/museums are closed/);
    expect(dateNotes("2026-12-13").join(" ")).toMatch(/shops are closed/);
    expect(dateNotes("2026-12-01").join(" ")).toMatch(/Christmas markets/);
    expect(dateNotes("2026-12-25").join(" ")).toMatch(/Christmas holidays/);
    expect(dateNotes("2026-07-15").join(" ")).toMatch(/Beer garden/);
  });
});

test.describe("plan builder", () => {
  const req = {
    stops: [
      { city: "Munich", days: 3 },
      { city: "Nuremberg", days: 3 },
      { city: "Düsseldorf", days: 4 },
    ],
    picked: [] as string[],
    prefs: NO_PREFS,
    startDate: "2026-12-14",
  };

  test("skeleton numbers days, dates them, and adds train legs", () => {
    const s = skeleton(req);
    const days = s.flatMap((c) => c.days);
    expect(days.map((d) => d.dayNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(days[0].date).toBe("2026-12-14");
    expect(days[0].train).toBeUndefined();
    expect(s[1].days[0].train).toEqual({ from: "Munich", minutes: trainMinutes("Munich", "Nuremberg") });
    expect(s[1].days[1].train).toBeUndefined();
  });

  test("suggested picks fill every city and are all used by the simple plan", () => {
    const picked = req.stops.flatMap((s) => suggestPicks(s.city, s.days, NO_PREFS));
    const plan = simplePlan({ ...req, picked });
    for (const c of plan.cities) {
      expect(c.days.every((d) => d.stops.length > 0), `${c.city} has an empty day`).toBe(true);
      expect(c.hotel).toBeDefined();
      for (const d of c.days) {
        const order = d.stops.map((s) => TIME_ORDER.indexOf(s.timeOfDay));
        expect(order).toEqual([...order].sort((a, b) => a - b));
      }
    }
    const planned = plan.cities.flatMap((c) => c.days.flatMap((d) => d.stops.map((s) => s.id)));
    expect(new Set(planned).size).toBe(planned.length); // no duplicates
    const hotels = new Set(CITY_OPTIONS.flatMap((c) => c.hotels.map((h) => h.id)));
    expect(new Set(planned)).toEqual(new Set(picked.filter((id) => !hotels.has(id))));
  });

  test("stops stay in their own city", () => {
    const picked = req.stops.flatMap((s) => suggestPicks(s.city, s.days, NO_PREFS));
    for (const c of simplePlan({ ...req, picked }).cities) {
      const data = CITY_OPTIONS.find((o) => o.city === c.city)!;
      const ids = new Set(CATEGORIES.flatMap(({ key }) => data[key].map((p) => p.id)));
      for (const d of c.days) for (const s of d.stops) expect(ids.has(s.id), `${s.name} in ${c.city}`).toBe(true);
    }
  });

  test("suggestions respect the family-fit filters", () => {
    const prefs = { kid: true, easyWalking: true, rainy: false };
    for (const city of cities) {
      const data = CITY_OPTIONS.find((o) => o.city === city)!;
      const all = CATEGORIES.filter(({ key }) => key !== "hotels").flatMap(({ key }) => data[key]);
      for (const id of suggestPicks(city, 2, prefs)) {
        const pick = all.find((p) => p.id === id);
        if (pick) expect(fitsPrefs(pick, prefs), `${pick.name}`).toBe(true);
      }
    }
  });
});

test.describe("request schemas", () => {
  test("plan requests are size-capped", () => {
    const stop = { city: "Munich", days: 2 };
    expect(PlanRequest.safeParse({ prefs: NO_PREFS, stops: [stop], picked: [] }).success).toBe(true);
    expect(PlanRequest.safeParse({ prefs: NO_PREFS, stops: Array(11).fill(stop), picked: [] }).success).toBe(false);
    expect(PlanRequest.safeParse({ prefs: NO_PREFS, stops: [{ city: "Munich", days: 15 }], picked: [] }).success).toBe(false);
  });
  test("chat requests are size-capped", () => {
    const msg = { id: "1", role: "user", parts: [{ type: "text", text: "Hi" }] };
    const plan = { cities: [] };
    expect(ChatRequest.safeParse({ plan, messages: [msg] }).success).toBe(true);
    expect(ChatRequest.safeParse({ plan, messages: Array(21).fill(msg) }).success).toBe(false);
    expect(ChatRequest.safeParse({ plan, messages: [{ ...msg, role: "system" }] }).success).toBe(false);
  });
});

test("rate limit allows a burst, then asks to slow down, then resets", () => {
  const req = new Request("http://x/api", { headers: { "x-forwarded-for": "203.0.113.9" } });
  const t = 1_000_000;
  expect(rateLimit(req, "unit", 2, t)).toBeNull();
  expect(rateLimit(req, "unit", 2, t + 1)).toBeNull();
  expect(rateLimit(req, "unit", 2, t + 2)?.status).toBe(429);
  expect(rateLimit(req, "unit", 2, t + 61_000)).toBeNull();
});
