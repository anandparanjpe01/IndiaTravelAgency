/** Sticky bar that jumps between the builder's steps. Plain links, no JS. */
export function StepNav({ steps }: { steps: { href: string; label: string; done: boolean }[] }) {
  return (
    <nav
      aria-label="Trip builder steps"
      className="sticky top-0 z-20 -mx-2 mb-4 flex gap-2 overflow-x-auto rounded-b-xl bg-slate-950/85 px-2 py-2 backdrop-blur print:hidden"
    >
      {steps.map((s) => (
        <a
          key={s.href}
          href={s.href}
          className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${
            s.done ? "border-amber-300/70 text-amber-200" : "border-white/20 text-white/70"
          } hover:bg-white/10`}
        >
          {s.done && <span aria-hidden="true">✓ </span>}
          {s.label}
          {s.done && <span className="sr-only"> (done)</span>}
        </a>
      ))}
    </nav>
  );
}
