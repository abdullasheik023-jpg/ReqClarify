import type { Attribution, Specificity } from "@/lib/engine/schemas";

export const SOURCE_LABELS: Record<Attribution, string> = {
  input: "From your input",
  answer: "From your answer",
  inferred: "Inferred by engine",
  assumed: "Assumed",
  unspecified: "Not specified",
};

export const SPECIFICITY_LABELS: Record<Specificity, string> = {
  vague: "Vague request",
  partial: "Partly specified",
  detailed: "Detailed request",
};

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "reqclarify-brief";
}

/** Keeps only distinctive words so a brief title becomes a clean, meaningful filename stem. */
export function reportFileStem(title: string): string {
  const stop = new Set(["system", "platform", "application", "app", "project", "brief", "the", "a", "an", "for", "and", "of"]);
  const words = title
    .split(/[^A-Za-z0-9]+/)
    .filter((word) => word.length > 0 && !stop.has(word.toLowerCase()))
    .slice(0, 8)
    .map((word) =>
      word === word.toUpperCase() && word.length > 1
        ? word
        : `${word.charAt(0).toUpperCase()}${word.slice(1).toLowerCase()}`,
    );
  return words.length > 0 ? words.join("_") : "Project";
}
