"use client";

import { useId, useState } from "react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CircleAlertIcon,
  InfoIcon,
  SkipForwardIcon,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { DIMENSION_BY_ID } from "@/lib/engine/dimensions";
import { LIMITS } from "@/lib/engine/limits";
import type { Question, RawAnswer } from "@/lib/engine/schemas";
import { cn } from "@/lib/utils";

interface QuestionCardProps {
  question: Question;
  index: number;
  total: number;
  answer: RawAnswer | undefined;
  isLast: boolean;
  generating: boolean;
  error: string | null;
  onAnswer: (answer: RawAnswer | undefined) => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  className?: string;
}

export function QuestionCard({
  question,
  index,
  total,
  answer,
  isLast,
  generating,
  error,
  onAnswer,
  onBack,
  onNext,
  onSkip,
  className,
}: QuestionCardProps) {
  const fieldId = useId();
  const otherFieldId = useId();
  const helpId = useId();
  const initialChoice = answer?.kind === "choice" ? answer : undefined;
  const initialText = answer?.kind === "text" ? answer.text : "";

  const [selected, setSelected] = useState<string[]>(initialChoice?.values ?? []);
  const [otherActive, setOtherActive] = useState<boolean>(() => {
    if (!initialChoice) return false;
    return initialChoice.other !== undefined && (question.kind === "single" ? initialChoice.values.length === 0 : true);
  });
  const [otherText, setOtherText] = useState(initialChoice?.other ?? "");
  const [text, setText] = useState(initialText);

  const dimension = DIMENSION_BY_ID[question.dimension];
  const dimensionLabelText = dimension?.label ?? question.dimension;
  const dimensionDescription = dimension?.description ?? "This answer feeds directly into the project brief.";
  const isSingle = question.kind === "single";
  const otherLabel = question.otherLabel ?? "Something else";
  const textLimit = question.maxLength ?? LIMITS.questionTextMax;
  const otherTrimmed = otherText.trim();

  const hasAnswer =
    question.kind === "text"
      ? text.trim().length >= 2
      : isSingle
        ? otherActive
          ? otherTrimmed.length >= 2
          : selected.length > 0
        : selected.length > 0 || (otherActive && otherTrimmed.length >= 2);

  function emitChoice(nextSelected: string[], nextOtherActive: boolean, nextOtherText: string) {
    const other = nextOtherActive ? nextOtherText.trim() : "";
    const values = isSingle ? (nextOtherActive ? [] : nextSelected) : nextSelected;
    if (values.length === 0 && other.length === 0) {
      onAnswer(undefined);
      return;
    }
    onAnswer({
      kind: "choice",
      values,
      other: nextOtherActive ? other : undefined,
    });
  }

  function selectSingle(value: string) {
    setSelected([value]);
    setOtherActive(false);
    onAnswer({ kind: "choice", values: [value] });
  }

  function selectOtherSingle() {
    setSelected([]);
    setOtherActive(true);
    emitChoice([], true, otherText);
  }

  function toggleMulti(value: string) {
    if (value === "none") {
      const next = selected.includes("none") ? [] : ["none"];
      setSelected(next);
      setOtherActive(false);
      emitChoice(next, false, otherText);
      return;
    }
    const withoutNone = selected.filter((item) => item !== "none");
    const next = withoutNone.includes(value)
      ? withoutNone.filter((item) => item !== value)
      : [...withoutNone, value];
    setSelected(next);
    emitChoice(next, otherActive, otherText);
  }

  function toggleOtherMulti() {
    const nextActive = !otherActive;
    const nextSelected = nextActive ? selected.filter((item) => item !== "none") : selected;
    setSelected(nextSelected);
    setOtherActive(nextActive);
    emitChoice(nextSelected, nextActive, otherText);
  }

  function handleOtherTextChange(value: string) {
    setOtherText(value);
    if (isSingle) emitChoice([], true, value);
    else emitChoice(selected, true, value);
  }

  function handleTextChange(value: string) {
    setText(value);
    const trimmed = value.trim();
    onAnswer(trimmed.length >= 2 ? { kind: "text", text: trimmed } : undefined);
  }

  return (
    <section
      aria-labelledby={`${question.id}-prompt`}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-background shadow-xs",
        className,
      )}
    >
      <div className="flex flex-col gap-3 border-b border-line bg-surface/60 px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-muted-foreground tabular-nums">
            Question {index + 1} <span className="text-muted-foreground/70">of {total}</span>
          </span>
          <Badge
            variant="secondary"
            className="h-5 rounded-sm px-2 text-[11px] font-semibold tracking-wide uppercase"
          >
            {dimensionLabelText}
          </Badge>
        </div>
        <Progress
          value={((index + (hasAnswer ? 1 : 0)) / total) * 100}
          aria-label="Clarification progress"
          className="h-1.5"
        />
      </div>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (hasAnswer && !generating) onNext();
        }}
        className="flex flex-col gap-6 px-5 py-6 sm:px-7 sm:py-8"
      >
        <div className="flex flex-col gap-2">
          <h2
            id={`${question.id}-prompt`}
            className="font-heading text-2xl leading-snug font-semibold text-balance text-navy sm:text-[1.7rem]"
          >
            {question.prompt}
          </h2>
          <p id={helpId} className="max-w-2xl text-[0.95rem] leading-relaxed text-muted-foreground">
            {question.help}
          </p>
        </div>

        {question.kind === "text" ? (
          <div className="flex flex-col gap-2">
            <label htmlFor={fieldId} className="sr-only">
              {question.prompt}
            </label>
            <Textarea
              id={fieldId}
              value={text}
              onChange={(event) => handleTextChange(event.target.value)}
              rows={4}
              maxLength={textLimit}
              placeholder={question.placeholder}
              aria-describedby={helpId}
              className="min-h-32 resize-y rounded-lg bg-background text-base leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>Plain text is fine — no formatting needed.</span>
              <span className="tabular-nums">
                {text.length} / {textLimit}
              </span>
            </div>
          </div>
        ) : (
          <fieldset className="flex flex-col gap-2.5">
            <legend className="sr-only">{question.prompt}</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {(question.options ?? []).map((option) => {
                const active = isSingle
                  ? !otherActive && selected[0] === option.value
                  : selected.includes(option.value);
                return (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors focus-within:ring-3 focus-within:ring-ring/40",
                      active
                        ? "border-primary bg-brand-tint/70 ring-1 ring-primary"
                        : "border-line bg-background hover:border-brand/40 hover:bg-surface/70",
                    )}
                  >
                    <input
                      type={isSingle ? "radio" : "checkbox"}
                      name={question.id}
                      value={option.value}
                      checked={active}
                      onChange={() => (isSingle ? selectSingle(option.value) : toggleMulti(option.value))}
                      className="sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center",
                        isSingle ? "rounded-full border" : "rounded-[4px] border",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background",
                      )}
                    >
                      {active ? (
                        isSingle ? (
                          <span className="size-1.5 rounded-full bg-primary-foreground" />
                        ) : (
                          <CheckIcon className="size-3" />
                        )
                      ) : null}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-navy">{option.label}</span>
                      {option.hint ? (
                        <span className="text-sm leading-relaxed text-muted-foreground">{option.hint}</span>
                      ) : null}
                    </span>
                  </label>
                );
              })}

              {question.allowOther ? (
                <div
                  className={cn(
                    "rounded-lg border transition-colors focus-within:ring-3 focus-within:ring-ring/40",
                    otherActive
                      ? "border-primary bg-brand-tint/50 ring-1 ring-primary"
                      : "border-line bg-background hover:border-brand/40 hover:bg-surface/70",
                  )}
                >
                  <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
                    <input
                      type={isSingle ? "radio" : "checkbox"}
                      name={question.id}
                      value="__other__"
                      checked={otherActive}
                      onChange={() => (isSingle ? selectOtherSingle() : toggleOtherMulti())}
                      className="sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center",
                        isSingle ? "rounded-full border" : "rounded-[4px] border",
                        otherActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input bg-background",
                      )}
                    >
                      {otherActive ? (
                        isSingle ? (
                          <span className="size-1.5 rounded-full bg-primary-foreground" />
                        ) : (
                          <CheckIcon className="size-3" />
                        )
                      ) : null}
                    </span>
                    <span className="text-sm font-medium text-navy">{otherLabel}</span>
                  </label>
                  {otherActive ? (
                    <div className="flex flex-col gap-1.5 px-4 pb-4 sm:pl-11">
                      <label htmlFor={otherFieldId} className="sr-only">
                        {otherLabel}
                      </label>
                      <Input
                        id={otherFieldId}
                        value={otherText}
                        onChange={(event) => handleOtherTextChange(event.target.value)}
                        maxLength={LIMITS.otherMax}
                        placeholder="Type your own answer"
                        autoComplete="off"
                        autoFocus
                        className="bg-background"
                      />
                      <p className="text-xs text-muted-foreground">
                        {otherTrimmed.length > 0
                          ? `${otherTrimmed.length} / ${LIMITS.otherMax}`
                          : `Type at least two characters (up to ${LIMITS.otherMax}).`}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          </fieldset>
        )}

        <div className="flex gap-2.5 rounded-lg bg-surface px-3.5 py-3 text-sm leading-relaxed text-muted-foreground">
          <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
          <p>
            <span className="font-medium text-navy">Why we ask:</span> {dimensionDescription}
          </p>
        </div>

        {error ? (
          <Alert variant="destructive" className="bg-background">
            <CircleAlertIcon />
            <AlertTitle>Could not generate the brief</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            disabled={generating}
            className="w-fit text-muted-foreground"
          >
            <ArrowLeftIcon data-icon="inline-start" />
            {index === 0 ? "Edit request" : "Back"}
          </Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onSkip}
              disabled={generating}
              className="w-fit text-muted-foreground"
            >
              <SkipForwardIcon data-icon="inline-start" />
              Not sure — skip
            </Button>
            <Button type="submit" size="lg" className="h-11 px-5" disabled={!hasAnswer || generating}>
              {generating ? (
                <>
                  <Spinner data-icon="inline-start" />
                  Writing brief…
                </>
              ) : isLast ? (
                <>
                  Generate brief
                  <ArrowRightIcon data-icon="inline-end" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRightIcon data-icon="inline-end" />
                </>
              )}
            </Button>
          </div>
        </div>
        <p className="-mt-2 text-xs text-muted-foreground">
          {hasAnswer
            ? "Saved to the brief."
            : question.kind === "text"
              ? "Write a short answer to continue, or skip this question."
              : "Pick an option to continue, or skip this question."}
        </p>
      </form>
    </section>
  );
}
