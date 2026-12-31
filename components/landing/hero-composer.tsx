"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, CircleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveHandoff } from "@/lib/draft-storage";
import { LIMITS, getInputError } from "@/lib/engine/limits";
import { SAMPLE_REQUESTS } from "@/lib/samples";

export function HeroComposer() {
  const router = useRouter();
  const fieldId = useId();
  const hintId = useId();
  const errorId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = getInputError(value);
    if (problem) {
      setError(problem);
      textareaRef.current?.focus();
      return;
    }
    setError(null);
    saveHandoff(value.trim());
    router.push("/workspace");
  }

  function loadSample(text: string) {
    setValue(text);
    setError(null);
    textareaRef.current?.focus();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-2xl border border-line bg-background p-5 shadow-[0_30px_70px_-40px_rgba(11,31,58,0.45)] sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={fieldId} className="text-eyebrow text-brand-strong">
          Step 1 · Your request
        </label>
        <span className="text-xs tabular-nums text-muted-foreground">
          {value.length} / {LIMITS.inputMax}
        </span>
      </div>

      <Textarea
        id={fieldId}
        ref={textareaRef}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          if (error) setError(null);
        }}
        rows={7}
        maxLength={LIMITS.inputMax}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : hintId}
        placeholder="e.g. We need a booking system for our hair salon. Clients keep calling to book appointments and we lose track of who's coming in…"
        className="min-h-48 resize-y rounded-lg bg-surface/60 text-base leading-relaxed"
      />

      {error ? (
        <p id={errorId} role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : (
        <p id={hintId} className="text-sm leading-relaxed text-muted-foreground">
          One paragraph is enough. The rougher the request, the more the questions will help.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" className="h-11 px-5 text-[0.95rem]">
          Analyse my request
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
        <span className="text-xs text-muted-foreground">Takes a few seconds · no account</span>
      </div>

      <div className="border-t border-line pt-4">
        <p className="text-xs font-medium text-muted-foreground">No request handy? Try one:</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSample(sample.text)}
              className="rounded-full border border-line bg-background px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:border-brand/40 hover:bg-brand-tint focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
