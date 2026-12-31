const SECTIONS = [
  "Overview",
  "Problem",
  "Target users",
  "Functional requirements",
  "Non-functional requirements",
  "Constraints",
  "Expected outcomes",
];

export function BriefStrip() {
  return (
    <section aria-label="Inside every brief" className="relative overflow-hidden bg-navy text-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint opacity-50" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:gap-8">
        <p className="text-eyebrow shrink-0 text-background/50">Inside every brief</p>
        <ol className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-background/85">
          {SECTIONS.map((section, index) => (
            <li key={section} className="flex items-baseline gap-2">
              <span aria-hidden className="text-[11px] font-semibold tabular-nums text-background/40">
                {String(index + 1).padStart(2, "0")}
              </span>
              {section}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
