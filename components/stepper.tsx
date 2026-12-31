import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { number: 1, label: "Describe" },
  { number: 2, label: "Clarify" },
  { number: 3, label: "Brief" },
];

export function Stepper({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol aria-label="Progress" className="flex w-full items-center gap-2 sm:gap-3">
      {STEPS.map((step, index) => {
        const state = step.number < current ? "done" : step.number === current ? "current" : "upcoming";
        return (
          <li key={step.number} className="flex flex-1 items-center gap-2 sm:gap-3">
            <span
              aria-current={state === "current" ? "step" : undefined}
              className="flex items-center gap-2"
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums",
                  state === "done" && "bg-brand-tint text-brand-strong",
                  state === "current" && "bg-navy text-background",
                  state === "upcoming" && "border border-line bg-background text-muted-foreground",
                )}
              >
                {state === "done" ? <CheckIcon className="size-3.5" /> : step.number}
              </span>
              <span
                className={cn(
                  "text-sm font-medium",
                  state === "upcoming" ? "text-muted-foreground" : "text-navy",
                )}
              >
                {step.label}
                {state === "current" ? <span className="sr-only"> (current step)</span> : null}
              </span>
            </span>
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden
                className={cn("h-px flex-1", step.number < current ? "bg-brand/40" : "bg-line")}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
