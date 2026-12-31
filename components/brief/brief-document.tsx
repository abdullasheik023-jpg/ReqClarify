import { CheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DIMENSION_BY_ID } from "@/lib/engine/dimensions";
import type { Priority, ProjectBrief } from "@/lib/engine/schemas";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SourceTag } from "./source-tag";

const SECTION = "scroll-mt-24 border-t border-line px-5 py-8 sm:px-9 sm:py-10";

function SectionHeading({ marker, title, id }: { marker: string; title: string; id: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span aria-hidden className="font-heading text-sm font-semibold text-brand tabular-nums">
        {marker}
      </span>
      <h2 id={`${id}-heading`} className="font-heading text-xl font-semibold text-navy sm:text-[1.35rem]">
        {title}
      </h2>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  if (priority === "Must have") {
    return (
      <Badge className="h-5 rounded-sm bg-navy px-2 text-[11px] font-medium text-primary-foreground">
        {priority}
      </Badge>
    );
  }
  if (priority === "Should have") {
    return (
      <Badge variant="secondary" className="h-5 rounded-sm px-2 text-[11px] font-medium">
        {priority}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="h-5 rounded-sm border-dashed px-2 text-[11px] font-medium text-muted-foreground"
    >
      {priority}
    </Badge>
  );
}

export function BriefDocument({ brief }: { brief: ProjectBrief }) {
  const hasAppendix = brief.assumptions.length > 0 || brief.openQuestions.length > 0;
  const bodyText = "text-[0.95rem] leading-relaxed text-foreground/90";
  const mutedText = "text-[0.95rem] leading-relaxed text-muted-foreground";

  return (
    <article
      aria-label="Project brief"
      className="min-w-0 overflow-hidden rounded-xl border border-line bg-background shadow-[0_30px_70px_-48px_rgba(11,31,58,0.4)]"
    >
      <header className="relative overflow-hidden bg-navy px-5 py-7 text-background sm:px-9 sm:py-9">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint opacity-50" />
        <div className="relative flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.16em] text-background/55 uppercase">
            <span>Project brief</span>
            <span>{formatDate(brief.generatedAt)}</span>
          </div>
          <h2 className="max-w-2xl font-heading text-2xl leading-tight font-semibold text-balance text-background sm:text-3xl">
            {brief.title}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs text-background/75">
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              {brief.engine.label}
            </span>
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              No AI model used
            </span>
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              {brief.meta.questionsAnswered} of {brief.meta.questionsAsked} questions answered
            </span>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-background/65">
            Original request: “{brief.meta.inputExcerpt}”
          </p>
        </div>
      </header>

      <section id="overview" aria-labelledby="overview-heading" className={cn(SECTION, "border-t-0")}>
        <SectionHeading marker="01" title="Project overview" id="overview" />
        <p className={cn("mt-4", bodyText)}>{brief.overview}</p>
        {brief.meta.featuresDetected.length > 0 ? (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-navy">Capabilities detected in your request:</span>{" "}
            {brief.meta.featuresDetected.join(", ")}
          </p>
        ) : null}
      </section>

      <section id="problem" aria-labelledby="problem-heading" className={SECTION}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionHeading marker="02" title="Problem statement" id="problem" />
          <SourceTag source={brief.problem.source} />
        </div>
        <p
          className={cn(
            "mt-4",
            brief.problem.source === "unspecified" ? mutedText : bodyText,
          )}
        >
          {brief.problem.statement}
        </p>
      </section>

      <section id="users" aria-labelledby="users-heading" className={SECTION}>
        <SectionHeading marker="03" title="Target users" id="users" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {brief.targetUsers.map((user) => (
            <div key={user.name} className="flex flex-col gap-2 rounded-lg border border-line bg-surface/60 p-4">
              <h3 className="font-heading text-base font-semibold text-navy">{user.name}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{user.description}</p>
              {user.needs.length > 0 ? (
                <ul className="mt-1 flex flex-col gap-1.5">
                  {user.needs.map((need) => (
                    <li key={need} className="flex gap-2 text-sm leading-relaxed text-foreground/85">
                      <CheckIcon aria-hidden className="mt-1 size-3.5 shrink-0 text-brand" />
                      <span>{need}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section id="functional" aria-labelledby="functional-heading" className={SECTION}>
        <SectionHeading marker="04" title="Functional requirements" id="functional" />
        <ul className="mt-5 flex flex-col">
          {brief.functionalRequirements.map((requirement, index) => (
            <li
              key={requirement.id}
              className={cn(
                "grid gap-2 py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-4",
                index > 0 && "border-t border-line",
              )}
            >
              <span className="font-heading text-xs font-semibold text-brand-strong tabular-nums sm:pt-1">
                {requirement.id}
              </span>
              <div className="min-w-0">
                <h3 className="font-heading text-base leading-snug font-semibold text-navy">
                  {requirement.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{requirement.detail}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={requirement.priority} />
                  <SourceTag source={requirement.source} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="non-functional" aria-labelledby="non-functional-heading" className={SECTION}>
        <SectionHeading marker="05" title="Non-functional requirements" id="non-functional" />
        <ul className="mt-5 flex flex-col">
          {brief.nonFunctionalRequirements.map((requirement, index) => (
            <li
              key={requirement.id}
              className={cn(
                "grid gap-2 py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-4",
                index > 0 && "border-t border-line",
              )}
            >
              <span className="font-heading text-xs font-semibold text-brand-strong tabular-nums sm:pt-1">
                {requirement.id}
              </span>
              <div className="min-w-0">
                <h3 className="font-heading text-base leading-snug font-semibold text-navy">
                  {requirement.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{requirement.detail}</p>
                <div className="mt-2.5">
                  <SourceTag source={requirement.source} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="constraints" aria-labelledby="constraints-heading" className={SECTION}>
        <SectionHeading marker="06" title="Constraints" id="constraints" />
        <dl className="mt-5 flex flex-col">
          {brief.constraints.map((constraint, index) => (
            <div
              key={constraint.label}
              className={cn(
                "grid gap-1.5 py-3.5 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto] sm:items-start sm:gap-4",
                index > 0 && "border-t border-line",
              )}
            >
              <dt className="font-heading text-sm font-semibold text-navy">{constraint.label}</dt>
              <dd
                className={cn(
                  "text-sm leading-relaxed",
                  constraint.source === "unspecified" ? "text-muted-foreground" : "text-foreground/90",
                )}
              >
                {constraint.value}
              </dd>
              <dd className="sm:justify-self-end">
                <SourceTag source={constraint.source} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="outcomes" aria-labelledby="outcomes-heading" className={SECTION}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionHeading marker="07" title="Expected outcomes" id="outcomes" />
          <SourceTag source={brief.expectedOutcomes.source} />
        </div>
        <p
          className={cn(
            "mt-4",
            brief.expectedOutcomes.source === "unspecified" ? mutedText : bodyText,
          )}
        >
          {brief.expectedOutcomes.summary}
        </p>
        {brief.expectedOutcomes.measures.length > 0 ? (
          <div className="mt-5 rounded-lg border border-line bg-surface/60 p-4">
            <h3 className="text-eyebrow text-muted-foreground">How to measure it</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {brief.expectedOutcomes.measures.map((measure) => (
                <li key={measure} className="flex gap-3 text-sm leading-relaxed text-foreground/90">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                  <span>{measure}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {hasAppendix ? (
        <section id="assumptions" aria-labelledby="assumptions-heading" className={SECTION}>
          <SectionHeading marker="A" title="Assumptions & open questions" id="assumptions" />
          <div className="mt-5 grid gap-8 lg:grid-cols-2">
            {brief.assumptions.length > 0 ? (
              <div>
                <h3 className="text-eyebrow text-muted-foreground">Assumptions</h3>
                <ul className="mt-3 flex flex-col gap-3">
                  {brief.assumptions.map((assumption, index) => (
                    <li key={`${assumption.dimension}-${index}`} className="flex gap-3 text-sm leading-relaxed">
                      <span className="mt-0.5 h-fit shrink-0 rounded-sm border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        {DIMENSION_BY_ID[assumption.dimension].label}
                      </span>
                      <span className="text-foreground/85">{assumption.statement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {brief.openQuestions.length > 0 ? (
              <div>
                <h3 className="text-eyebrow text-muted-foreground">Open questions</h3>
                <ol className="mt-3 flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-relaxed text-foreground/85 marker:text-muted-foreground">
                  {brief.openQuestions.map((question) => (
                    <li key={question} className="pl-1">
                      {question}
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </article>
  );
}
