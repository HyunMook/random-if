import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getPlay } from "@/features/feed/data";
import { Replay } from "@/features/replay/Replay";
import { getFormats } from "@/lib/formats";

export async function generateMetadata({ params }: PageProps<"/p/[playId]">): Promise<Metadata> {
  const play = await getPlay((await params).playId);
  if (!play) return { title: "플레이를 찾을 수 없어요" };
  const title = play.formatTitle + " | " + play.steps.slice(0, 3).map(s => s.result).join(" ");
  const description = play.steps[0].line;
  return { title, description, openGraph: { type: "website", title, description } };
}

async function RecordingView({ params }: PageProps<"/p/[playId]">) {
  await connection();
  const [play, formats] = await Promise.all([getPlay((await params).playId), getFormats()]);
  if (!play) notFound();
  return <Replay key={play.id} play={play} questions={formats.find(f => f.id === play.formatId)?.questions ?? []} />;
}

export default function Page(props: PageProps<"/p/[playId]">) {
  return <main className="mx-auto w-full max-w-md px-4 py-8">
    <Suspense fallback={<p>방송을 불러오는 중…</p>}><RecordingView {...props} /></Suspense>
  </main>;
}
