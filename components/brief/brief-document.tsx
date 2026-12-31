import { CheckIcon, CircleDashedIcon, MinusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DIMENSION_BY_ID } from "@/lib/engine/dimensions";
import type { DimensionId, FindingStatus, Priority, ProjectBrief } from "@/lib/engine/schemas";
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

const STATUS_LABELS: Record<FindingStatus, string> = {
  found: "Found",
  partial: "Partially specified",
  missing: "Missing",
};

function StatusIcon({ status }: { status: FindingStatus }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-full",
        status === "found" && "bg-brand-tint text-brand-strong",
        status === "partial" && "bg-surface text-navy ring-1 ring-line",
        status === "missing" && "bg-surface text-muted-foreground/70",
      )}
    >
      {status === "found" ? (
        <CheckIcon className="size-3" />
      ) : status === "partial" ? (
        <CircleDashedIcon className="size-3.5" />
      ) : (
        <MinusIcon className="size-3.5" />
      )}
    </span>
  );
}

function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{children}</p>;
}

function Trace({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground/90">
      <span className="font-medium text-muted-foreground">Trace:</span> {children}
    </p>
  );
}

export function BriefDocument({ brief }: { brief: ProjectBrief }) {
  const bodyText = "text-[0.95rem] leading-relaxed text-foreground/90";
  const mutedText = "text-[0.95rem] leading-relaxed text-muted-foreground";

  return (
    <article
      aria-label="Project brief"
      className="min-w-0 overflow-hidden rounded-xl border border-line bg-background wrap-anywhere shadow-[0_30px_70px_-48px_rgba(11,31,58,0.4)]"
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
              {brief.domain.label}
            </span>
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              {brief.engine.label} · {brief.engine.version}
            </span>
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              No AI model used
            </span>
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              {brief.meta.questionsAnswered} of {brief.meta.questionsAsked} questions answered
            </span>
            <span className="rounded-full border border-background/15 bg-background/5 px-2.5 py-1">
              {brief.completeness.score}% complete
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
        <p className={cn("mt-4", brief.problem.source === "unspecified" ? mutedText : bodyText)}>
          {brief.problem.statement}
        </p>
      </section>

      <section id="users" aria-labelledby="users-heading" className={SECTION}>
        <SectionHeading marker="03" title="Target users" id="users" />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {brief.targetUsers.map((user) => (
            <div key={user.name} className="flex flex-col gap-2 rounded-lg border border-line bg-surface/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-heading text-base font-semibold text-navy">{user.name}</h3>
                <SourceTag source={user.source} />
              </div>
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
                <Trace>{requirement.trace}</Trace>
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
                <Trace>{requirement.trace}</Trace>
                <div className="mt-2.5">
                  <SourceTag source={requirement.source} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="technology" aria-labelledby="technology-heading" className={SECTION}>
        <SectionHeading marker="06" title="Technology and platform" id="technology" />
        <p className={cn("mt-4", bodyText)}>{brief.technology.summary}</p>
        <dl className="mt-5 flex flex-col">
          {brief.technology.items.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className={cn(
                "grid gap-1.5 py-3.5 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-start sm:gap-4",
                index > 0 && "border-t border-line",
              )}
            >
              <dt className="font-heading text-sm font-semibold text-navy">{item.label}</dt>
              <dd className="text-sm leading-relaxed text-foreground/90">{item.value}</dd>
              <dd className="sm:justify-self-end">
                <SourceTag source={item.source} />
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8">
          <h3 className="text-eyebrow text-muted-foreground">Integrations and dependencies</h3>
          {brief.integrations.length > 0 ? (
            <ul className="mt-3 flex flex-col divide-y divide-line border-t border-line">
              {brief.integrations.map((integration) => (
                <li key={integration.name} className="flex flex-col gap-1.5 py-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="font-heading text-sm font-semibold text-navy">{integration.name}</span>
                    <SourceTag source={integration.source} />
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{integration.detail}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyNote>No integrations or external dependencies were identified.</EmptyNote>
          )}
        </div>
      </section>

      <section id="constraints" aria-labelledby="constraints-heading" className={SECTION}>
        <SectionHeading marker="07" title="Constraints" id="constraints" />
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
          <SectionHeading marker="08" title="Expected outcomes" id="outcomes" />
          <SourceTag source={brief.expectedOutcomes.source} />
        </div>
        <p className={cn("mt-4", brief.expectedOutcomes.source === "unspecified" ? mutedText : bodyText)}>
          {brief.expectedOutcomes.summary}
        </p>
      </section>

      <section id="metrics" aria-labelledby="metrics-heading" className={SECTION}>
        <SectionHeading marker="09" title="Success metrics" id="metrics" />
        <ul className="mt-5 flex flex-col">
          {brief.successMetrics.map((metric, index) => (
            <li
              key={metric.id}
              className={cn(
                "grid gap-2 py-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-4",
                index > 0 && "border-t border-line",
              )}
            >
              <span className="font-heading text-xs font-semibold text-brand-strong tabular-nums sm:pt-1">
                {metric.id}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-heading text-base leading-snug font-semibold text-navy">{metric.metric}</h3>
                  <SourceTag source={metric.source} />
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{metric.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="assumptions" aria-labelledby="assumptions-heading" className={SECTION}>
        <SectionHeading marker="10" title="Assumptions" id="assumptions" />
        {brief.assumptions.length > 0 ? (
          <ul className="mt-5 flex flex-col gap-3">
            {brief.assumptions.map((assumption, index) => (
              <li key={`${assumption.dimension}-${index}`} className="flex flex-col gap-1.5 sm:flex-row sm:gap-3">
                <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:w-44">
                  <span className="h-fit rounded-sm border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    {DIMENSION_BY_ID[assumption.dimension as DimensionId]?.label ?? assumption.dimension}
                  </span>
                  <span
                    className={cn(
                      "h-fit rounded-sm px-1.5 py-0.5 text-[11px] font-semibold",
                      assumption.kind === "inferred"
                        ? "bg-background text-brand-strong ring-1 ring-brand/30"
                        : "bg-surface text-muted-foreground ring-1 ring-inset ring-line",
                    )}
                  >
                    {assumption.kind === "inferred" ? "Inferred" : "Assumption"}
                  </span>
                </div>
                <span className="text-sm leading-relaxed text-foreground/85">{assumption.statement}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyNote>No assumptions recorded.</EmptyNote>
        )}
      </section>

      <section id="open-questions" aria-labelledby="open-questions-heading" className={SECTION}>
        <SectionHeading marker="11" title="Open questions" id="open-questions" />
        {brief.openQuestions.length > 0 ? (
          <ol className="mt-5 flex list-decimal flex-col gap-2.5 pl-5 text-sm leading-relaxed text-foreground/85 marker:text-muted-foreground">
            {brief.openQuestions.map((question) => (
              <li key={question} className="pl-1">
                {question}
              </li>
            ))}
          </ol>
        ) : (
          <EmptyNote>No open questions recorded.</EmptyNote>
        )}
      </section>

      <section id="completeness" aria-labelledby="completeness-heading" className={SECTION}>
        <SectionHeading marker="12" title="Requirement completeness summary" id="completeness" />
        <div className="mt-5 flex flex-col gap-4 rounded-lg border border-line bg-surface/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-eyebrow text-muted-foreground">Completeness score</p>
              <p className="mt-1 font-heading text-3xl font-semibold text-navy tabular-nums">
                {brief.completeness.score}%
              </p>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              {brief.completeness.summary}
            </p>
          </div>
          <Progress value={brief.completeness.score} aria-label="Requirement completeness score" className="h-2" />
        </div>

        <ul className="mt-5 flex flex-col divide-y divide-line border-t border-line">
          {brief.completeness.rows.map((row) => (
            <li key={row.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-start sm:gap-4">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <StatusIcon status={row.status} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-navy">{row.label}</span>
                    <span
                      className={cn(
                        "text-[11px] font-medium tracking-wide uppercase",
                        row.status === "missing" ? "text-muted-foreground/80" : "text-brand-strong",
                      )}
                    >
                      {STATUS_LABELS[row.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{row.note}</p>
                </div>
              </div>
              <SourceTag source={row.source} className="sm:mt-0.5 sm:justify-self-end" />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
