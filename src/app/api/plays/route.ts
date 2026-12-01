import { db } from "@/db";
import { formats, plays, type Question } from "@/db/schema";
import { eq } from "drizzle-orm";
import { formatQuestions } from "@/db/formatQuestions";
import { getFeed } from "@/features/feed/data";
import { InputError, limit, requestIp, requireSameOrigin, respond } from "@/lib/api";
import { feedSchema, matchesRecording, playSchema } from "@/lib/schemas";

export function GET(request: Request) {
  return respond(async () => {
    const query = feedSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!query.success) throw new InputError("피드 조건을 확인해 주세요.");
    return getFeed(query.data);
  });
}

function validResult(result: string, question: Question) {
  if (question.type === "pick") return question.options?.includes(result) === true;
  const { min, max, suffix = "" } = question;
  const value = Number(result.slice(0, result.length - suffix.length));
  return min !== undefined && max !== undefined && Number.isSafeInteger(value)
    && value >= min && value <= max && (value - min) % (question.step ?? 1) === 0 && result === `${value}${suffix}`;
}

export function POST(request: Request) {
  return respond(async () => {
    requireSameOrigin(request);
    limit("save:" + requestIp(request), 5, 60_000);
    const payload = playSchema.safeParse(await request.json().catch(() => null));
    if (!payload.success) throw new InputError("닉네임과 모든 단계의 멘트를 확인해 주세요.");
    const [format] = await db.select({ questions: formatQuestions(true) }).from(formats).where(eq(formats.id, payload.data.formatId));
    if (!format) throw new InputError("포맷을 찾을 수 없어요.", 404);
    if (!matchesRecording(payload.data.steps, format.questions)) throw new InputError("포맷의 질문 순서와 개수를 확인해 주세요.");
    if (!payload.data.steps.every((step, i) => validResult(step.result, format.questions[i]))) {
      throw new InputError("포맷의 추첨 결과를 확인해 주세요.");
    }
    const [play] = await db.insert(plays).values(payload.data).returning({ id: plays.id });
    return play;
  }, 201);
}
