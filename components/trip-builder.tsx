"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CATEGORY_LABELS,
  CITY_OPTIONS,
  type Category,
  type CityOptions,
  type Pick,
} from "@/lib/germany-picks";

const STORAGE_KEY = "germany-trip-picks";
const CATEGORIES: Category[] = ["places", "restaurants", "bars"];

type DayPlan = {
  dayNumber: number;
  city: string;
  places: Pick[];
  restaurant?: Pick;
  bar?: Pick;
};

/** Spreads one city's picks across its days: up to 2 places, 1 restaurant, 1 bar each day. */
function planCity(city: CityOptions, picked: Set<string>, firstDay: number): DayPlan[] {
  const places = city.places.filter((p) => picked.has(p.id));
  const restaurants = city.restaurants.filter((p) => picked.has(p.id));
  const bars = city.bars.filter((p) => picked.has(p.id));
  const days: DayPlan[] = Array.from({ length: city.days }, (_, i) => ({
    dayNumber: firstDay + i,
    city: city.city,
    places: [],
  }));
  places.forEach((p, i) => days[i % city.days].places.push(p));
  restaurants.slice(0, city.days).forEach((p, i) => (days[i].restaurant = p));
  bars.slice(0, city.days).forEach((p, i) => (days[i].bar = p));
  return days;
}

export function TripBuilder() {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [cityIndex, setCityIndex] = useState(0);
  const [plan, setPlan] = useState<DayPlan[] | null>(null);

  // Remember picks in this browser between visits.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setPicked(new Set(JSON.parse(saved) as string[]));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      return next;
    });
  }

  function clearAll() {
    setPicked(new Set());
    setPlan(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  function buildPlan() {
    let day = 1;
    const days: DayPlan[] = [];
    for (const city of CITY_OPTIONS) {
      days.push(...planCity(city, picked, day));
      day += city.days;
    }
    setPlan(days);
    requestAnimationFrame(() =>
      document.getElementById("my-plan")?.scrollIntoView({ behavior: "smooth" }),
    );
  }

  const city = CITY_OPTIONS[cityIndex];
  const countFor = useMemo(
    () => (c: CityOptions) =>
      [...c.places, ...c.restaurants, ...c.bars].filter((p) => picked.has(p.id)).length,
    [picked],
  );

  return (
    <div className="mt-8">
      <div role="tablist" className="flex flex-wrap gap-2">
        {CITY_OPTIONS.map((c, i) => (
          <button
            key={c.city}
            role="tab"
            aria-selected={i === cityIndex}
            onClick={() => setCityIndex(i)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              i === cityIndex
                ? "bg-amber-300 text-slate-950"
                : "border border-white/25 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {c.city} · {c.days} days
            {countFor(c) > 0 && (
              <span className="ml-2 rounded-full bg-slate-950/20 px-2 text-xs">
                {countFor(c)} picked
              </span>
            )}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-white/70">
        Pick what you like in {city.city}. Aim for up to {city.days * 2} places,
        and up to {city.days} restaurants and {city.days} bars (one of each a day).
      </p>

      {CATEGORIES.map((cat) => (
        <section key={cat} className="mt-6">
          <h3 className="text-lg font-semibold text-amber-200">{CATEGORY_LABELS[cat]}</h3>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {city[cat].map((p) => {
              const on = picked.has(p.id);
              return (
                <li key={p.id}>
                  <label
                    className={`flex h-full cursor-pointer gap-3 rounded-xl border p-4 backdrop-blur-sm transition ${
                      on
                        ? "border-amber-300 bg-amber-300/10"
                        : "border-white/15 bg-slate-950/40 hover:border-white/30"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => toggle(p.id)}
                      className="mt-1 h-4 w-4 accent-amber-300"
                    />
                    <span>
                      <span className="block font-medium">{p.name}</span>
                      <span className="mt-1 block text-sm text-white/75">{p.blurb}</span>
                      {p.tags && (
                        <span className="mt-2 flex flex-wrap gap-1">
                          {p.tags.map((t) => (
                            <span key={t} className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs text-white/70">
                              {t}
                            </span>
                          ))}
                        </span>
                      )}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="sticky bottom-4 mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-slate-950/80 p-4 backdrop-blur">
        <span className="text-sm text-white/80">{picked.size} picked across all cities</span>
        <button
          type="button"
          onClick={buildPlan}
          disabled={picked.size === 0}
          className="ml-auto rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Build my plan
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="rounded-full border border-white/25 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10"
        >
          Clear
        </button>
      </div>

      {plan && (
        <section id="my-plan" className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-amber-200">My plan</h2>
          <ol className="mt-4 space-y-4">
            {plan.map((d) => {
              const empty = d.places.length === 0 && !d.restaurant && !d.bar;
              return (
                <li key={d.dayNumber} className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
                  <p className="font-medium">
                    <span className="mr-2 rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                      Day {d.dayNumber}
                    </span>
                    {d.city}
                  </p>
                  {empty ? (
                    <p className="mt-2 text-sm text-white/60">Free day: nothing picked yet.</p>
                  ) : (
                    <ul className="mt-3 space-y-1 text-sm text-white/85">
                      {d.places.map((p) => (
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
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-6 rounded-full border border-white/25 px-4 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            Print or save as PDF
          </button>
        </section>
      )}
    </div>
  );
}
