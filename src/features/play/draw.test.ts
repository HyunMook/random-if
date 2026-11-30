import { expect, it } from "vitest";
import { draw, randomNickname, reelItems } from "./draw";

const pick = { label: "직업", type: "pick" as const, options: ["탐정", "요리사"] };
const range = { label: "나이", type: "range" as const, min: 20, max: 99, suffix: "세" };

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
