import { and, desc, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { formats, plays, likes } from "@/db/schema";
import { InputError } from "@/lib/api";
import { maskProfanity } from "@/lib/profanity";
import { cursorSchema, idSchema, type FeedQuery } from "@/lib/schemas";
import { voterCookie } from "@/lib/voter";

async function selection() {
  const voter = (await cookies()).get(voterCookie)?.value ?? "";
  return db.select({
    id: plays.id, formatId: plays.formatId, formatTitle: formats.title, steps: plays.steps,
    nickname: plays.nickname, likeCount: plays.likeCount, createdAt: plays.createdAt,
    time: sql<string>`to_char(${plays.createdAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')`.as("cursor_time"),
    liked: sql<boolean>`exists (select 1 from ${likes} where ${likes.playId} = ${plays.id} and ${likes.voterId} = ${voter})`.as("viewer_liked"),
  }).from(plays).innerJoin(formats, eq(plays.formatId, formats.id)).$dynamic().as("entry");
}

type Entry = typeof plays.$inferSelect;
function masked<T extends Pick<Entry, "nickname" | "steps">>(row: T) {
  return { ...row, nickname: maskProfanity(row.nickname), steps: row.steps.map(step => ({
    ...(step.exitLine !== undefined && { exitLine: maskProfanity(step.exitLine) }),
    question: maskProfanity(step.question), result: maskProfanity(step.result), line: maskProfanity(step.line),
  })) };
}

export const getPlay = cache(async (id: string) => {
  if (!idSchema.safeParse(id).success) return null;
  const entry = await selection();
  const [row] = await db.select().from(entry).where(eq(entry.id, id)).limit(1);
  return row ? masked(row) : null;
});
export type Recording = NonNullable<Awaited<ReturnType<typeof getPlay>>>;

function decodeCursor(query: FeedQuery) {
  if (!query.cursor) return null;
  try {
    const cursor = cursorSchema.parse(JSON.parse(Buffer.from(query.cursor, "base64url").toString()));
    if (cursor.sort === query.sort && cursor.format === (query.format ?? "")) return cursor;
  } catch { /* Invalid cursors all produce the same response. */ }
  throw new InputError("페이지 위치가 올바르지 않아요. 피드를 처음부터 열어 주세요.");
}

export async function getFeed(query: FeedQuery, size = 20) {
  const cursor = decodeCursor(query);
  const entry = await selection();
  const byTime = [desc(entry.createdAt), desc(entry.id)];
  const order = query.sort === "top" ? [desc(entry.likeCount), ...byTime] : byTime;
  const after = cursor && (query.sort === "top"
    ? sql`(${entry.likeCount}, ${entry.createdAt}, ${entry.id}) < (${cursor.likes}, ${cursor.time}::timestamptz, ${cursor.id}::uuid)`
    : sql`(${entry.createdAt}, ${entry.id}) < (${cursor.time}::timestamptz, ${cursor.id}::uuid)`);
  const rows = await db.select().from(entry).where(and(
    query.format ? eq(entry.formatId, query.format) : undefined, after ?? undefined,
  )).orderBy(...order).limit(size + 1);
  const items = rows.slice(0, size).map(masked);
  const last = items.at(-1);
  const nextCursor = rows.length > size && last ? Buffer.from(JSON.stringify({
    sort: query.sort, format: query.format ?? "", id: last.id, time: last.time, likes: last.likeCount,
  })).toString("base64url") : null;
  return { items, nextCursor };
}
