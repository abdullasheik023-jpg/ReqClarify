import { z } from "zod";
import { answersSchema, clarificationPlanSchema } from "@/lib/engine/schemas";

const DRAFT_KEY = "reqclarify:draft:v1";
const HANDOFF_KEY = "reqclarify:handoff:v1";

const draftSchema = z.object({
  input: z.string(),
  plan: clarificationPlanSchema,
  answers: answersSchema,
  index: z.number().int().min(0),
});

export type WorkspaceDraft = z.infer<typeof draftSchema>;

function storage(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function saveDraft(draft: WorkspaceDraft): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be full or blocked; a draft is a convenience, not a requirement.
  }
}

export function readDraft(): WorkspaceDraft | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = draftSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      store.removeItem(DRAFT_KEY);
      return null;
    }
    const maxIndex = Math.max(parsed.data.plan.questions.length - 1, 0);
    return { ...parsed.data, index: Math.min(parsed.data.index, maxIndex) };
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  const store = storage();
  if (!store) return;
  try {
    store.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

/** Passes a request typed on the landing page into the workspace. */
export function saveHandoff(input: string): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(HANDOFF_KEY, JSON.stringify({ input }));
  } catch {
    // ignore
  }
}

export function takeHandoff(): string | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(HANDOFF_KEY);
    store.removeItem(HANDOFF_KEY);
    if (!raw) return null;
    const parsed = z.object({ input: z.string() }).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.input : null;
  } catch {
    return null;
  }
}
