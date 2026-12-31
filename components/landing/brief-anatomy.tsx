import { SourceTag } from "@/components/brief/source-tag";

const SECTIONS = [
  {
    title: "Project overview",
    description: "What is being built, for whom, and why — in one paragraph built from your input and answers.",
  },
  {
    title: "Problem statement",
    description: "The pain the project addresses, quoted from your request or written from your answer.",
  },
  {
    title: "Target users",
    description: "Who the product is for, what each group needs, and what to confirm if nobody was named.",
  },
  {
    title: "Functional requirements",
    description: "Numbered requirements, each with a priority (must, should, to define) and its source.",
  },
  {
    title: "Non-functional requirements",
    description: "Speed, security, accessibility, and scale — written down explicitly instead of left to chance.",
  },
  {
    title: "Constraints",
    description: "Platform, deadline, budget, team, technology, compliance, and scope. Gaps are marked as unspecified.",
  },
  {
    title: "Expected outcomes",
    description: "What success looks like and which measures to track after launch.",
  },
];

export function BriefAnatomySection() {
  return (
    <section id="brief" className="scroll-mt-20 border-b border-line bg-background">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-24">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-eyebrow text-brand-strong">The brief</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold text-balance text-navy sm:text-4xl">
            A document your team can actually work from.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Every section answers a question someone will ask in the build. Nothing is invented
            silently: each requirement carries a tag showing where it came from.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <SourceTag source="input" />
            <span>stated by you</span>
            <SourceTag source="answer" />
            <span>answered</span>
            <SourceTag source="assumed" />
            <span>default to check</span>
          </div>
        </div>

        <ol className="flex flex-col">
          {SECTIONS.map((section, index) => (
            <li
              key={section.title}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_minmax(0,1fr)]"
            >
              <span aria-hidden className="font-heading text-sm font-semibold text-brand tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-lg font-semibold text-navy">{section.title}</h3>
                <p className="max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
                  {section.description}
                </p>
              </div>
            </li>
          ))}
          <li className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-t border-line py-5 sm:grid-cols-[3rem_minmax(0,1fr)]">
            <span aria-hidden className="font-heading text-sm font-semibold text-muted-foreground tabular-nums">
              A
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-heading text-lg font-semibold text-navy">Assumptions &amp; open questions</h3>
              <p className="max-w-xl text-[0.95rem] leading-relaxed text-muted-foreground">
                Everything that was assumed, skipped, or left unspecified, collected in one place so
                nothing hides in the fine print.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  );
}
