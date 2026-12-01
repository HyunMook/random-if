import { afterEach, expect, it, vi } from "vitest";
import { freshDraft, persistDraft, restoreDraft } from "./draft";
import type { Question } from "@/db/schema";

afterEach(() => vi.unstubAllGlobals());

it("선택지가 비활성화돼도 진행 중인 판의 결과와 멘트를 복원한다", () => {
  const store = new Map<string, string>();
  vi.stubGlobal("sessionStorage", {
    setItem: (key: string, value: string) => store.set(key, value),
    getItem: (key: string) => store.get(key),
  });
  const before: Question[] = [{ type: "pick", label: "직업", options: ["교사", "배우"] }];
  const draft = { ...freshDraft(), stage: "step" as const, result: "배우", line: "어떤 작품에 나오셨어요?" };
  persistDraft("play", before, draft);
  expect(restoreDraft("play", [{ ...before[0], key: "occupation", options: ["교사"] }])).toEqual(draft);
  expect(restoreDraft("play", [{ ...before[0], label: "국적" }]).stage).toBe("intro");
});
