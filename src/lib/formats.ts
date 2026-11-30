import { cacheLife } from "next/cache";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { formats } from "@/db/schema";

export async function getFormats() {
  "use cache";
  cacheLife("hours");
  return db.select({ id: formats.id, title: formats.title, description: formats.description,
    questions: formats.questions }).from(formats).orderBy(asc(formats.id));
}

export type Format = Awaited<ReturnType<typeof getFormats>>[number];
