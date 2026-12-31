"use client";

import { useId } from "react";
import { ArrowRightIcon, CheckIcon, CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { DIMENSIONS } from "@/lib/engine/dimensions";
import { LIMITS } from "@/lib/engine/limits";
import { SAMPLE_REQUESTS } from "@/lib/samples";

const TIPS = [
  "Who it is for",
  "What is painful about the current situation",
  "What it should let people do",
  "Any deadline, budget, or existing tools",
  "How you would know it worked",
];

interface DescribeStepProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onLoadSample: (text: string) => void;
  analysing: boolean;
  error: string | null;
}

export function DescribeStep({
  input,
  onInputChange,
  onSubmit,
  onLoadSample,
  analysing,
  error,
}: DescribeStepProps) {
  const fieldId = useId();
  const hintId = useId();
  const errorId = useId();

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
      <section aria-labelledby="describe-heading" className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-eyebrow text-brand-strong">Step 1 of 3 · Describe</p>
          <h1
            id="describe-heading"
            className="font-heading text-3xl font-semibold text-balance text-navy sm:text-4xl"
          >
            Describe your project request
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
            Write it the way you would explain it to a colleague. We&apos;ll show you what is
            already clear, what is missing, and ask only about the gaps.
          </p>
        </div>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          className="flex flex-col gap-4 rounded-xl border border-line bg-background p-5 shadow-xs sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <label htmlFor={fieldId} className="text-sm font-semibold text-navy">
              Your request
            </label>
            <span className="text-xs text-muted-foreground tabular-nums">
              {input.length} / {LIMITS.inputMax}
            </span>
          </div>

          <Textarea
            id={fieldId}
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            rows={9}
            maxLength={LIMITS.inputMax}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : hintId}
            placeholder="e.g. We need a booking system for our hair salon. Clients keep calling to book appointments and we lose track of who's coming in. We want something they can use on their phones."
            className="min-h-64 resize-y rounded-lg bg-surface/50 text-base leading-relaxed"
          />
          <p id={hintId} className="text-sm leading-relaxed text-muted-foreground">
            At least {LIMITS.inputMin} characters. Rough is fine — missing details become the
            questions.
          </p>

          {error ? (
            <Alert variant="destructive" className="bg-background" id={errorId}>
              <CircleAlertIcon />
              <AlertTitle>Check your request</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="lg" className="h-11 px-5 text-[0.95rem]" disabled={analysing}>
              {analysing ? (
                <>
                  <Spinner data-icon="inline-start" />
                  Analysing…
                </>
              ) : (
                <>
                  Analyse request
                  <ArrowRightIcon data-icon="inline-end" />
                </>
              )}
            </Button>
            <span className="text-sm text-muted-foreground">
              Rule-based analysis · runs on this app&apos;s server
            </span>
          </div>

          <div className="border-t border-line pt-4">
            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Or start from an example
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SAMPLE_REQUESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onLoadSample(sample.text)}
                  disabled={analysing}
                  className="rounded-full border border-line bg-background px-3 py-1.5 text-sm font-medium text-navy transition-colors hover:border-brand/40 hover:bg-brand-tint focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </form>
      </section>

      <aside className="flex flex-col gap-4">
        <div className="rounded-xl border border-line bg-background p-5">
          <h2 className="font-heading text-base font-semibold text-navy">Worth including</h2>
          <ul className="mt-4 flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
            {TIPS.map((tip) => (
              <li key={tip} className="flex gap-2.5">
                <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-navy p-5 text-background">
          <p className="text-eyebrow text-brand-tint/75">What happens next</p>
          <p className="mt-3 text-sm leading-relaxed text-background/75">
            Your request is checked against {DIMENSIONS.length} dimensions. Gaps become up to{" "}
            {LIMITS.maxQuestions} focused questions — and every answer feeds straight into the brief.
          </p>
        </div>
      </aside>
    </div>
  );
}
