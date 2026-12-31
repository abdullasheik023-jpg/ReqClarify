import { DIMENSIONS } from "@/lib/engine/dimensions";

export function GapAnalysisSection() {
  return (
    <section className="relative overflow-hidden border-b border-navy-soft/40 bg-navy text-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint opacity-60" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-24">
        <div className="flex flex-col gap-4">
          <p className="text-eyebrow text-brand-tint/75">Gap analysis</p>
          <h2 className="font-heading text-3xl font-semibold text-balance text-background sm:text-4xl">
            What&apos;s missing is the point.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-background/70">
            Most requests arrive with a feature list and little else. Before asking a single
            question, ReqClarify checks your text against ten dimensions and shows what it found —
            and what it could not.
          </p>
          <p className="max-w-md text-base leading-relaxed text-background/70">
            Only real gaps become questions. Anything you already said is never asked again.
          </p>
          <div className="mt-2 flex items-center gap-3 text-sm text-background/60">
            <span className="font-heading text-2xl font-semibold text-background tabular-nums">10</span>
            <span className="max-w-[14rem] leading-snug">dimensions checked on every request</span>
          </div>
        </div>

        <ul className="grid gap-x-8 sm:grid-cols-2">
          {DIMENSIONS.map((dimension) => (
            <li key={dimension.id} className="flex flex-col gap-1 border-t border-background/10 py-4">
              <span className="font-heading text-sm font-semibold text-background">{dimension.label}</span>
              <span className="text-sm leading-relaxed text-background/60">{dimension.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
