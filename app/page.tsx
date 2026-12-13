import Link from "next/link";
import { Rangoli } from "@/components/rangoli";

type ChangelogEntry = {
  milestone: string;
  title: string;
  changes: string[];
};

// Newest first. Add an entry here each time you finish a milestone.
const changelog: ChangelogEntry[] = [
  {
    milestone: "M4",
    title: "Traveller-card PDF",
    changes: [
      "PDF opens with a trip cover card, then one bordered card per day",
      "Each day card prints its route strip and a walking-route map",
      "Add chat notes to PDF: Gemini turns your chat into short notes",
    ],
  },
  {
    milestone: "M5",
    title: "Quality and UX pass",
    changes: [
      "Pick for me: no more plans full of empty days",
      "Step bar, folding categories and a tidier page; sample trip behind a toggle",
      "Chat docks on the right on laptops and opens as a sheet on phones",
      "Loading placeholders, accessible focus and announcements, gentle rate limits",
      "Automated tests: npm test (unit checks plus a browser smoke test)",
    ],
  },
  {
    milestone: "M3",
    title: "Streaming chat about your itinerary",
    changes: [
      "Ask follow-up questions below your plan; answers stream in word by word",
      "Built with the Vercel AI SDK's useChat and streamText (app/api/chat)",
      "Chat prompt kept in lib/prompts.ts; Stop and Try again buttons",
    ],
  },
  {
    milestone: "M0",
    title: "Placeholder app live",
    changes: [
      "Next.js, TypeScript and Tailwind starter, deployed on Vercel",
      "Gemini API key kept on the server, checked by /api/health",
      "Model ID set in one place: lib/model.ts",
      "Shared project rules for AI coding assistants",
      "Night-sky landing page with rangoli-inspired art",
    ],
  },
];

export default function Home() {
  return (
    <main className="bg-palace-night relative flex flex-1 items-center justify-center overflow-hidden px-6 py-24 text-white">
      {/* Decorative rangoli art, behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Rangoli className="absolute bottom-0 left-1/2 w-[150vmin] max-w-none -translate-x-1/2 translate-y-1/2 opacity-20 sm:w-[100vmin]" />
        <Rangoli className="absolute -left-20 -top-20 w-52 opacity-15 sm:-left-28 sm:-top-28 sm:w-80" />
        <Rangoli className="absolute -right-20 -top-20 w-52 opacity-15 sm:-right-28 sm:-top-28 sm:w-80" />
      </div>

      <div className="relative w-full max-w-xl text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-amber-300">
          AI Developers Workshop
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          Germany Travel Builder
        </h1>
        <p className="mt-4 text-lg text-white/75">
          Plan a family trip across Germany, day by day.
        </p>

        <div className="mt-10">
          <Link
            href="/germany"
            className="inline-block rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200"
          >
            🇩🇪 Plan a Germany trip
          </Link>
        </div>

        <section aria-labelledby="changelog" className="mt-16 text-left">
          <h2
            id="changelog"
            className="text-sm font-medium uppercase tracking-widest text-white/60"
          >
            Changelog
          </h2>
          <ol className="mt-4 space-y-4">
            {changelog.map((entry) => (
              <li
                key={entry.milestone}
                className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm"
              >
                <p className="flex items-baseline gap-3">
                  <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                    {entry.milestone}
                  </span>
                  <span className="font-medium">{entry.title}</span>
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/80">
                  {entry.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
