import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { HomeStudio } from "@/features/play/HomeStudio";
import { Cards } from "@/features/feed/Cards";
import { getFeed } from "@/features/feed/data";
import { getFormats } from "@/lib/formats";

async function Studio() {
  return <HomeStudio formats={await getFormats()} />;
}

async function Popular() {
  await connection();
  return <Cards items={(await getFeed({ sort: "top" }, 3)).items} />;
}

export default function Home() {
  return <main className="mx-auto w-full max-w-5xl space-y-9 px-4 py-6 sm:py-9">
    <Suspense fallback={<p>스튜디오를 여는 중…</p>}><Studio /></Suspense>
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">좋아요 TOP 3</h2>
        <Link className="font-bold underline" href="/feed">플레이 피드 보기</Link>
      </div>
      <Suspense fallback={<p>인기 플레이를 불러오는 중…</p>}><Popular /></Suspense>
    </section>
  </main>;
}
