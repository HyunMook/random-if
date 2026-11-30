import { count } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { formats } from "@/db/schema";

export async function GET() {
  try {
    const [row] = await db.select({ n: count() }).from(formats);
    return NextResponse.json({ success: true, data: { formats: row.n } });
  } catch {
    return NextResponse.json(
      { success: false, error: "데이터베이스 연결에 실패했습니다" },
      { status: 500 },
    );
  }
}
