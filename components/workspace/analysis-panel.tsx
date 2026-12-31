import { CheckIcon, CircleDashedIcon, MinusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DIMENSION_BY_ID } from "@/lib/engine/dimensions";
import type { Analysis, FindingStatus } from "@/lib/engine/schemas";
import { SPECIFICITY_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<FindingStatus, string> = {
  found: "Found",
  partial: "Partial",
  missing: "Missing",
};

export function AnalysisPanel({
  analysis,
  questionCount,
  className,
}: {
  analysis: Analysis;
  questionCount: number;
  className?: string;
}) {
  const total = analysis.findings.length;
  const found = analysis.findings.filter((finding) => finding.status === "found").length;
  const partial = analysis.findings.filter((finding) => finding.status === "partial").length;
  const covered = found + partial * 0.5;
  const coverage = total > 0 ? (covered / total) * 100 : 0;

  return (
    <aside
      aria-label="Analysis of your request"
      className={cn(
        "flex flex-col lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:pr-1",
        className,
      )}
    >
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-background p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-eyebrow text-brand-strong">Analysis</p>
            <h2 className="mt-1 font-heading text-lg font-semibold text-navy">What we found</h2>
          </div>
          <Badge variant="outline" className="h-6 shrink-0 rounded-md px-2 text-xs font-medium text-navy">
            {SPECIFICITY_LABELS[analysis.specificity]}
          </Badge>
        </div>

        <div className="rounded-lg border border-line bg-surface/70 px-3 py-2.5">
          <p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Project domain
          </p>
          <p className="mt-0.5 text-sm font-semibold text-navy">{analysis.domain.label}</p>
          {analysis.domain.ambiguous ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {(() => {
                const others = (analysis.domain.candidates ?? [])
                  .filter((candidate) => candidate.id !== analysis.domain.id)
                  .map((candidate) => candidate.label);
                return others.length > 0
                  ? `Could also fit ${others.join(" or ")} — the first question confirms which one applies.`
                  : "A loose match — the first question lets you confirm it or keep the questions general.";
              })()}
            </p>
          ) : null}
          {analysis.context.appliances && analysis.context.appliances.length > 0 ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Detected: {analysis.context.appliances.join(", ")}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground tabular-nums">
            <span>
              {found} of {total} dimensions found
            </span>
            {partial > 0 ? (
              <>
                <span aria-hidden>·</span>
                <span>{partial} partial</span>
              </>
            ) : null}
            <span aria-hidden>·</span>
            <span>
              {questionCount} {questionCount === 1 ? "gap" : "gaps"} to ask about
            </span>
          </div>
          <Progress value={coverage} aria-label="Dimensions covered by your request" className="h-1.5" />
        </div>

        <ul className="flex flex-col divide-y divide-line border-t border-line">
          {analysis.findings.map((finding) => {
            const definition = DIMENSION_BY_ID[finding.id];
            return (
              <li key={finding.id} className="flex gap-3 py-2.5">
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                    finding.status === "found" && "bg-brand-tint text-brand-strong",
                    finding.status === "partial" && "bg-surface text-navy ring-1 ring-line",
                    finding.status === "missing" && "bg-surface text-muted-foreground/70",
                  )}
                >
                  {finding.status === "found" ? (
                    <CheckIcon className="size-3" />
                  ) : finding.status === "partial" ? (
                    <CircleDashedIcon className="size-3.5" />
                  ) : (
                    <MinusIcon className="size-3.5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy">{definition?.label ?? finding.id}</span>
                    <span
                      className={cn(
                        "shrink-0 text-[11px] font-medium tracking-wide uppercase",
                        finding.status === "missing" ? "text-muted-foreground/80" : "text-brand-strong",
                      )}
                    >
                      {STATUS_LABELS[finding.status]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{finding.summary}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="border-t border-line pt-3 text-xs leading-relaxed text-muted-foreground">
          Computed by the rule-based engine from the text you entered and the detected project domain.
          No AI model is used. Your answers are added to the brief, not to this list.
        </p>
      </div>
    </aside>
  );
}
