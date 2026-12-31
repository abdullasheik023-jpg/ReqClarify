import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Stepper } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import type { ProjectBrief } from "@/lib/engine/schemas";
import { formatDate } from "@/lib/format";
import { BriefActions } from "./brief-actions";
import { BriefDocument } from "./brief-document";
import { SourceTag } from "./source-tag";

interface TocItem {
  id: string;
  marker: string;
  label: string;
}

const TOC: TocItem[] = [
  { id: "overview", marker: "01", label: "Project overview" },
  { id: "problem", marker: "02", label: "Problem statement" },
  { id: "users", marker: "03", label: "Target users" },
  { id: "functional", marker: "04", label: "Functional requirements" },
  { id: "non-functional", marker: "05", label: "Non-functional requirements" },
  { id: "technology", marker: "06", label: "Technology & integrations" },
  { id: "constraints", marker: "07", label: "Constraints" },
  { id: "outcomes", marker: "08", label: "Expected outcomes" },
  { id: "metrics", marker: "09", label: "Success metrics" },
  { id: "assumptions", marker: "10", label: "Assumptions" },
  { id: "open-questions", marker: "11", label: "Open questions" },
  { id: "completeness", marker: "12", label: "Completeness summary" },
];

export function BriefReport({
  brief,
  encoded,
  sharedLink,
}: {
  brief: ProjectBrief;
  encoded: string;
  sharedLink?: { path: string; expiresAt: string };
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-6">
        <Stepper current={3} />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-eyebrow text-brand-strong">Step 3 of 3 · Brief</p>
            <h1 className="font-heading text-3xl font-semibold text-balance text-navy sm:text-4xl">
              {brief.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              Generated {formatDate(brief.generatedAt)} · {brief.engine.label} · {brief.domain.label} ·{" "}
              {brief.meta.questionsAnswered} of {brief.meta.questionsAsked} questions answered
            </p>
          </div>
          <BriefActions brief={brief} encoded={encoded} initialShare={sharedLink} />
        </div>

        <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          <aside className="no-print hidden lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-6">
            <nav aria-label="On this page">
              <p className="text-eyebrow text-muted-foreground">On this page</p>
              <ul className="mt-3 flex flex-col gap-1.5">
                {TOC.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="flex items-baseline gap-2.5 rounded-md py-1.5 pr-2 text-sm text-muted-foreground transition-colors hover:text-navy focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
                    >
                      <span className="w-5 shrink-0 text-xs font-semibold text-brand-strong/80 tabular-nums">
                        {item.marker}
                      </span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="rounded-xl border border-line bg-background p-4">
              <p className="text-eyebrow text-muted-foreground">Reading the tags</p>
              <ul className="mt-3 flex flex-col gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <li className="flex items-center gap-2">
                  <SourceTag source="input" />
                  <span>stated in your request</span>
                </li>
                <li className="flex items-center gap-2">
                  <SourceTag source="answer" />
                  <span>given in your answers</span>
                </li>
                <li className="flex items-center gap-2">
                  <SourceTag source="inferred" />
                  <span>inferred from domain context</span>
                </li>
                <li className="flex items-center gap-2">
                  <SourceTag source="assumed" />
                  <span>added by default — check it</span>
                </li>
              </ul>
            </div>
          </aside>

          <BriefDocument brief={brief} />
        </div>

        <div className="no-print flex flex-col items-start gap-4 rounded-xl border border-line bg-background p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-heading text-base font-semibold text-navy">Something changed?</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Run an updated request through the workspace to get a fresh brief.
            </p>
          </div>
          <Button asChild variant="outline" className="h-10 px-4">
            <Link href="/workspace">
              Start a new brief
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
