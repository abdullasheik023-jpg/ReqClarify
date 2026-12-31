import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

const PRODUCT_LINKS = [
  { href: "/workspace", label: "Workspace" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#brief", label: "Inside the brief" },
  { href: "/#engine", label: "Engine & AI seam" },
];

const BUILD_FACTS = [
  "Rule-based engine v2",
  "No AI model connected",
  "No account required",
  "Briefs travel in the report link",
];

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto bg-navy-deep text-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <BrandMark inverted />
          <p className="max-w-sm text-sm leading-relaxed text-background/65">
            Turn a rough project request into a structured brief — and see exactly what was missing.
          </p>
        </div>
        <div>
          <p className="text-eyebrow text-background/45">Product</p>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm text-background/75">
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-background">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-eyebrow text-background/45">This build</p>
          <ul className="mt-4 flex flex-col gap-2.5 text-sm text-background/75">
            {BUILD_FACTS.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-background/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-background/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 ReqClarify. Built for clearer requirements.</p>
          <p>Deterministic rules, readable outputs.</p>
        </div>
      </div>
    </footer>
  );
}
