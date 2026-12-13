/** Placeholder day cards shown while Gemini plans the trip. */
export function PlanSkeleton({ cities, days }: { cities: number; days: number }) {
  return (
    <section aria-busy="true" className="mt-12">
      <p role="status" aria-live="polite" className="text-sm text-amber-100">
        ✨ Gemini is planning {days} {days === 1 ? "day" : "days"} across {cities} {cities === 1 ? "city" : "cities"}. This
        usually takes 5–15 seconds.
      </p>
      <div className="mt-4 space-y-4" aria-hidden="true">
        {Array.from({ length: Math.min(days, 3) }, (_, i) => (
          <div key={i} className="animate-pulse rounded-xl border border-white/10 bg-slate-950/40 p-5">
            <div className="h-4 w-40 rounded bg-white/15" />
            <div className="mt-4 h-3 w-full rounded bg-white/10" />
            <div className="mt-2 h-3 w-5/6 rounded bg-white/10" />
            <div className="mt-2 h-3 w-2/3 rounded bg-white/10" />
          </div>
        ))}
      </div>
    </section>
  );
}
