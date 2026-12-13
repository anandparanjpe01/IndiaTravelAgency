"use client";

import { useState } from "react";
import { TripChat } from "@/components/trip-chat";
import type { TripPlan } from "@/lib/plan-schema";
import { formatMinutes } from "@/lib/train-times";
import { formatDate } from "@/lib/trip-dates";

const ICONS: Record<string, string> = {
  museums: "🏛️",
  squares: "⛲",
  churches: "⛪",
  music: "🎻",
  restaurants: "🍽️",
  bars: "🍺",
};

const q = (name: string, city: string) => encodeURIComponent(`${name}, ${city}, Germany`);

/** Google Maps embed (no API key) showing the day's walking route. */
function mapEmbed(points: string[]) {
  if (points.length === 1) return `https://maps.google.com/maps?q=${points[0]}&z=15&output=embed`;
  const [first, ...rest] = points;
  return `https://maps.google.com/maps?saddr=${first}&daddr=${rest.join("+to:")}&dirflg=w&output=embed`;
}

const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮";

/** Waits for the printable maps to load (or a few seconds), then opens the print dialog. */
async function printWithMaps() {
  const frames = [...document.querySelectorAll<HTMLIFrameElement>("iframe[data-print-map]")];
  await Promise.race([
    Promise.all(
      frames.map(
        (f) => new Promise<void>((resolve) => (f.dataset.loaded ? resolve() : f.addEventListener("load", () => resolve(), { once: true }))),
      ),
    ),
    new Promise((r) => setTimeout(r, 6000)),
  ]);
  window.print();
}

function mapLink(points: string[]) {
  if (points.length === 1) return `https://www.google.com/maps/search/?api=1&query=${points[0]}`;
  const origin = points[0];
  const destination = points[points.length - 1];
  const waypoints = points.slice(1, -1).join("%7C");
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints ? `&waypoints=${waypoints}` : ""}&travelmode=walking`;
}

export function TripPlanView({
  plan,
  warning,
  onShare,
  shareStatus,
  shareUrl = "",
  chatNotes = [],
  onChatNotes,
}: {
  plan: TripPlan;
  warning?: string;
  onShare: () => void;
  shareStatus: string;
  shareUrl?: string;
  chatNotes?: string[];
  onChatNotes?: (notes: string[]) => void;
}) {
  const [nearHotelOnly, setNearHotelOnly] = useState(false);
  const [openMaps, setOpenMaps] = useState<Set<number>>(new Set());
  // Printable maps load only once someone asks to print, so the page stays fast.
  const [printMaps, setPrintMaps] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const totalDays = plan.cities.reduce((n, c) => n + c.days.length, 0);
  const first = plan.cities[0]?.days[0]?.date;
  const last = plan.cities.at(-1)?.days.at(-1)?.date;

  async function print() {
    setPrintMaps(true);
    setPreparing(true);
    // Let React render the map frames before waiting on them.
    await new Promise((r) => setTimeout(r, 50));
    await printWithMaps();
    setPreparing(false);
  }

  function toggleMap(day: number) {
    setOpenMaps((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }

  return (
    <section id="my-plan" className="mt-12">
      <h2 className="text-2xl font-semibold tracking-tight text-amber-200">My Germany trip plan</h2>
      <p className="mt-1 text-sm text-white/70">
        {plan.cities.length} {plan.cities.length === 1 ? "city" : "cities"} · {totalDays} days
        {first && last && ` · ${formatDate(first)} – ${formatDate(last)}`} ·{" "}
        {plan.cities.map((c) => c.city).join(" → ")}
      </p>
      <p className="mt-1 text-xs text-white/50">
        {plan.generatedBy === "gemini"
          ? "Planned by Gemini. Addresses, hours and walking times are estimates: check before you go."
          : "Simple plan (Gemini wasn't used)."}
      </p>

      {/* Cover card: only in the PDF */}
      <div className="print-card mt-4 hidden rounded-xl p-4 print:block">
        <p className="print-card-head -mx-4 -mt-4 rounded-t-xl px-4 py-2 text-base font-semibold">🇩🇪 Our Germany trip</p>
        <p className="mt-3 text-sm"><strong>Travellers:</strong> 2 adults and an 11-year-old</p>
        {first && last && (
          <p className="text-sm"><strong>Dates:</strong> {formatDate(first)} – {formatDate(last)} ({totalDays} days)</p>
        )}
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="text-left"><th className="py-1 pr-3">City</th><th className="py-1 pr-3">Nights</th><th className="py-1 pr-3">Hotel</th><th className="py-1">Getting there</th></tr>
          </thead>
          <tbody>
            {plan.cities.map((c) => {
              const train = c.days[0]?.train;
              return (
                <tr key={c.city} className="border-t align-top">
                  <td className="py-1 pr-3 font-medium">{c.city}</td>
                  <td className="py-1 pr-3">{c.days.length}</td>
                  <td className="py-1 pr-3">{c.hotel?.name ?? "Not picked yet"}</td>
                  <td className="py-1">{train ? `Train from ${train.from}${train.minutes ? `, ~${formatMinutes(train.minutes)}` : ""}` : "Start here"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 print:hidden">
        <button
          type="button"
          onClick={onShare}
          className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200"
        >
          🔗 Copy share link
        </button>
        <button
          type="button"
          onClick={print}
          disabled={preparing}
          className="rounded-full border border-white/25 px-4 py-2 text-sm hover:bg-white/10 disabled:cursor-wait disabled:opacity-60"
        >
          {preparing ? "Loading maps for the PDF…" : "🖨️ Print or save as PDF"}
        </button>
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-sm">
          <input
            type="checkbox"
            checked={nearHotelOnly}
            onChange={(e) => setNearHotelOnly(e.target.checked)}
            className="accent-amber-300"
          />
          Near my hotel only
        </label>
        <span role="status" aria-live="polite" className="self-center text-sm text-emerald-300">
          {shareStatus}
        </span>
      </div>
      {shareUrl && (
        <label className="mt-3 block text-sm print:hidden">
          <span className="sr-only">Share link</span>
          <input
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-lg border border-white/25 bg-slate-950/60 px-3 py-2 text-white/90"
          />
        </label>
      )}

      {warning && (
        <p className="mt-4 rounded-xl border border-amber-300/30 bg-amber-950/40 p-3 text-sm text-amber-100 print:hidden">
          {warning} Showing a simple plan instead.
        </p>
      )}
      {plan.balanceWarnings.map((w) => (
        <p key={w} className="mt-3 rounded-xl border border-amber-300/30 bg-amber-950/40 p-3 text-sm text-amber-100 print:hidden">
          ⚖️ {w}
        </p>
      ))}

      {plan.cities.map((c) => (
        <div key={c.city} className="mt-8">
          <h3 className="text-xl font-semibold print:hidden">{c.city}</h3>
          <p className="mt-1 text-sm text-white/70 print:hidden">🏨 {c.hotel ? c.hotel.name : "No hotel picked yet"}</p>
          <ol className="mt-3 space-y-4">
            {c.days.map((d) => {
              const stops = nearHotelOnly ? d.stops.filter((s) => s.nearHotel) : d.stops;
              const points = [
                ...(c.hotel ? [q(c.hotel.name, c.city)] : []),
                ...d.stops.map((s) => q(s.name, c.city)),
              ];
              return (
                <li key={d.dayNumber} className="print-card rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm print:p-4">
                  <p className="print-card-head flex flex-wrap items-baseline gap-2 print:-mx-4 print:-mt-4 print:rounded-t-xl print:px-4 print:py-2">
                    <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                      Day {d.dayNumber}
                    </span>
                    {d.date && <span className="text-sm text-white/70">{formatDate(d.date)}</span>}
                    <span className="hidden font-semibold print:inline">{c.city}</span>
                    {d.title && d.title !== c.city && <span className="font-medium">{d.title}</span>}
                  </p>
                  <p className="mt-2 hidden text-sm print:block">🏨 {c.hotel ? c.hotel.name : "Hotel not picked yet"}</p>
                  {d.train && (
                    <p className="mt-2 text-sm text-sky-200">
                      🚆 Train from {d.train.from}
                      {d.train.minutes ? `, about ${formatMinutes(d.train.minutes)}` : ""}. A lighter day.
                    </p>
                  )}
                  {d.notes.map((n) => (
                    <p key={n} className="mt-1 text-xs text-white/60">📅 {n}</p>
                  ))}
                  {stops.length === 0 ? (
                    <p className="mt-3 text-sm text-white/60">
                      {nearHotelOnly && d.stops.length ? "Nothing near the hotel this day." : "Free day: nothing planned yet."}
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-3 print:mt-2 print:space-y-1.5">
                      {stops.map((s) => (
                        <li key={s.id} className="text-sm">
                          <p className="font-medium text-white">
                            <span className="mr-2 text-xs uppercase tracking-wide text-amber-200/80">{s.timeOfDay}</span>
                            {ICONS[s.category] ?? "📍"} {s.name}
                            {s.nearHotel && <span className="ml-2 rounded bg-emerald-400/15 px-1.5 text-xs text-emerald-200">near hotel</span>}
                          </p>
                          <p className="mt-0.5 text-white/75 print:hidden">{s.why}</p>
                          <p className="mt-0.5 text-xs text-white/55">
                            {[
                              s.neighborhood,
                              s.walkMinutesFromPrevious != null && `${s.walkMinutesFromPrevious} min walk from previous stop`,
                              s.address,
                              s.typicalHours && `Hours: ${s.typicalHours}`,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          {s.url && (
                            <a
                              href={s.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-0.5 inline-block text-xs text-amber-300 hover:underline"
                            >
                              See the calendar{d.date ? ` for ${formatDate(d.date)}` : ""} →
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {d.stops.length > 0 && (
                    <div className="mt-3 hidden print:block">
                      <p className="text-xs">
                        <strong>Route: </strong>
                        {c.hotel && <span>🏨 Hotel → </span>}
                        {d.stops.map((s, i) => (
                          <span key={s.id}>
                            {i > 0 && <span> → {s.walkMinutesFromPrevious != null ? `${s.walkMinutesFromPrevious} min → ` : ""}</span>}
                            {CIRCLED[i] ?? `${i + 1}.`} {s.name}
                          </span>
                        ))}
                        {" · "}
                        <a href={mapLink(points)}>Open in Google Maps</a>
                      </p>
                      {printMaps && (
                        <iframe
                          data-print-map
                          onLoad={(e) => (e.currentTarget.dataset.loaded = "1")}
                          title={`Printable map for day ${d.dayNumber}`}
                          src={mapEmbed(points)}
                          className="mt-2 h-[4.8cm] w-full rounded-lg border"
                        />
                      )}
                    </div>
                  )}
                  {points.length > 0 && (
                    <div className="mt-4 print:hidden">
                      <div className="flex flex-wrap gap-3 text-sm">
                        <button type="button" onClick={() => toggleMap(d.dayNumber)} className="text-amber-300 hover:underline">
                          {openMaps.has(d.dayNumber) ? "Hide map" : "🗺️ Show map"}
                        </button>
                        <a href={mapLink(points)} target="_blank" rel="noreferrer" className="text-amber-300 hover:underline">
                          Open walking route in Google Maps →
                        </a>
                      </div>
                      {openMaps.has(d.dayNumber) && (
                        <iframe
                          title={`Map for day ${d.dayNumber}`}
                          src={mapEmbed(points)}
                          loading="lazy"
                          className="mt-3 h-72 w-full rounded-lg border border-white/15"
                        />
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ))}

      {chatNotes.length > 0 && (
        <div className="print-card mt-8 rounded-xl border border-amber-300/30 bg-amber-300/5 p-5 print:p-4">
          <h3 className="print-card-head text-lg font-semibold text-amber-200 print:-mx-4 print:-mt-4 print:rounded-t-xl print:px-4 print:py-2 print:text-base">
            📝 Notes from our chat
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-white/85">
            {chatNotes.map((n, i) => (
              <li key={`${i}-${n}`} className="flex items-start gap-2">
                <span aria-hidden="true">•</span>
                <span className="flex-1">{n}</span>
                <button
                  type="button"
                  onClick={() => onChatNotes?.(chatNotes.filter((_, j) => j !== i))}
                  aria-label={`Remove note: ${n}`}
                  className="rounded-full px-2 text-white/50 hover:bg-white/10 hover:text-white print:hidden"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {plan.tips.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-amber-200">Tips</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-white/85">
            {plan.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}

      <TripChat key={JSON.stringify(plan).length} plan={plan} onNotes={onChatNotes} />
    </section>
  );
}
