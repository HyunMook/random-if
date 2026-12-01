import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Caption } from "@/components/ui";
import { Cards } from "@/features/feed/Cards";
import { getFeed } from "@/features/feed/data";
import { getFormats } from "@/lib/formats";
import { feedSchema, type FeedQuery } from "@/lib/schemas";
import { InputError } from "@/lib/api";

function href(query: FeedQuery) {
  const params = new URLSearchParams({ sort: query.sort });
  if (query.format) params.set("format", query.format);
  if (query.cursor) params.set("cursor", query.cursor);
  return "/feed?" + params;
}

function Filter({ active, url, children }: { active: boolean; url: string; children: React.ReactNode }) {
  return <Link href={url} aria-current={active ? "page" : undefined}
    className={`rounded-full border-2 border-ink px-4 py-1.5 font-bold ${active ? "bg-ink text-paper" : "bg-paper"}`}>
    {children}
  </Link>;
}

async function Listings({ searchParams }: PageProps<"/feed">) {
  await connection();
  const parsed = feedSchema.safeParse(await searchParams);
  if (!parsed.success) return <Link href="/feed">잘못된 조건이에요. 전체 피드로 돌아가기</Link>;
  const query = parsed.data;
  const formats = await getFormats();
  let page;
  try { page = await getFeed(query); }
  catch (error) {
    if (error instanceof InputError) return <Link href="/feed">{error.message} 전체 피드로</Link>;
    throw error;
  }
  return <>
    <nav aria-label="정렬" className="flex gap-2">
      {(["top", "new"] as const).map(sort => <Filter key={sort} active={query.sort === sort}
        url={href({ format: query.format, sort })}>{sort === "top" ? "좋아요 랭킹" : "최신순"}</Filter>)}
    </nav>
    <nav aria-label="포맷 필터" className="flex flex-wrap gap-2">
      {[{ id: "", title: "전체" }, ...formats].map(f => <Filter key={f.id} active={(query.format ?? "") === f.id}
        url={href({ sort: query.sort, format: f.id })}>{f.title}</Filter>)}
    </nav>
    <Cards items={page.items} />
    {page.nextCursor && <Link className="inline-block rounded-xl border-2 border-ink bg-paper-2 px-5 py-2 font-bold"
      href={href({ ...query, cursor: page.nextCursor })}>더 보기 →</Link>}
  </>;
}

export default function Page(props: PageProps<"/feed">) {
  return <main className="mx-auto w-full max-w-5xl space-y-5 px-4 py-8">
    <Caption as="h1" size="lg">플레이 피드</Caption>
    <Suspense fallback={<p>방송을 불러오는 중…</p>}><Listings {...props} /></Suspense>
  </main>;
}
