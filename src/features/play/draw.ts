import type { Question } from "@/db/schema";

export function draw(question: Question, random = Math.random): string {
  if (question.type === "pick" && question.options?.length) {
    return question.options[Math.floor(random() * question.options.length)];
  }
  const { min, max, step = 1, suffix = "" } = question;
  if (question.type === "range" && min !== undefined && max !== undefined && min <= max) {
    const count = Math.floor((max - min) / step) + 1;
    return `${min + Math.floor(random() * count) * step}${suffix}`;
  }
  throw new Error("추첨할 항목이 없습니다.");
}

export function reelItems(question: Question): string[] {
  return question.type === "pick" ? [...(question.options ?? [])] :
    Array.from({ length: 8 }, () => draw(question));
}

export function randomNickname() {
  const choose = (options: string[]) => draw({ label: "", type: "pick", options });
  return choose(["수줍은", "들뜬", "용감한", "엉뚱한"]) + choose(["펭귄", "감자", "수달", "고양이"]);
}
