import type { Attribution, Specificity } from "@/lib/engine/schemas";

export const SOURCE_LABELS: Record<Attribution, string> = {
  input: "From your input",
  answer: "From your answer",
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
