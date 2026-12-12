"use client";

import { useEffect, useState } from "react";
import { TripPlanView } from "@/components/trip-plan-view";
import { CATEGORIES, CITY_OPTIONS, type CityOptions, type Pick } from "@/lib/germany-picks";
import type { PlanRequest, TripPlan } from "@/lib/plan-schema";
import { formatMinutes, trainMinutes } from "@/lib/train-times";

const STORAGE_KEY = "germany-trip-builder-v3";

type Stop = { city: string; days: number };
type Prefs = PlanRequest["prefs"];
type Saved = {
  stops: Stop[];
  picked: string[];
  startDate?: string;
  prefs: Prefs;
  plan?: TripPlan;
};

const DEFAULT_STOPS: Stop[] = [
  { city: "Munich", days: 3 },
  { city: "Nuremberg", days: 3 },
  { city: "Düsseldorf", days: 4 },
];
const DEFAULT_PREFS: Prefs = { kid: false, easyWalking: false, rainy: false };

const byCity = (name: string) => CITY_OPTIONS.find((c) => c.city === name)!;

// Share links carry the whole trip in the URL hash, base64url-encoded JSON.
function encodeShare(data: Saved) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeShare(s: string): Saved {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
}

function Badges({ p }: { p: Pick }) {
  return (
    <span className="mt-2 flex flex-wrap gap-1 text-xs">
      {p.kid && <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-emerald-200">👧 Kid-friendly</span>}
      {p.indoor && <span className="rounded bg-sky-400/15 px-1.5 py-0.5 text-sky-200">☔ Indoors</span>}
      {p.climb && <span className="rounded bg-rose-400/15 px-1.5 py-0.5 text-rose-200">🪜 Stairs</span>}
    </span>
  );
}

export function TripBuilder() {
  const [stops, setStops] = useState<Stop[]>(DEFAULT_STOPS);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [startDate, setStartDate] = useState("");
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [active, setActive] = useState("Munich");
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [warning, setWarning] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Restore from a share link first, else from this browser.
  useEffect(() => {
    let saved: Saved | null = null;
    try {
      const hash = new URLSearchParams(window.location.hash.slice(1)).get("trip");
      saved = hash ? decodeShare(hash) : JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    if (saved) {
      const valid = saved.stops.filter((s) => CITY_OPTIONS.some((c) => c.city === s.city));
      /* eslint-disable react-hooks/set-state-in-effect */
      setStops(valid);
      setPicked(new Set(saved.picked));
      setStartDate(saved.startDate ?? "");
      setPrefs({ ...DEFAULT_PREFS, ...saved.prefs });
      if (valid[0]) setActive(valid[0].city);
      if (saved.plan) setPlan(saved.plan);
      /* eslint-enable react-hooks/set-state-in-effect */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const data: Saved = { stops, picked: [...picked], startDate: startDate || undefined, prefs, plan: plan ?? undefined };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [stops, picked, startDate, prefs, plan, loaded]);

  const stopFor = (name: string) => stops.find((s) => s.city === name);
  const totalDays = stops.reduce((n, s) => n + s.days, 0);

  function toggleCity(name: string) {
    if (stopFor(name)) {
      setStops(stops.filter((s) => s.city !== name));
      if (active === name) setActive(stops.find((s) => s.city !== name)?.city ?? "");
    } else {
      setStops([...stops, { city: name, days: byCity(name).defaultDays }]);
      setActive(name);
    }
  }

  function setDays(name: string, days: number) {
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
    setStartDate("");
    setPrefs(DEFAULT_PREFS);
    setActive("Munich");
    setPlan(null);
    setWarning(undefined);
    history.replaceState(null, "", window.location.pathname);
  }

  async function buildPlan() {
    setLoading(true);
    setWarning(undefined);
    try {
      const body: PlanRequest = { stops, picked: [...picked], prefs, startDate: startDate || undefined };
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.plan) throw new Error(data.error ?? "Something went wrong.");
      setPlan(data.plan);
      setWarning(data.warning);
      requestAnimationFrame(() => document.getElementById("my-plan")?.scrollIntoView({ behavior: "smooth" }));
    } catch (e) {
      setWarning(e instanceof Error ? e.message : "Couldn't reach the server.");
    } finally {
      setLoading(false);
    }
  }

  async function share() {
    const data: Saved = { stops, picked: [...picked], startDate: startDate || undefined, prefs, plan: plan ?? undefined };
    const url = `${window.location.origin}${window.location.pathname}#trip=${encodeShare(data)}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Link copied. Send it to your family.");
    } catch {
      window.prompt("Copy this link:", url);
    }
    setTimeout(() => setShareStatus(""), 4000);
  }

  const activeCity = stopFor(active) ? byCity(active) : undefined;
  const pickedIn = (c: CityOptions) =>
    CATEGORIES.reduce((n, { key }) => n + c[key].filter((p) => picked.has(p.id)).length, 0);
  const visible = (p: Pick) =>
    (!prefs.kid || p.kid) && (!prefs.easyWalking || !p.climb) && (!prefs.rainy || p.indoor);

  return (
    <div className="mt-6">
      {/* Step 1: cities, days and dates */}
      <section className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
        <h3 className="font-semibold">
          1. Pick your cities, days and dates{" "}
          <span className="font-normal text-white/60">({totalDays} days total)</span>
        </h3>
        <label className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span>First day of the trip</span>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-white/25 bg-slate-950/60 px-3 py-1.5 text-white [color-scheme:dark]"
          />
          <span className="text-white/50">Optional: adds closures, markets and seasons to the plan.</span>
        </label>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {CITY_OPTIONS.map((c) => {
            const stop = stopFor(c.city);
            return (
              <li
                key={c.city}
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${stop ? "border-amber-300 bg-amber-300/10" : "border-white/15"}`}
              >
                <label className="flex flex-1 cursor-pointer items-center gap-2">
                  <input type="checkbox" checked={!!stop} onChange={() => toggleCity(c.city)} className="h-4 w-4 accent-amber-300" />
                  <span>{c.city}</span>
                </label>
                {stop && (
                  <span className="flex items-center gap-1 text-sm">
                    <button type="button" aria-label={`Fewer days in ${c.city}`} onClick={() => setDays(c.city, stop.days - 1)} className="h-7 w-7 rounded-full border border-white/25 hover:bg-white/10">−</button>
                    <span className="w-14 text-center">{stop.days} {stop.days === 1 ? "day" : "days"}</span>
                    <button type="button" aria-label={`More days in ${c.city}`} onClick={() => setDays(c.city, stop.days + 1)} className="h-7 w-7 rounded-full border border-white/25 hover:bg-white/10">+</button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        {stops.length > 1 && (
          <p className="mt-3 text-sm text-white/70">
            🚆 Route:{" "}
            {stops.map((s, i) => {
              const m = i > 0 ? trainMinutes(stops[i - 1].city, s.city) : undefined;
              return (
                <span key={s.city}>
                  {i > 0 && <span className="text-white/50"> → {m ? `(${formatMinutes(m)}) ` : ""}</span>}
                  {s.city}
                </span>
              );
            })}
          </p>
        )}
      </section>

      {/* Family fit */}
      <section className="mt-4 rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
        <h3 className="font-semibold">Family fit</h3>
        <p className="mt-1 text-sm text-white/60">Filters the lists below and tells the planner what matters.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {([
            ["kid", "👧 Kid-friendly only"],
            ["easyWalking", "🚶 Easy walking (no stair climbs)"],
            ["rainy", "☔ Rainy-day (indoors only)"],
          ] as const).map(([key, label]) => (
            <label key={key} className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 ${prefs[key] ? "border-amber-300 bg-amber-300/10" : "border-white/25"}`}>
              <input type="checkbox" checked={prefs[key]} onChange={(e) => setPrefs({ ...prefs, [key]: e.target.checked })} className="accent-amber-300" />
              {label}
            </label>
          ))}
        </div>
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
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${s.city === active ? "bg-amber-300 text-slate-950" : "border border-white/25 bg-white/10 hover:bg-white/20"}`}
                >
                  {s.city}
                  {n > 0 && <span className="ml-2 rounded-full bg-slate-950/20 px-2 text-xs">{n}</span>}
                </button>
              );
            })}
          </div>
        )}

        {activeCity &&
          CATEGORIES.map(({ key, label, icon }) => {
            const items = activeCity[key].filter((p) => key === "hotels" || visible(p) || picked.has(p.id));
            const hidden = activeCity[key].length - items.length;
            return (
              <div key={key} className="mt-6">
                <h4 className="text-lg font-semibold text-amber-200">
                  {icon} {label}
                  {key === "hotels" && <span className="ml-2 text-sm font-normal text-white/60">(the first one you pick is used; check star ratings when booking)</span>}
                </h4>
                {items.length === 0 ? (
                  <p className="mt-2 text-sm text-white/50">Nothing here matches your family-fit filters.</p>
                ) : (
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {items.map((p) => {
                      const on = picked.has(p.id);
                      return (
                        <li key={p.id}>
                          <label className={`flex h-full cursor-pointer gap-3 rounded-xl border p-4 backdrop-blur-sm transition ${on ? "border-amber-300 bg-amber-300/10" : "border-white/15 bg-slate-950/40 hover:border-white/30"}`}>
                            <input type="checkbox" checked={on} onChange={() => togglePick(p.id)} className="mt-1 h-4 w-4 accent-amber-300" />
                            <span>
                              <span className="block font-medium">{p.name}</span>
                              <span className="mt-1 block text-sm text-white/75">{p.blurb}</span>
                              {key !== "hotels" && <Badges p={p} />}
                              {p.url && (
                                <a href={p.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="mt-2 inline-block text-xs text-amber-300 hover:underline">
                                  Venue calendar →
                                </a>
                              )}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {hidden > 0 && <p className="mt-2 text-xs text-white/50">{hidden} more hidden by your filters.</p>}
              </div>
            );
          })}
      </section>

      {/* Step 3: build */}
      <div className="sticky bottom-4 z-10 mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-slate-950/85 p-4 backdrop-blur print:hidden">
        <span className="text-sm text-white/80">
          {stops.length} {stops.length === 1 ? "city" : "cities"} · {totalDays} days · {picked.size} picks
        </span>
        <button
          type="button"
          onClick={buildPlan}
          disabled={stops.length === 0 || loading}
          className="ml-auto rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Gemini is planning your days…" : "3. Build my plan ✨"}
        </button>
        <button type="button" onClick={reset} className="rounded-full border border-white/25 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10">
          Start over
        </button>
      </div>

      {!plan && warning && (
        <p className="mt-4 rounded-xl border border-rose-300/30 bg-rose-950/50 p-3 text-sm text-rose-100">{warning}</p>
      )}
      {plan && <TripPlanView plan={plan} warning={warning} onShare={share} shareStatus={shareStatus} />}
    </div>
  );
}
