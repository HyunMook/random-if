import { z } from "zod";
import type { Question } from "@/db/schema";

const required = (max: number) => z.string().min(1).max(max).refine(value => value.trim().length > 0);
export const formatIdSchema = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const idSchema = z.uuid();
const optionalLine = z.union([z.literal(""), required(120)]);
export const stepSchema = z.object({ question: required(80), result: required(80), line: optionalLine, exitLine: z.string().max(120).trim().optional() });
export const playSchema = z.object({
  formatId: formatIdSchema, nickname: required(12), steps: z.array(stepSchema).min(1).max(40),
});

export function matchesFormat(steps: { question: string }[], questions: Question[]) {
  return steps.length === questions.length && steps.every((s, i) => s.question === questions[i].label);
}

export function matchesRecording(steps: z.infer<typeof stepSchema>[], questions: Question[]) {
  const exit = steps.findIndex(step => step.exitLine !== undefined);
  if (exit < 0) return matchesFormat(steps, questions);
  return exit === steps.length - 1 && steps.length < questions.length &&
    matchesFormat(steps, questions.slice(0, steps.length));
}

export const feedSchema = z.object({
  sort: z.enum(["top", "new"]).default("top"),
  format: z.union([formatIdSchema, z.literal("")]).optional(),
  cursor: z.string().min(1).max(1024).optional(),
});
export type FeedQuery = z.infer<typeof feedSchema>;

export const cursorSchema = z.object({
  sort: z.enum(["top", "new"]), format: z.string(), id: idSchema,
  time: z.iso.datetime({ precision: 6 }), likes: z.int().nonnegative(),
});
