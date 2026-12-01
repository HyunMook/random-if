import { connection } from "next/server";
import { formatQuestions } from "@/db/formatQuestions";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { formats } from "@/db/schema";

export async function getFormats() {
  await connection();
  const rows = await db.select({ id: formats.id, title: formats.title, description: formats.description,
    questions: formatQuestions() }).from(formats).orderBy(asc(formats.id));
  return rows.filter(row => row.questions.length && row.questions.every(q => q.type !== "pick" || q.options?.length));
}

export type Format = Awaited<ReturnType<typeof getFormats>>[number];
