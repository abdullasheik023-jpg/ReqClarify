export function normalizeInput(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, " - ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

export function countWords(text: string): number {
  const matches = text.trim().match(/[A-Za-z0-9][A-Za-z0-9'’\-]*/g);
  return matches ? matches.length : 0;
}

export interface TextMatch {
  term: string;
  index: number;
}

/** Finds the earliest match across patterns. Patterns are expected to be non-global. */
export function findFirst(patterns: RegExp[], text: string): TextMatch | null {
  let best: TextMatch | null = null;
  for (const pattern of patterns) {
    pattern.lastIndex = 0;
    const match = pattern.exec(text);
    if (match && (best === null || match.index < best.index)) {
      best = { term: match[0], index: match.index };
    }
  }
  return best;
}

export function findAll(patterns: RegExp[], text: string): TextMatch[] {
  const seen = new Set<string>();
  const matches: TextMatch[] = [];
  for (const pattern of patterns) {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
    const global = new RegExp(pattern.source, flags);
    let match: RegExpExecArray | null;
    while ((match = global.exec(text)) !== null) {
      const key = match[0].toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        matches.push({ term: match[0], index: match.index });
      }
      if (match.index === global.lastIndex) global.lastIndex += 1;
    }
  }
  return matches.sort((a, b) => a.index - b.index);
}

export function splitSentences(text: string): { text: string; start: number; end: number }[] {
  const result: { text: string; start: number; end: number }[] = [];
  const pattern = /[^.!?\n]+[.!?]*/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    const raw = match[0];
    const trimmed = raw.trim();
    if (trimmed.length === 0) continue;
    const leading = raw.length - raw.trimStart().length;
    const start = match.index + leading;
    result.push({ text: trimmed, start, end: start + trimmed.length });
  }
  return result;
}

/** Returns the sentence around an index, trimmed to a readable excerpt. */
export function excerptAt(text: string, index: number, maxLength = 150): string {
  const sentences = splitSentences(text);
  const sentence = sentences.find((s) => index >= s.start && index <= s.end) ?? sentences[sentences.length - 1];
  if (!sentence) return text.slice(0, maxLength);
  const value = sentence.text.replace(/\s+/g, " ").trim();
  return value.length > maxLength ? `${value.slice(0, maxLength - 1).trimEnd()}…` : value;
}

export function excerptAround(text: string, index: number, length: number, radius = 70): string {
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + length + radius);
  const slice = text.slice(start, end).replace(/\s+/g, " ").trim();
  return `${start > 0 ? "…" : ""}${slice}${end < text.length ? "…" : ""}`;
}

export function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function lowerFirst(value: string): string {
  if (!value) return value;
  return value.charAt(0).toLowerCase() + value.slice(1);
}

export function withArticle(noun: string): string {
  return /^[aeiou]/i.test(noun.trim()) ? `an ${noun}` : `a ${noun}`;
}

export function joinList(items: string[], conjunction = "and"): string {
  const clean = items.filter((item) => item.trim().length > 0);
  if (clean.length === 0) return "";
  if (clean.length === 1) return clean[0];
  if (clean.length === 2) return `${clean[0]} ${conjunction} ${clean[1]}`;
  return `${clean.slice(0, -1).join(", ")}, ${conjunction} ${clean[clean.length - 1]}`;
}

export function ensurePeriod(sentence: string): string {
  const trimmed = sentence.trim();
  if (trimmed.length === 0) return trimmed;
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Wraps an excerpt in quotes, normalising any trailing punctuation to a single full stop. */
export function quoteExcerpt(value: string): string {
  return `“${value.trim().replace(/[.!?]+$/, "")}.”`;
}

export function ensureSentence(value: string): string {
  return ensurePeriod(capitalize(value.trim()));
}

export function truncate(value: string, maxLength: number): string {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1).trimEnd()}…`;
}
