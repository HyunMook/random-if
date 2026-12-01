import { expect, it } from "vitest";
import { draw, randomNickname, reelItems } from "./draw";
import { resultLabel } from "@/lib/resultLabel";

const pick = { label: "직업", type: "pick" as const, options: ["탐정", "요리사"] };
const range = { label: "나이", type: "range" as const, min: 20, max: 99, suffix: "세" };

it("희망 연봉은 100만 원 간격으로 뽑고 억과 만 단위로 표시한다", () => {
  const salary = { ...range, label: "희망 연봉", min: 3000, max: 15000, step: 100, suffix: "만 원" };
  for (let i = 0; i < 121; i++) {
    expect(draw(salary, () => (i + 0.5) / 121)).toBe(`${3000 + i * 100}만 원`);
  }
  for (const [raw, label] of [["9900", "9,900만 원"], ["10000", "1억 원"],
    ["12300", "1억 2,300만 원"], ["12345", "1억 2,345만 원"]]) {
    expect(resultLabel(salary.label, raw + "만 원")).toBe(label);
  }
});

it("옵션과 범위의 양 끝을 포함한다", () => {
  expect(draw(pick, () => 0)).toBe("탐정");
  expect(draw(pick, () => 0.99999)).toBe("요리사");
  expect(draw(range, () => 0)).toBe("20세");
  expect(draw(range, () => 0.99999)).toBe("99세");
  expect(draw({ ...range, suffix: undefined }, () => 0)).toBe("20");
});
it("릴에는 전체 옵션 또는 범위의 숫자 8개가 들어간다", () => {
  expect(reelItems(pick)).toEqual(pick.options);
  const items = reelItems(range);
  expect(items).toHaveLength(8);
  expect(items.every(item => /^[2-9]\d세$/.test(item))).toBe(true);
  expect(randomNickname().length).toBeLessThanOrEqual(12);
});
it("잘못된 질문은 추첨할 수 없다", () => {
  expect(() => draw({ ...range, max: 1 })).toThrow();
  expect(() => draw({ ...pick, options: [] })).toThrow();
  expect(() => draw({ ...range, min: undefined })).toThrow();
  expect(() => draw({ ...range, max: undefined })).toThrow();
});
