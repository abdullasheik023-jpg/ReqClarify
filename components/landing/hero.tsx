import Link from "next/link";
import { ArrowDownIcon, ArrowRightIcon, CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroComposer } from "./hero-composer";

const TRUST_POINTS = ["No account needed", "No AI model connected", "Copy or download as Markdown"];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-surface">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-ruled opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]"
      />
      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14 lg:py-20">
        <div className="flex flex-col items-start">
          <p className="text-eyebrow text-brand-strong">Requirement clarification</p>
          <h1 className="mt-4 max-w-xl font-heading text-4xl leading-[1.06] font-semibold text-balance text-navy sm:text-5xl lg:text-[3.3rem]">
            Turn a vague request into a brief your team can build.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            ReqClarify reads a rough project idea, shows you what is missing, asks a few focused
            questions, and assembles a structured project brief — with every requirement traced back
            to what you said.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-11 px-5 text-[0.95rem]">
              <Link href="/workspace">
                Start a brief
                <ArrowRightIcon data-icon="inline-end" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-11 px-5 text-[0.95rem]">
              <a href="#how-it-works">
                See how it works
                <ArrowDownIcon data-icon="inline-end" />
              </a>
            </Button>
          </div>
          <ul className="mt-8 flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <CheckIcon aria-hidden className="size-4 text-brand" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <HeroComposer />
      </div>
    </section>
  );
}
