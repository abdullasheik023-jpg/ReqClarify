import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="relative overflow-hidden bg-navy text-background">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-blueprint opacity-50" />
      <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 lg:py-24">
        <p className="text-eyebrow text-brand-tint/75">Start clarifying</p>
        <h2 className="font-heading text-3xl font-semibold text-balance text-background sm:text-4xl lg:text-5xl">
          Bring a rough idea. Leave with a brief.
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-background/70">
          Describe the request in plain language. ReqClarify will show what is missing, ask only
          about the gaps, and hand you a brief you can copy, download, or share.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="secondary" size="lg" className="h-11 px-5 text-[0.95rem]">
            <Link href="/workspace">
              Start a brief
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
          <span className="text-sm text-background/55">Free · no account · nothing to install</span>
        </div>
      </div>
    </section>
  );
}
