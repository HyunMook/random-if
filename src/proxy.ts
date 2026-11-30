import { NextResponse, type NextRequest } from "next/server";
import { idSchema } from "@/lib/schemas";
import { voterCookie } from "@/lib/voter";

export function proxy(request: NextRequest) {
  if (request.method !== "GET") return NextResponse.next();
  if (idSchema.safeParse(request.cookies.get(voterCookie)?.value).success) return NextResponse.next();
  const id = crypto.randomUUID();
  request.cookies.set(voterCookie, id);
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.set(voterCookie, id, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 365 * 86400,
    secure: request.nextUrl.protocol === "https:",
  });
  return response;
}

export const config = { matcher: ["/", "/play/:path*", "/p/:path*", "/feed"] };
