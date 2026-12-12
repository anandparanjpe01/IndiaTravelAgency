"use client";

import { useEffect, useState } from "react";
import {
  CATEGORIES,
  CITY_OPTIONS,
  type CityOptions,
  type Pick,
} from "@/lib/germany-picks";

const STORAGE_KEY = "germany-trip-builder-v2";

type Stop = { city: string; days: number };
type Saved = { stops: Stop[]; picked: string[] };

const DEFAULT_STOPS: Stop[] = [
  { city: "Munich", days: 3 },
  { city: "Nuremberg", days: 3 },
  { city: "Düsseldorf", days: 4 },
];

type DayPlan = {
  dayNumber: number;
  city: string;
  sights: Pick[];
  restaurant?: Pick;
  bar?: Pick;
};
type CityPlan = { city: string; hotel?: Pick; days: DayPlan[] };

const SIGHT_KEYS = ["museums", "squares", "churches"] as const;
const byCity = (name: string) => CITY_OPTIONS.find((c) => c.city === name)!;

/** Spreads one city's picks over its days: 2 sights, 1 restaurant, 1 bar a day. */
function planCity(c: CityOptions, days: number, picked: Set<string>, first: number): CityPlan {
  const chosen = (list: Pick[]) => list.filter((p) => picked.has(p.id));
  // Interleave museums, squares and churches so each day gets a mix.
  const lists = SIGHT_KEYS.map((k) => chosen(c[k]));
  const sights: Pick[] = [];
  for (let i = 0; lists.some((l) => i < l.length); i++)
    for (const l of lists) if (l[i]) sights.push(l[i]);
  const restaurants = chosen(c.restaurants);
  const bars = chosen(c.bars);
  const out: DayPlan[] = Array.from({ length: days }, (_, i) => ({
    dayNumber: first + i,
    city: c.city,
    sights: [],
  }));
  sights.forEach((p, i) => out[i % days].sights.push(p));
  restaurants.slice(0, days).forEach((p, i) => (out[i].restaurant = p));
  bars.slice(0, days).forEach((p, i) => (out[i].bar = p));
  return { city: c.city, hotel: chosen(c.hotels)[0], days: out };
}

export function TripBuilder() {
  const [stops, setStops] = useState<Stop[]>(DEFAULT_STOPS);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [active, setActive] = useState("Munich");
  const [plan, setPlan] = useState<CityPlan[] | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Restore saved choices from this browser.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null;
      if (saved) {
        const valid = saved.stops.filter((s) => CITY_OPTIONS.some((c) => c.city === s.city));
        /* eslint-disable react-hooks/set-state-in-effect */
        setStops(valid);
        setPicked(new Set(saved.picked));
        if (valid[0]) setActive(valid[0].city);
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded)
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ stops, picked: [...picked] }));
  }, [stops, picked, loaded]);

  const stopFor = (name: string) => stops.find((s) => s.city === name);
  const totalDays = stops.reduce((n, s) => n + s.days, 0);

  function toggleCity(name: string) {
    setPlan(null);
    if (stopFor(name)) {
      setStops(stops.filter((s) => s.city !== name));
      if (active === name) setActive(stops.find((s) => s.city !== name)?.city ?? "");
    } else {
      setStops([...stops, { city: name, days: byCity(name).defaultDays }]);
      setActive(name);
    }
  }

  function setDays(name: string, days: number) {
    setPlan(null);
    setStops(stops.map((s) => (s.city === name ? { ...s, days: Math.max(1, Math.min(14, days)) } : s)));
  }

  function togglePick(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function reset() {
    setStops(DEFAULT_STOPS);
    setPicked(new Set());
    setActive("Munich");
    setPlan(null);
  }

  function buildPlan() {
    let day = 1;
    const result = stops.map((s) => {
      const p = planCity(byCity(s.city), s.days, picked, day);
      day += s.days;
      return p;
    });
    setPlan(result);
    requestAnimationFrame(() =>
      document.getElementById("my-plan")?.scrollIntoView({ behavior: "smooth" }),
    );
  }

  const activeCity = stopFor(active) ? byCity(active) : undefined;
  const pickedIn = (c: CityOptions) =>
    CATEGORIES.reduce((n, { key }) => n + c[key].filter((p) => picked.has(p.id)).length, 0);

  return (
    <div className="mt-6">
      {/* Step 1: cities and days */}
      <section className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
        <h3 className="font-semibold">
          1. Pick your cities and days{" "}
          <span className="font-normal text-white/60">({totalDays} days total)</span>
        </h3>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {CITY_OPTIONS.map((c) => {
            const stop = stopFor(c.city);
            return (
              <li
                key={c.city}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${
                  stop ? "border-amber-300 bg-amber-300/10" : "border-white/15"
                }`}
              >
                <label className="flex flex-1 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!stop}
                    onChange={() => toggleCity(c.city)}
                    className="h-4 w-4 accent-amber-300"
                  />
                  <span>{c.city}</span>
                </label>
                {stop && (
                  <span className="flex items-center gap-1 text-sm">
                    <button
                      type="button"
                      aria-label={`Fewer days in ${c.city}`}
                      onClick={() => setDays(c.city, stop.days - 1)}
                      className="h-7 w-7 rounded-full border border-white/25 hover:bg-white/10"
                    >
                      −
                    </button>
                    <span className="w-14 text-center">
                      {stop.days} {stop.days === 1 ? "day" : "days"}
                    </span>
                    <button
                      type="button"
                      aria-label={`More days in ${c.city}`}
                      onClick={() => setDays(c.city, stop.days + 1)}
                      className="h-7 w-7 rounded-full border border-white/25 hover:bg-white/10"
                    >
                      +
                    </button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {stops.length > 1 && (
          <p className="mt-3 text-sm text-white/60">
            Route order: {stops.map((s) => s.city).join(" → ")}
          </p>
        )}
      </section>

      {/* Step 2: picks per city */}
      <section className="mt-6">
        <h3 className="font-semibold">2. Pick what you&apos;d like to do in each city</h3>
        {stops.length === 0 ? (
          <p className="mt-2 text-sm text-white/60">Pick at least one city above.</p>
        ) : (
          <div role="tablist" className="mt-3 flex flex-wrap gap-2">
            {stops.map((s) => {
              const n = pickedIn(byCity(s.city));
              return (
                <button
                  key={s.city}
                  role="tab"
                  aria-selected={s.city === active}
                  onClick={() => setActive(s.city)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    s.city === active
                      ? "bg-amber-300 text-slate-950"
                      : "border border-white/25 bg-white/10 hover:bg-white/20"
                  }`}
                >
                  {s.city}
                  {n > 0 && <span className="ml-2 rounded-full bg-slate-950/20 px-2 text-xs">{n}</span>}
                </button>
              );
            })}
          </div>
        )}

        {activeCity &&
          CATEGORIES.map(({ key, label, icon }) => (
            <div key={key} className="mt-6">
              <h4 className="text-lg font-semibold text-amber-200">
                {icon} {label}
                {key === "hotels" && (
                  <span className="ml-2 text-sm font-normal text-white/60">
                    (the first one you pick is used; check star ratings when booking)
                  </span>
                )}
              </h4>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {activeCity[key].map((p) => {
                  const on = picked.has(p.id);
                  return (
                    <li key={p.id}>
                      <label
                        className={`flex h-full cursor-pointer gap-3 rounded-xl border p-4 backdrop-blur-sm transition ${
                          on ? "border-amber-300 bg-amber-300/10" : "border-white/15 bg-slate-950/40 hover:border-white/30"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => togglePick(p.id)}
                          className="mt-1 h-4 w-4 accent-amber-300"
                        />
                        <span>
                          <span className="block font-medium">{p.name}</span>
                          <span className="mt-1 block text-sm text-white/75">{p.blurb}</span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
      </section>

      {/* Step 3: build */}
      <div className="sticky bottom-4 z-10 mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-slate-950/85 p-4 backdrop-blur">
        <span className="text-sm text-white/80">
          {stops.length} {stops.length === 1 ? "city" : "cities"} · {totalDays} days · {picked.size} picks
        </span>
        <button
          type="button"
          onClick={buildPlan}
          disabled={stops.length === 0}
          className="ml-auto rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          3. Build my plan
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-full border border-white/25 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10"
        >
          Start over
        </button>
      </div>

      {plan && (
        <section id="my-plan" className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-amber-200">My Germany trip plan</h2>
          <p className="mt-1 text-sm text-white/70">
            {plan.length} {plan.length === 1 ? "city" : "cities"} ·{" "}
            {plan.reduce((n, c) => n + c.days.length, 0)} days ·{" "}
            {plan.map((c) => c.city).join(" → ")}
          </p>
          {plan.map((cp) => (
            <div key={cp.city} className="mt-6">
              <h3 className="text-xl font-semibold">{cp.city}</h3>
              <p className="mt-1 text-sm text-white/70">
                🏨 {cp.hotel ? cp.hotel.name : "No hotel picked yet"}
              </p>
              <ol className="mt-3 space-y-3">
                {cp.days.map((d) => {
                  const empty = d.sights.length === 0 && !d.restaurant && !d.bar;
                  return (
                    <li key={d.dayNumber} className="rounded-xl border border-white/15 bg-slate-950/40 p-4 backdrop-blur-sm">
                      <p className="font-medium">
                        <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                          Day {d.dayNumber}
                        </span>
                      </p>
                      {empty ? (
                        <p className="mt-2 text-sm text-white/60">Free day: nothing picked for it yet.</p>
                      ) : (
                        <ul className="mt-2 space-y-1 text-sm text-white/85">
                          {d.sights.map((p) => (
                            <li key={p.id}>📍 {p.name}</li>
                          ))}
                          {d.restaurant && <li>🍽️ {d.restaurant.name}</li>}
                          {d.bar && <li>🍺 {d.bar.name}</li>}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-6 rounded-full print:hidden border border-white/25 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            Print or save my plan as PDF
          </button>
        </section>
      )}
    </div>
  );
}
