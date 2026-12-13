import type { Metadata } from "next";
import Link from "next/link";
import { TripBuilder } from "@/components/trip-builder";
import {
  atAGlance,
  cities,
  concerts,
  travelChannelPicks,
  tripIntro,
} from "@/lib/germany-trip";

export const metadata: Metadata = {
  title: "Germany Travel Builder",
};

const card =
  "rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm";
const h2 = "mt-14 text-2xl font-semibold tracking-tight text-amber-200";
const th = "px-3 py-2 text-left font-medium text-white/60";
const td = "border-t border-white/10 px-3 py-2 align-top";

export default function GermanyTrip() {
  return (
    <main className="bg-palace-night flex-1 px-6 py-16 text-white lg:has-[#trip-chat]:pr-[22rem] xl:has-[#trip-chat]:pr-[26rem]">
      <div className="mx-auto w-full max-w-3xl">
        <Link href="/" className="text-sm text-amber-300 hover:underline">
          ← Home
        </Link>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight">
          Germany Travel Builder
        </h1>
        <p className="mt-2 text-lg text-white/75">
          Pick your cities and favourite places. Gemini plans each day for your family.
        </p>

        <h2 id="step-start" className="mt-10 text-2xl font-semibold tracking-tight text-amber-200">Build your own plan</h2>
        <p className="mt-2 text-sm text-white/70">
          Choose from the top 10 cities in Germany, set your days and
          dates, pick museums, squares, churches, opera, restaurants, bars and
          a 5★ hotel, then let Gemini plan each day. Share the result with a
          link or save it as a PDF.
        </p>
        <TripBuilder />

        <details id="sample-trip" className="group mt-16 rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
          <summary className="cursor-pointer list-none text-xl font-semibold text-amber-200">
            <span className="mr-2 inline-block transition group-open:rotate-90">▸</span>
            See a sample trip
            <span className="mt-1 block text-sm font-normal text-white/70">
              A ready-made Munich · Nuremberg · Düsseldorf plan, if you&apos;d rather not pick.
            </span>
          </summary>
          <div className={`${card} mt-8 space-y-2 text-sm text-white/85`}>
          <p><strong>Who:</strong> {tripIntro.who}</p>
          <p><strong>Hotels:</strong> {tripIntro.hotels}</p>
          <p>{tripIntro.shape}</p>
        </div>

        <h3 className="mt-8 text-lg font-semibold text-amber-200">The mix at a glance</h3>
        <div tabIndex={0} role="region" aria-label="Scrollable table" className={`${card} mt-4 overflow-x-auto p-0`}>
          <table className="w-full text-sm">
            <thead>
              <tr><th className={th}>Day</th><th className={th}>City</th><th className={th}>Focus</th><th className={th}>Highlight</th></tr>
            </thead>
            <tbody>
              {atAGlance.map((row) => (
                <tr key={row.day}>
                  <td className={td}>{row.day}</td>
                  <td className={td}>{row.city}</td>
                  <td className={td}>{row.focus}</td>
                  <td className={td}>{row.highlight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {cities.map((city) => (
          <section key={city.city}>
            <h2 className={h2}>
              {city.city} <span className="text-white/50">({city.days})</span>
            </h2>
            {city.note && <p className="mt-2 text-sm text-white/70">{city.note}</p>}
            <div className="mt-4 space-y-4">
              {city.plan.map((day) => (
                <article key={day.day} className={card}>
                  <h3 className="font-medium">
                    <span className="mr-2 rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                      Day {day.day}
                    </span>
                    {day.title}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-white/85">
                    {day.items.map((item) => (
                      <li key={item.label}>
                        <strong className="text-white">{item.label}:</strong> {item.text}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        ))}

        <h2 className={h2}>Opera and concerts</h2>
        <p className="mt-2 text-sm text-white/70">
          Performances depend on your dates, so check venue calendars once you
          book. Seasons mostly run September to early July. With an
          11-year-old, pick a shorter opera such as The Magic Flute or Hansel
          and Gretel, or a matinee.
        </p>
        <div tabIndex={0} role="region" aria-label="Scrollable table" className={`${card} mt-4 overflow-x-auto p-0`}>
          <table className="w-full text-sm">
            <thead>
              <tr><th className={th}>City</th><th className={th}>Venue</th><th className={th}>What</th><th className={th}>Best fit</th></tr>
            </thead>
            <tbody>
              {concerts.map((c) => (
                <tr key={c.venue}>
                  <td className={td}>{c.city}</td>
                  <td className={td}>{c.venue}</td>
                  <td className={td}>{c.what}</td>
                  <td className={td}>{c.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className={h2}>What the top travel channels rate highest</h2>
        <p className="mt-2 text-sm text-white/70">
          These come up again and again on the most-watched Germany travel
          shows, led by Rick Steves&apos; Europe. All of them are in the plan.
        </p>
        <div tabIndex={0} role="region" aria-label="Scrollable table" className={`${card} mt-4 overflow-x-auto p-0`}>
          <table className="w-full text-sm">
            <thead>
              <tr><th className={th}>Experience</th><th className={th}>City</th><th className={th}>In the plan</th></tr>
            </thead>
            <tbody>
              {travelChannelPicks.map((p) => (
                <tr key={p.experience}>
                  <td className={td}>{p.experience}</td>
                  <td className={td}>{p.city}</td>
                  <td className={td}>{p.day}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className={h2}>Tips</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-white/85">
          <li>Reserve dinner at the brewhouses on Friday and Saturday nights, and on any night in December.</li>
          <li>In late November or December, add the Christmas markets in Munich, Nuremberg and Düsseldorf.</li>
          <li>Book Deutsche Bahn ICE tickets early. A child aged 6 to 14 rides free with a ticketed parent when named on the booking.</li>
        </ul>
        </details>
      </div>
    </main>
  );
}
