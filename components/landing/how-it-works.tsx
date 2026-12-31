import { CheckIcon, CircleDashedIcon, MessageSquareTextIcon, ScanSearchIcon, FileTextIcon } from "lucide-react";

const ANALYSIS_ROWS = [
  { label: "Problem", status: "Found" },
  { label: "Target users", status: "Found" },
  { label: "Capabilities", status: "Partial" },
  { label: "Success measures", status: "Asked" },
  { label: "Constraints", status: "Asked" },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-b border-line bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-eyebrow text-brand-strong">How it works</p>
          <h2 className="font-heading text-3xl font-semibold text-balance text-navy sm:text-4xl">
            Three steps from rough idea to usable spec.
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            You stay in control of every decision. ReqClarify does the structured thinking around
            what you already know.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3 lg:gap-5">
          <article className="flex flex-col gap-4 rounded-xl border border-line bg-background p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-eyebrow text-brand-strong">Step 01</span>
              <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-surface text-navy">
                <MessageSquareTextIcon className="size-4" />
              </span>
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-navy">Describe the request</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Paste a message, a meeting note, or a rough thought. No template, no forms.
              </p>
            </div>
            <div className="mt-auto rounded-lg border border-line bg-surface/70 p-4 text-sm leading-relaxed text-foreground/85">
              <span className="mb-2 block text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Example
              </span>
              <p>
                “We need a booking system for our hair salon. Clients keep calling to book
                appointments and we lose track of who&apos;s coming in.”
              </p>
            </div>
          </article>

          <article className="flex flex-col gap-4 rounded-xl border border-line bg-background p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-eyebrow text-brand-strong">Step 02</span>
              <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-surface text-navy">
                <ScanSearchIcon className="size-4" />
              </span>
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-navy">Answer what&apos;s missing</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Ten dimensions are checked. Only real gaps become questions — one at a time, skippable.
              </p>
            </div>
            <ul className="mt-auto flex flex-col divide-y divide-line rounded-lg border border-line bg-surface/70 px-4">
              {ANALYSIS_ROWS.map((row) => {
                const found = row.status === "Found";
                const asked = row.status === "Asked";
                return (
                  <li key={row.label} className="flex items-center gap-2.5 py-2.5 text-sm">
                    {found ? (
                      <CheckIcon aria-hidden className="size-4 text-brand" />
                    ) : (
                      <CircleDashedIcon aria-hidden className="size-4 text-muted-foreground" />
                    )}
                    <span className="text-navy">{row.label}</span>
                    <span
                      className={
                        asked
                          ? "ml-auto text-xs font-medium text-brand-strong"
                          : "ml-auto text-xs text-muted-foreground"
                      }
                    >
                      {row.status}
                    </span>
                  </li>
                );
              })}
            </ul>
          </article>

          <article className="flex flex-col gap-4 rounded-xl border border-line bg-background p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="text-eyebrow text-brand-strong">Step 03</span>
              <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-surface text-navy">
                <FileTextIcon className="size-4" />
              </span>
            </div>
            <div>
              <h3 className="font-heading text-lg font-semibold text-navy">Get the structured brief</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Seven sections, numbered requirements, source tags, and an honest list of assumptions.
              </p>
            </div>
            <div className="mt-auto flex flex-col gap-2 rounded-lg border border-line bg-surface/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-navy">FR-01 Booking &amp; scheduling</span>
                <span className="rounded-sm bg-navy px-1.5 py-0.5 text-[11px] font-medium text-background">
                  Must have
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Customers can view availability, choose a time slot, and confirm, reschedule, or
                cancel a booking.
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-sm bg-brand-tint px-1.5 py-0.5 font-medium text-brand-strong">
                  From your input
                </span>
                <span className="rounded-sm border border-dashed border-input px-1.5 py-0.5 font-medium text-muted-foreground">
                  NFR-02 Accessibility · Assumed
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
