import { sql } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/db";
import { InputError, limit, requestIp, requireSameOrigin, respond } from "@/lib/api";
import { idSchema } from "@/lib/schemas";
import { voterCookie } from "@/lib/voter";

export function POST(request: NextRequest, context: RouteContext<"/api/plays/[id]/like">) {
  return respond(async () => {
    requireSameOrigin(request);
    const voter = idSchema.safeParse(request.cookies.get(voterCookie)?.value);
    if (!voter.success) throw new InputError("쿠키를 허용한 후 다시 시도해 주세요.", 401);
    const play = idSchema.safeParse((await context.params).id);
    if (!play.success) throw new InputError("올바르지 않은 플레이 주소예요.");
    limit("like-ip:" + requestIp(request), 30, 60_000);
    limit("like:" + voter.data, 1, 1000);

    // Lock first so concurrent toggles read the previous commit in the next statement.
    const [, change] = await db.batch([
      db.execute(sql`select id from plays where id = ${play.data} for update`),
      db.execute(sql`with removed as (
        delete from likes where play_id = ${play.data} and voter_id = ${voter.data} returning 1
      ), added as (
        insert into likes (play_id, voter_id)
        select id, ${voter.data} from plays where id = ${play.data} and not exists (select 1 from removed)
        returning 1
      )
      update plays set like_count = like_count + (select count(*) from added) - (select count(*) from removed)
      where id = ${play.data} returning like_count as "likeCount", exists(select 1 from added) as liked`),
    ]);
    if (!change.rows.length) throw new InputError("플레이를 찾을 수 없어요.", 404);
    return change.rows[0];
  });
}
