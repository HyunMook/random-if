import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error("DATABASE_URL이 설정되지 않았습니다");
}

export const db = drizzle(neon(url), { schema });
export { schema };
