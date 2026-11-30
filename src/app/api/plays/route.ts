import { db } from "@/db";
import { formats, plays } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getFeed } from "@/features/feed/data";
import { InputError, limit, respond } from "@/lib/api";
import { feedSchema, matchesFormat, playSchema } from "@/lib/schemas";

export function GET(request: Request) {
  return respond(async () => {
    const query = feedSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!query.success) throw new InputError("피드 조건을 확인해 주세요.");
    return getFeed(query.data);
  });
}

export function POST(request: Request) {
  return respond(async () => {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
    limit("save:" + ip, 5, 60_000);
    const payload = playSchema.safeParse(await request.json().catch(() => null));
    if (!payload.success) throw new InputError("닉네임과 모든 단계의 멘트를 확인해 주세요.");
    const [format] = await db.select({ questions: formats.questions }).from(formats).where(eq(formats.id, payload.data.formatId));
    if (!format) throw new InputError("포맷을 찾을 수 없어요.", 404);
    if (!matchesFormat(payload.data.steps, format.questions)) throw new InputError("포맷의 질문 순서와 개수를 확인해 주세요.");
    const [play] = await db.insert(plays).values(payload.data).returning({ id: plays.id });
    return play;
  }, 201);
}
