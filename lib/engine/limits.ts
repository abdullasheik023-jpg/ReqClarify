export const LIMITS = {
  inputMin: 20,
  inputMax: 2000,
  otherMax: 280,
  questionTextMax: 600,
  maxQuestions: 7,
  maxFollowUps: 2,
  maxOpenQuestions: 10,
  maxEncodedBrief: 120_000,
} as const;

export function getInputError(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return "Describe your project first — even a rough sentence works.";
  }
  if (trimmed.length < LIMITS.inputMin) {
    const remaining = LIMITS.inputMin - trimmed.length;
    return `Add a little more detail — at least ${LIMITS.inputMin} characters (${remaining} to go).`;
  }
  if (value.length > LIMITS.inputMax) {
    return `Keep it under ${LIMITS.inputMax} characters — ${value.length - LIMITS.inputMax} over the limit.`;
  }
  return null;
}
