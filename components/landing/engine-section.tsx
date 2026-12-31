import { CheckIcon } from "lucide-react";

const ENGINE_CODE = `export interface ClarificationEngine {
  id: string
  label: string
  analyze(input: string): Promise<ClarificationPlan>
  generateBrief(request: BriefRequest): Promise<ProjectBrief>
}`;

const FACTS = [
  {
    title: "Deterministic",
    detail: "The same request and the same answers always produce the same brief.",
  },
  {
    title: "Inspectable",
    detail: "The feature lexicon, patterns, question bank, and templates live in lib/engine — read them.",
  },
  {
    title: "Model-ready",
    detail: "One interface to implement. The schemas, API routes, and UI stay exactly as they are.",
  },
];

export function EngineSection() {
  return (
    <section id="engine" className="scroll-mt-20 border-b border-line bg-surface">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-24">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="text-eyebrow text-brand-strong">Engine</p>
          <h2 className="font-heading text-3xl font-semibold text-balance text-navy sm:text-4xl">
            Transparent by design — and honest about it.
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            No AI model sits behind ReqClarify today, and the interface does not pretend one does.
            Every line of your brief comes from readable rules: a feature lexicon, pattern matching
            for constraints and quality attributes, a question bank, and deterministic templates.
          </p>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            Each requirement is tagged with where it came from — your input, your answer, or an
            assumption the brief makes explicit. When a model is added later, the same tags and
            schemas apply.
          </p>

          <dl className="mt-2 flex flex-col gap-4">
            {FACTS.map((fact) => (
              <div key={fact.title} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-strong"
                >
                  <CheckIcon className="size-3" />
                </span>
                <div>
                  <dt className="font-heading text-sm font-semibold text-navy">{fact.title}</dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{fact.detail}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex min-w-0 flex-col gap-4 self-start">
          <div className="min-w-0 overflow-hidden rounded-xl bg-navy text-background shadow-[0_30px_70px_-40px_rgba(11,31,58,0.7)]">
            <div className="flex items-center justify-between gap-3 border-b border-background/10 px-5 py-3">
              <span className="font-mono text-xs text-background/55">lib/engine/contract.ts</span>
              <span className="text-[11px] font-semibold tracking-[0.14em] text-brand-tint/70 uppercase">
                Integration point
              </span>
            </div>
            <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-6 text-background/85">
              <code>{ENGINE_CODE}</code>
            </pre>
            <div className="border-t border-background/10 px-5 py-4 text-sm leading-relaxed text-background/65">
              Today: <span className="font-medium text-background">rules</span> →{" "}
              <span className="font-mono text-xs">ruleBasedEngine</span>. Later:{" "}
              <span className="font-mono text-xs">REQCLARIFY_ENGINE=ai</span> → your model, same
              schemas.
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The current engine is a rules-based prototype: precise about what it detected, explicit
            about what it assumed, and unable to invent facts that were never in your request or
            answers.
          </p>
        </div>
      </div>
    </section>
  );
}
