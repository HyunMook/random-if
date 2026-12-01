import { expect, it } from "vitest";
import { cursorSchema, feedSchema, matchesFormat, playSchema } from "./schemas";

const step = { question: "나이", result: "88세", line: "반가워요" };
const play = { formatId: "blind-date", nickname: "수달", steps: [step] };
it("완성된 플레이와 입력 범위를 검증한다", () => {
  expect(playSchema.parse(play)).toEqual(play);
  expect(playSchema.safeParse({ ...play, steps: [{ ...step, line: "" }] }).success).toBe(true);
  for (const changes of [{ formatId: "../" }, { nickname: " " }, { nickname: "가".repeat(13) },
    { steps: [] }, { steps: [{ ...step, result: "" }] }, { steps: [{ ...step, line: " " }] },
    { steps: [{ ...step, line: "가".repeat(121) }] }]) {
    expect(playSchema.safeParse({ ...play, ...changes }).success).toBe(false);
  }
});
it("질문의 개수와 순서를 확인한다", () => {
  const questions = [{ label: "나이", type: "pick" as const }];
  expect(matchesFormat([step], questions)).toBe(true);
  expect(matchesFormat([], questions)).toBe(false);
  expect(matchesFormat([{ question: "직업" }], questions)).toBe(false);
});
it("피드 옵션과 커서를 검증한다", () => {
  expect(feedSchema.parse({})).toEqual({ sort: "top" });
  expect(feedSchema.safeParse({ sort: "hot" }).success).toBe(false);
  expect(feedSchema.safeParse({ sort: "new", format: "", cursor: "abc" }).success).toBe(true);
  const cursor = { sort: "top", format: "", likes: 0, time: "2026-01-01T00:00:00.123456Z",
    id: "bc64ac44-6e45-4920-874a-4d4d65bc8e66" };
  expect(cursorSchema.parse(cursor)).toEqual(cursor);
  expect(cursorSchema.safeParse({ ...cursor, likes: -1 }).success).toBe(false);
});
