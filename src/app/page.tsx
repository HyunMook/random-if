import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Caption, TvFrame } from "@/components/ui";
import { Cards } from "@/features/feed/Cards";
import { getFeed } from "@/features/feed/data";
import { getFormats } from "@/lib/formats";

async function FormatPicker() {
  const formats = await getFormats();
  return <div className="grid gap-4 sm:grid-cols-2">{formats.map((format, i) =>
    <Link key={format.id} href={"/play/" + format.id}
      className="group rounded-3xl border-4 border-ink bg-paper-2 p-5 shadow-chunk transition-transform hover:-translate-y-1">
      <div className="flex items-center justify-between gap-3">
        <Caption as="h2" color={i % 2 ? "sky" : "pink"}>{format.title}</Caption>
        <span className="rounded-full border-2 border-ink bg-paper px-3 py-1 font-display" aria-hidden>▶</span>
      </div>
      <p className="mt-4 font-bold">{format.description}</p>
      <p className="mt-2 text-sm">{format.questions.length}단계</p>
    </Link>)}</div>;
}

async function Popular() {
  await connection();
  return <Cards items={(await getFeed({ sort: "top" }, 3)).items} />;
}

export default function Home() {
  return <main className="mx-auto w-full max-w-5xl space-y-9 px-4 py-6 sm:py-9">
    <TvFrame channel="Random IF">
      <h1 className="space-y-1">
        <Caption as="span" size="lg" color="white" tilt={-3}>만약 내가</Caption><br />
        <Caption as="span" size="xl" tilt={-3}>랜덤</Caption><Caption as="span" size="lg" color="white">이라면?</Caption>
      </h1>
      <p className="font-bold text-paper">슬롯이 정해준 인생으로 즉석 연기!</p>
    </TvFrame>
    <section className="space-y-4">
      <h2 className="font-display text-2xl">포맷 선택</h2>
      <Suspense fallback={<p>포맷을 불러오는 중…</p>}><FormatPicker /></Suspense>
    </section>
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">인기 플레이</h2>
        <Link className="font-bold underline" href="/feed">피드 전체 보기 →</Link>
      </div>
      <Suspense fallback={<p>인기 플레이를 불러오는 중…</p>}><Popular /></Suspense>
    </section>
  </main>;
}
