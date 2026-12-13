"use client";

import { useEffect, useState } from "react";
import { PlanSkeleton } from "@/components/plan-skeleton";
import { StepNav } from "@/components/step-nav";
import { TripPlanView } from "@/components/trip-plan-view";
import { CATEGORIES, CITY_OPTIONS, type Category, type CityOptions, type Pick } from "@/lib/germany-picks";
import { fitsPrefs, suggestPicks } from "@/lib/plan-builder";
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
  chatNotes?: string[];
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
  const [shareUrl, setShareUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [chatNotes, setChatNotes] = useState<string[]>([]);
  const [openCats, setOpenCats] = useState<Set<Category>>(new Set(["museums"]));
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
      if (Array.isArray(saved.chatNotes)) setChatNotes(saved.chatNotes.filter((n) => typeof n === "string").slice(0, 8));
      /* eslint-enable react-hooks/set-state-in-effect */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const data: Saved = { stops, picked: [...picked], startDate: startDate || undefined, prefs, plan: plan ?? undefined, chatNotes };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [stops, picked, startDate, prefs, plan, chatNotes, loaded]);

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

  /** Activity picks (not hotels) already chosen in a city. */
  function activityPicks(name: string, set: Set<string>) {
    const c = byCity(name);
    return CATEGORIES.filter(({ key }) => key !== "hotels").reduce(
      (n, { key }) => n + c[key].filter((p) => set.has(p.id)).length,
      0,
    );
  }
  const emptyCities = stops.filter((s) => activityPicks(s.city, picked) === 0).map((s) => s.city);

  /** Fills every city that has no picks yet with family-fit favourites. */
  function pickForMe(): Set<string> {
    const next = new Set(picked);
    for (const s of stops) {
      if (activityPicks(s.city, picked) === 0) suggestPicks(s.city, s.days, prefs).forEach((id) => next.add(id));
    }
    setPicked(next);
    if (emptyCities.length) {
      setNotice(`We picked favourites for ${emptyCities.join(", ")}. Change them anytime in step 2.`);
    }
    return next;
  }

  function reset() {
    setStops(DEFAULT_STOPS);
    setPicked(new Set());
    setStartDate("");
    setPrefs(DEFAULT_PREFS);
    setActive("Munich");
    setPlan(null);
    setWarning(undefined);
    setNotice("");
    setShareUrl("");
    setChatNotes([]);
    history.replaceState(null, "", window.location.pathname);
  }

  async function buildPlan() {
    // Never build a plan of empty days: fill cities that have no picks first.
    const chosen = emptyCities.length ? pickForMe() : picked;
    setLoading(true);
    setWarning(undefined);
    requestAnimationFrame(() => document.getElementById("plan-area")?.scrollIntoView({ behavior: "smooth" }));
    try {
      const body: PlanRequest = { stops, picked: [...chosen], prefs, startDate: startDate || undefined };
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.plan) throw new Error(data.error ?? "Something went wrong.");
      setPlan(data.plan);
      setWarning(data.warning);
      setChatNotes([]); // a new plan starts a new chat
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
      setShareUrl("");
      setShareStatus("Link copied. Send it to your family.");
    } catch {
      // No clipboard access: show the link in a box to copy by hand.
      setShareUrl(url);
      setShareStatus("Copy the link below and send it to your family.");
    }
    setTimeout(() => setShareStatus(""), 4000);
  }

  const activeCity = stopFor(active) ? byCity(active) : undefined;
  const pickedIn = (c: CityOptions) =>
    CATEGORIES.reduce((n, { key }) => n + c[key].filter((p) => picked.has(p.id)).length, 0);
  const visible = (p: Pick) => fitsPrefs(p, prefs);

  return (
    <div className="mt-6">
      <StepNav
        steps={[
          { href: "#step-cities", label: "1 Cities", done: stops.length > 0 },
          { href: "#step-picks", label: "2 Picks", done: picked.size > 0 },
          { href: "#plan-area", label: "3 Plan", done: !!plan },
        ]}
      />
      {/* Step 1: cities, days and dates */}
      <section id="step-cities" className="scroll-mt-20 rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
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
      <section id="step-picks" className="mt-6 scroll-mt-20">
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
              <details
                key={key}
                open={openCats.has(key)}
                onToggle={(e) => {
                  const isOpen = e.currentTarget.open;
                  setOpenCats((prev) => {
                    if (prev.has(key) === isOpen) return prev;
                    const next = new Set(prev);
                    if (isOpen) next.add(key);
                    else next.delete(key);
                    return next;
                  });
                }}
                className="group mt-4 rounded-xl border border-white/10 bg-slate-950/20 px-4 py-3"
              >
                <summary className="flex cursor-pointer list-none items-center gap-2 text-lg font-semibold text-amber-200">
                  <span aria-hidden="true" className="inline-block text-sm transition group-open:rotate-90">▸</span>
                  <span>{icon} {label}</span>
                  <span className="ml-auto text-sm font-normal text-white/60">
                    {activeCity[key].filter((p) => picked.has(p.id)).length > 0
                      ? `${activeCity[key].filter((p) => picked.has(p.id)).length} picked · `
                      : ""}
                    {activeCity[key].length} options
                  </span>
                </summary>
                {key === "hotels" && <p className="mt-2 text-sm text-white/60">The first one you pick is used. Check star ratings when booking.</p>}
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
              </details>
            );
          })}
      </section>

      {/* Step 3: build */}
      <div className="sticky bottom-4 z-10 mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-slate-950/85 p-4 backdrop-blur print:hidden">
        <span className="mr-auto text-sm text-white/80">
          {stops.length} {stops.length === 1 ? "city" : "cities"} · {totalDays} days · {picked.size} picks
        </span>
        {emptyCities.length > 0 && stops.length > 0 && (
          <button
            type="button"
            onClick={pickForMe}
            className="rounded-full border border-amber-300/60 px-4 py-2.5 text-sm text-amber-200 hover:bg-amber-300/10"
          >
            ✨ Pick for me
          </button>
        )}
        <button
          type="button"
          onClick={buildPlan}
          disabled={stops.length === 0 || loading}
          className="rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Gemini is planning your days…" : "3. Build my plan ✨"}
        </button>
        <button type="button" onClick={reset} className="rounded-full border border-white/25 px-4 py-2.5 text-sm text-white/80 hover:bg-white/10">
          Start over
        </button>
      </div>

      <p role="status" aria-live="polite" className={notice ? "mt-4 rounded-xl border border-amber-300/30 bg-amber-300/10 p-3 text-sm text-amber-100" : "sr-only"}>
        {notice}
      </p>
      <div id="plan-area" className="scroll-mt-20">
        {!plan && !loading && warning && (
          <p role="alert" className="mt-4 rounded-xl border border-rose-300/30 bg-rose-950/50 p-3 text-sm text-rose-100">{warning}</p>
        )}
        {loading ? (
          <PlanSkeleton cities={stops.length} days={totalDays} />
        ) : (
          plan && <TripPlanView plan={plan} warning={warning} onShare={share} shareStatus={shareStatus} shareUrl={shareUrl} chatNotes={chatNotes} onChatNotes={setChatNotes} />
        )}
      </div>
    </div>
  );
}
