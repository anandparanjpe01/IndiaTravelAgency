import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";
import { rateLimit } from "@/lib/rate-limit";
import {
  TIME_ORDER,
  balanceWarnings,
  cityData,
  defaultTime,
  hotelFor,
  picksFor,
  simplePlan,
  skeleton,
  toStop,
} from "@/lib/plan-builder";
import { ModelPlan, PlanRequest, type TripPlan } from "@/lib/plan-schema";
import { formatMinutes } from "@/lib/train-times";
import { weekday } from "@/lib/trip-dates";

export const maxDuration = 60;

/**
 * POST /api/plan
 *
 * Turns the family's picks into a day-by-day plan with Gemini: groups stops by
 * neighborhood, orders each day, and explains each stop. Server-only: the key
 * never reaches the browser. Falls back to a simple plan if Gemini fails.
 */
export async function POST(request: Request) {
  const limited = rateLimit(request, "plan", 6);
  if (limited) return limited;
  const parsed = PlanRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "That plan request didn't look right." }, { status: 400 });
  }
  const req = parsed.data;
  if (req.stops.some((s) => !cityData(s.city))) {
    return Response.json({ error: "Unknown city in the request." }, { status: 400 });
  }
  const fallback = simplePlan(req);
  if (!hasGeminiKey()) {
    return Response.json({ plan: fallback, warning: MISSING_KEY_MESSAGE });
  }

  const picked = new Set(req.picked);
  const days = skeleton(req);

  // Describe the trip to Gemini using only our own data.
  const brief = days
    .map((c) => {
      const hotel = hotelFor(c.city, picked);
      const picks = picksFor(c.city, picked)
        .map((p) => `  - id=${p.id} | ${p.name} | ${p.category}${p.kid ? " | kid-friendly" : ""}${p.indoor ? " | indoor" : " | outdoor"}${p.climb ? " | stairs/tower" : ""}`)
        .join("\n");
      const dayLines = c.days
        .map((d) => {
          const bits = [`Day ${d.dayNumber}`];
          if (d.date) bits.push(`${weekday(d.date)} ${d.date}`);
          if (d.train)
            bits.push(
              `TRAVEL DAY: train from ${d.train.from}${d.train.minutes ? ` (about ${formatMinutes(d.train.minutes)})` : ""}, keep it light`,
            );
          if (d.notes.length) bits.push(d.notes.join(" "));
          return `  ${bits.join(" · ")}`;
        })
        .join("\n");
      return `${c.city} (hotel: ${hotel?.name ?? "central, not chosen yet"})\nDays:\n${dayLines}\nPicks:\n${picks || "  (none)"}`;
    })
    .join("\n\n");

  const prefs = [
    "Travelers: two parents aged 55 and an 11-year-old.",
    req.prefs.kid && "Put kid-friendly picks first and keep the 11-year-old engaged.",
    req.prefs.easyWalking && "Keep walking easy: avoid stacking stair or tower climbs, prefer short walks.",
    req.prefs.rainy && "Expect rain: favor indoor picks and keep outdoor ones short.",
  ]
    .filter(Boolean)
    .join(" ");

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: ModelPlan }),
      maxOutputTokens: 12000,
      system: [
        "You are an expert Germany travel planner for families.",
        "Schedule ONLY the picks listed, using their ids exactly. Each pick at most once, on a day in its own city. You may leave a pick out if a day would be overloaded.",
        "Group each day's stops by neighborhood to avoid crisscrossing. Order them sensibly: sights in the morning and afternoon, a restaurant at lunch, bars, breweries and opera or concerts in the evening.",
        "Aim for 1–3 sights a day plus food. Travel days get at most one light activity.",
        "Never put two museum-heavy days back to back if you can avoid it.",
        "If a day falls on a Monday, avoid museums that usually close on Mondays and say so in 'why'.",
        "Give a real street address and the usual opening hours for each stop as best you know them.",
        "Return one entry in 'days' for every day listed, with the same dayNumber, even if it has no stops.",
      ].join(" "),
      prompt: `${prefs}\n\n${brief}`,
    });

    const result = ModelPlan.parse(output);
    const allowed = new Map(
      days.flatMap((c) => picksFor(c.city, picked).map((p) => [p.id, { ...p, city: c.city }] as const)),
    );
    // Match the model's ids to our picks, tolerating small id typos.
    const resolve = (id: string) =>
      allowed.get(id) ??
      [...allowed.values()].find((p) => p.id.endsWith(id) || id.endsWith(p.id));
    const used = new Set<string>();
    for (const c of days) {
      for (const d of c.days) {
        const md = result.days.find((x) => x.dayNumber === d.dayNumber);
        d.title = md?.title ?? "";
        d.stops = (md?.stops ?? []).flatMap((s) => {
          const p = resolve(s.id);
          if (!p || p.city !== c.city || used.has(p.id)) return [];
          used.add(p.id);
          return [{ ...s, id: p.id, name: p.name, category: p.category, url: p.url }];
        });
      }
      // Anything the model skipped goes on the lightest day in its city.
      for (const p of picksFor(c.city, picked)) {
        if (used.has(p.id)) continue;
        const day = [...c.days].sort(
          (a, b) => a.stops.length + (a.train ? 2 : 0) - (b.stops.length + (b.train ? 2 : 0)),
        )[0];
        day.stops.push(toStop(p, defaultTime(p.category)));
        used.add(p.id);
      }
      for (const d of c.days)
        d.stops.sort((a, b) => TIME_ORDER.indexOf(a.timeOfDay) - TIME_ORDER.indexOf(b.timeOfDay));
    }
    const cities = days.map((c) => ({ ...c, hotel: hotelFor(c.city, picked) }));
    const plan: TripPlan = {
      generatedBy: "gemini",
      startDate: req.startDate,
      cities,
      balanceWarnings: balanceWarnings(cities),
      tips: result.tips,
    };
    return Response.json({ plan });
  } catch (error) {
    return Response.json({ plan: fallback, warning: describeGeminiError(error) });
  }
}
