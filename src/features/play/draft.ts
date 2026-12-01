import { z } from "zod";
import type { Question } from "@/db/schema";
import { stepSchema, matchesFormat, matchesRecording } from "@/lib/schemas";
import { randomNickname } from "./draw";

const draftSchema = z.object({
  stage: z.enum(["intro", "step", "finish"]), steps: z.array(stepSchema),
  result: z.string().min(1).max(80).nullable(), items: z.array(z.string()).max(200),
  spinning: z.boolean(), line: z.string().max(120), nickname: z.string().max(12),
  openingEdited: z.boolean().optional(),
});
export type Draft = z.infer<typeof draftSchema>;

export function freshDraft(): Draft {
  return { stage: "intro", steps: [], result: null, items: [], spinning: false, line: "", nickname: randomNickname() };
}

export function restoreDraft(key: string, questions: Question[]): Draft {
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? "null");
    const draft = draftSchema.parse(stored?.draft);
    const signature = (list: Question[]) => JSON.stringify(list.map(q =>
      [q.label, q.type, q.min, q.max, q.step, q.suffix]));
    if (signature(JSON.parse(stored.questions)) === signature(questions) &&
      matchesFormat(draft.steps, questions.slice(0, draft.steps.length)) &&
      (draft.stage === "finish" ? matchesRecording(draft.steps, questions) : draft.steps.length < questions.length)) {
      return { ...draft, spinning: false };
    }
  } catch { /* Storage is optional, including private browsing. */ }
  return freshDraft();
}

export function persistDraft(key: string, questions: Question[], draft: Draft | null) {
  try {
    if (draft) sessionStorage.setItem(key, JSON.stringify({ questions: JSON.stringify(questions), draft }));
    else sessionStorage.removeItem(key);
  } catch { /* The play can continue in memory. */ }
}
