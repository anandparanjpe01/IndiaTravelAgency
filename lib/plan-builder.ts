/**
 * Builds the day skeleton for a trip (cities, dates, train legs, notes) and a
 * simple fallback plan. Shared by the API route and the browser.
 */
import { CATEGORIES, CITY_OPTIONS, type Category, type Pick } from "@/lib/germany-picks";
import type { PlannedStop, PlanRequest, TripPlan } from "@/lib/plan-schema";
import { addDays, dateNotes } from "@/lib/trip-dates";
import { trainMinutes } from "@/lib/train-times";

export const SIGHTS: Category[] = ["museums", "squares", "churches"];
export const TIME_ORDER = ["Morning", "Lunch", "Afternoon", "Evening"];

export function cityData(name: string) {
  return CITY_OPTIONS.find((c) => c.city === name);
}

/** Every picked item for a city, with its category, honoring the family filters. */
export function picksFor(city: string, picked: Set<string>) {
  const c = cityData(city);
  if (!c) return [];
  return CATEGORIES.filter(({ key }) => key !== "hotels").flatMap(({ key }) =>
    c[key].filter((p) => picked.has(p.id)).map((p) => ({ ...p, category: key })),
  );
}

export function hotelFor(city: string, picked: Set<string>) {
  return cityData(city)?.hotels.find((h) => picked.has(h.id));
}

/** Cities, day numbers, dates, train legs and date notes, without stops. */
export function skeleton(req: PlanRequest): TripPlan["cities"] {
  let n = 0;
  return req.stops.map((s, i) => ({
    city: s.city,
    days: Array.from({ length: s.days }, (_, d) => {
      const dayNumber = ++n;
      const date = req.startDate ? addDays(req.startDate, dayNumber - 1) : undefined;
      const prev = req.stops[i - 1]?.city;
      return {
        dayNumber,
        date,
        title: "",
        train: d === 0 && prev ? { from: prev, minutes: trainMinutes(prev, s.city) } : undefined,
        notes: date ? dateNotes(date) : [],
        stops: [] as PlannedStop[],
      };
    }),
  }));
}

export function toStop(p: Pick & { category: Category }, timeOfDay: PlannedStop["timeOfDay"]): PlannedStop {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    url: p.url,
    timeOfDay,
    neighborhood: "",
    why: p.blurb,
    walkMinutesFromPrevious: null,
    nearHotel: false,
    address: "",
    typicalHours: "",
  };
}

/** Default time slot for a pick that the planner didn't place. */
export function defaultTime(category: Category): PlannedStop["timeOfDay"] {
  if (category === "restaurants") return "Lunch";
  if (category === "bars" || category === "music") return "Evening";
  return "Afternoon";
}

/** Days in a row where both days have 2+ museums. */
export function balanceWarnings(plan: TripPlan["cities"]): string[] {
  const days = plan.flatMap((c) => c.days);
  const heavy = (d: (typeof days)[number]) =>
    d.stops.filter((s) => s.category === "museums").length >= 2;
  const out: string[] = [];
  for (let i = 1; i < days.length; i++)
    if (heavy(days[i - 1]) && heavy(days[i]))
      out.push(
        `Days ${days[i - 1].dayNumber} and ${days[i].dayNumber} are both museum-heavy. Consider swapping one museum for a square, park or church.`,
      );
  return out;
}

/** A plan without Gemini: spreads picks evenly, lighter on train days. */
export function simplePlan(req: PlanRequest): TripPlan {
  const picked = new Set(req.picked);
  const cities = skeleton(req).map((c) => {
    const all = picksFor(c.city, picked);
    const sights = all.filter((p) => SIGHTS.includes(p.category));
    const music = all.filter((p) => p.category === "music");
    const food = all.filter((p) => p.category === "restaurants");
    const bars = all.filter((p) => p.category === "bars");
    const days = c.days;
    // Train days take one sight, other days two.
    let di = 0;
    for (const s of sights) {
      let placed = false;
      for (let tries = 0; tries < days.length && !placed; tries++) {
        const d = days[(di + tries) % days.length];
        const cap = d.train ? 1 : 2;
        if (d.stops.length < cap) {
          d.stops.push(toStop(s, d.stops.length === 0 ? "Morning" : "Afternoon"));
          placed = true;
        }
      }
      // Every day is full: never drop a pick, add it to the lightest day.
      if (!placed) {
        const lightest = days.reduce((a, d) => (d.stops.length < a.stops.length ? d : a));
        lightest.stops.push(toStop(s, "Afternoon"));
      }
      di = (di + 1) % days.length;
    }
    food.slice(0, days.length).forEach((p, i) => days[i].stops.splice(1, 0, toStop(p, "Lunch")));
    bars.slice(0, days.length).forEach((p, i) => days[days.length - 1 - i].stops.push(toStop(p, "Evening")));
    music.slice(0, days.length).forEach((p, i) => days[i % days.length].stops.push(toStop(p, "Evening")));
    days.forEach((d) => {
      d.title = d.train ? `Travel day from ${d.train.from}` : c.city;
      d.stops.sort((a, b) => TIME_ORDER.indexOf(a.timeOfDay) - TIME_ORDER.indexOf(b.timeOfDay));
    });
    return { ...c, hotel: hotelFor(c.city, picked), days };
  });
  return {
    generatedBy: "simple",
    startDate: req.startDate,
    cities,
    balanceWarnings: balanceWarnings(cities),
    tips: [],
  };
}

/** True when a pick suits the family-fit filters. */
export function fitsPrefs(p: Pick, prefs: PlanRequest["prefs"]) {
  return (!prefs.kid || p.kid) && (!prefs.easyWalking || !p.climb) && (!prefs.rainy || p.indoor);
}

/**
 * Suggested picks for a city, from our own data: about two sights a day
 * (taking turns between museums, squares and churches), one restaurant a day,
 * a bar every other day, one concert venue and the first hotel. Honors the
 * family-fit filters. No model call.
 */
export function suggestPicks(city: string, days: number, prefs: PlanRequest["prefs"]): string[] {
  const c = cityData(city);
  if (!c) return [];
  const ok = (list: Pick[]) => list.filter((p) => fitsPrefs(p, prefs));
  const sights: Pick[] = [];
  const pools = SIGHTS.map((k) => ok(c[k]));
  for (let i = 0; sights.length < days * 2 && pools.some((pool) => i < pool.length); i++) {
    for (const pool of pools) if (pool[i] && sights.length < days * 2) sights.push(pool[i]);
  }
  return [
    ...sights,
    ...ok(c.restaurants).slice(0, days),
    ...ok(c.bars).slice(0, Math.ceil(days / 2)),
    ...ok(c.music).slice(0, 1),
    ...c.hotels.slice(0, 1),
  ].map((p) => p.id);
}
