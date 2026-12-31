"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, RotateCcwIcon } from "lucide-react";
import { Stepper } from "@/components/stepper";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { clearDraft, readDraft, saveDraft, takeHandoff } from "@/lib/draft-storage";
import { getInputError } from "@/lib/engine/limits";
import {
  briefResponseSchema,
  clarificationPlanSchema,
  type Answers,
  type ClarificationPlan,
  type RawAnswer,
} from "@/lib/engine/schemas";
import { AnalysisPanel } from "./analysis-panel";
import { DescribeStep } from "./describe-step";
import { QuestionCard } from "./question-card";

type Phase = "describe" | "clarify";

function readApiMessage(data: unknown): string | null {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;
    return typeof message === "string" ? message : null;
  }
  return null;
}

export function WorkspaceFlow() {
  const router = useRouter();
  const [booting, setBooting] = useState(true);
  const [phase, setPhase] = useState<Phase>("describe");
  const [input, setInput] = useState("");
  const [plan, setPlan] = useState<ClarificationPlan | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [analysing, setAnalysing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bootedRef = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const planRef = useRef<ClarificationPlan | null>(null);
  const refreshTicketRef = useRef(0);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  const scrollToTop = useCallback(() => {
    requestAnimationFrame(() => {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const runAnalyze = useCallback(async (raw: string) => {
    const trimmed = raw.trim();
    const problem = getInputError(trimmed);
    if (problem) {
      setPhase("describe");
      setError(problem);
      return;
    }

    setError(null);
    setAnalysing(true);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: trimmed }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(readApiMessage(data) ?? "The analysis could not be completed. Please try again.");
      }
      const parsed = clarificationPlanSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error("The analysis came back in an unexpected shape. Please try again.");
      }
      setInput(trimmed);
      setPlan(parsed.data);
      setAnswers({});
      setIndex(0);
      setPhase("clarify");
      saveDraft({ input: trimmed, plan: parsed.data, answers: {}, index: 0 });
      scrollToTop();
    } catch (cause) {
      setPhase("describe");
      setError(
        cause instanceof Error ? cause.message : "The analysis could not be completed. Please try again.",
      );
    } finally {
      setAnalysing(false);
    }
  }, [scrollToTop]);

  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;

    const handoff = takeHandoff();
    if (handoff) {
      setInput(handoff);
      setBooting(false);
      void runAnalyze(handoff);
      return;
    }

    const draft = readDraft();
    if (draft) {
      setInput(draft.input);
      setPlan(draft.plan);
      setAnswers(draft.answers);
      setIndex(draft.index);
      setPhase("clarify");
    }
    setBooting(false);
  }, [runAnalyze]);

  useEffect(() => {
    if (booting || phase !== "clarify" || !plan) return;
    saveDraft({ input, plan, answers, index });
  }, [booting, phase, plan, input, answers, index]);

  const questions = plan?.questions ?? [];
  const question = questions[index];
  const total = questions.length;

  function setAnswer(questionId: string, answer: RawAnswer | undefined) {
    setError(null);
    setAnswers((previous) => {
      const next = { ...previous };
      if (answer === undefined) delete next[questionId];
      else next[questionId] = answer;
      return next;
    });
  }

  /**
   * Rebuilds the question list from the answers given so far so follow-up
   * questions appear (or disappear) as choices change. The current question is
   * tracked by id, so the list can grow without moving the user.
   */
  const refreshQuestions = useCallback(
    async (nextAnswers: Answers) => {
      const ticket = refreshTicketRef.current + 1;
      refreshTicketRef.current = ticket;
      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ input: input.trim(), answers: nextAnswers }),
        });
        if (!response.ok) return;
        const data: unknown = await response.json().catch(() => null);
        const parsed = clarificationPlanSchema.safeParse(data);
        if (!parsed.success || ticket !== refreshTicketRef.current) return;
        const previous = planRef.current;
        if (!previous) return;
        const currentId = previous.questions[indexRef.current]?.id;
        const nextQuestions = parsed.data.questions;
        const foundIndex = currentId ? nextQuestions.findIndex((item) => item.id === currentId) : -1;
        const nextIndex =
          foundIndex >= 0 ? foundIndex : Math.min(indexRef.current, Math.max(0, nextQuestions.length - 1));
        setPlan({ analysis: parsed.data.analysis, questions: nextQuestions });
        setIndex(nextIndex);
      } catch {
        // A failed refresh keeps the questions already on screen; the brief is
        // still built from the answers because the server recomputes them.
      }
    },
    [input],
  );

  function answerAndFollowUp(questionId: string, answer: RawAnswer | undefined) {
    setAnswer(questionId, answer);
    const next: Answers = { ...answers };
    if (answer === undefined) delete next[questionId];
    else next[questionId] = answer;
    if (answer === undefined || answer.kind === "choice") {
      void refreshQuestions(next);
    }
  }

  function goToQuestion(nextIndex: number) {
    setError(null);
    setIndex(nextIndex);
    scrollToTop();
  }

  async function generateBrief(answersToSend: Answers = answers) {
    if (generating) return;
    setGenerating(true);
    setError(null);
    try {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: input.trim(), answers: answersToSend }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(readApiMessage(data) ?? "The brief could not be generated. Please try again.");
      }
      const parsed = briefResponseSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error("The brief came back in an unexpected shape. Please try again.");
      }
      clearDraft();
      router.push(`/brief?d=${encodeURIComponent(parsed.data.encoded)}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "The brief could not be generated. Please try again.",
      );
      setGenerating(false);
    }
  }

  function goNext() {
    if (index < total - 1) {
      goToQuestion(index + 1);
      return;
    }
    void generateBrief();
  }

  function skipCurrent() {
    if (!question) return;
    const nextAnswers: Answers = { ...answers, [question.id]: { kind: "skipped" } };
    setAnswer(question.id, { kind: "skipped" });
    if (index < total - 1) goToQuestion(index + 1);
    else void generateBrief(nextAnswers);
  }

  function goBack() {
    if (index === 0) {
      setError(null);
      setPhase("describe");
      scrollToTop();
      return;
    }
    goToQuestion(index - 1);
  }

  function editRequest() {
    clearDraft();
    setError(null);
    setAnalysing(false);
    setGenerating(false);
    setPhase("describe");
    scrollToTop();
  }

  function startOver() {
    clearDraft();
    setInput("");
    setPlan(null);
    setAnswers({});
    setIndex(0);
    setError(null);
    setAnalysing(false);
    setGenerating(false);
    setPhase("describe");
    scrollToTop();
  }

  if (booting) {
    return (
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-24 sm:px-6">
        <Spinner className="size-5 text-brand" />
        <span className="sr-only">Loading workspace</span>
      </div>
    );
  }

  const showClarify = phase === "clarify" && plan && question;

  return (
    <div ref={topRef} className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Stepper current={showClarify ? 2 : 1} />
          <div className="flex flex-wrap items-center gap-1">
            {showClarify ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={editRequest}
                disabled={analysing || generating}
                className="w-fit text-muted-foreground"
              >
                <PencilIcon data-icon="inline-start" />
                Edit request
              </Button>
            ) : null}
            {showClarify || input.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={startOver}
                disabled={analysing || generating}
                className="w-fit text-muted-foreground"
              >
                <RotateCcwIcon data-icon="inline-start" />
                Start over
              </Button>
            ) : null}
          </div>
        </div>

        {showClarify && plan && question ? (
          <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-8">
            <AnalysisPanel analysis={plan.analysis} questionCount={total} className="order-2 lg:order-1" />
            <QuestionCard
              key={question.id}
              question={question}
              index={index}
              total={total}
              answer={answers[question.id]}
              isLast={index === total - 1}
              generating={generating}
              error={error}
              onAnswer={(answer) => answerAndFollowUp(question.id, answer)}
              onBack={goBack}
              onNext={goNext}
              onSkip={skipCurrent}
              className="order-1 lg:order-2"
            />
          </div>
        ) : (
          <DescribeStep
            input={input}
            onInputChange={(value) => {
              setInput(value);
              if (error) setError(null);
            }}
            onSubmit={() => void runAnalyze(input)}
            onLoadSample={(text) => {
              setInput(text);
              setError(null);
            }}
            analysing={analysing}
            error={error}
          />
        )}
      </div>
    </div>
  );
}
