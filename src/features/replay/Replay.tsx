"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { Caption, ChunkyButton, SlotReel, SubtitleLine, TvFrame } from "@/components/ui";
import type { Question } from "@/db/schema";
import type { Recording } from "@/features/feed/data";
import { Vote } from "@/features/feed/Vote";
import { usePlayback } from "./usePlayback";
import { resultLabel } from "@/lib/resultLabel";
import { SceneEnding } from "@/components/ui/SceneEnding";

function Share({ title }: { title: string }) {
  const [message, setMessage] = useState("");
  const [manual, setManual] = useState("");
  async function share(copy: boolean) {
    const url = location.href;
    try {
      if (!copy && navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setMessage("링크를 복사했어요.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setManual(url);
      setMessage("아래 링크를 선택해 복사해 주세요.");
    }
  }
  return <div className="space-y-2">
    <div className="flex flex-wrap gap-2">
      <ChunkyButton variant="sky" onClick={() => share(false)}>공유</ChunkyButton>
      <ChunkyButton variant="ghost" onClick={() => share(true)}>링크 복사</ChunkyButton>
    </div>
    <span role="status">{message}</span>
    {manual && <input aria-label="공유 링크" className="w-full" readOnly value={manual} onFocus={e => e.target.select()} />}
  </div>;
}

function Summary({ play }: { play: Recording }) {
  return <section className="space-y-5">
    <TvFrame channel={play.formatTitle} live={false} progress="방송 종료">
      <Caption as="h1" color="pink">오늘의 나는?</Caption>
      <Caption size="md" className="max-w-full [overflow-wrap:anywhere]">{play.steps.map(s => resultLabel(s.question, s.result)).join(" · ")}</Caption>
      <p>@{play.nickname}</p>
    </TvFrame>
    <ol className="space-y-3">{play.steps.map((s, i) => <li key={i} className="rounded-2xl bg-ink-2 p-4">
      <p className="mb-2 font-bold text-cap-yellow">{s.question} · {resultLabel(s.question, s.result)}</p>
      {s.line && <SubtitleLine text={s.line} />}
    </li>)}</ol>
    <Vote id={play.id} liked={play.liked} likeCount={play.likeCount} />
    <Share title={play.formatTitle} />
    <Link href={"/play/" + play.formatId} className="inline-block rounded-2xl border-4 border-ink bg-cap-yellow px-5 py-3 font-display text-xl shadow-chunk">나도 해보기</Link>
  </section>;
}

export function Replay({ play, questions }: { play: Recording; questions: Question[] }) {
  return <SceneReplay play={play} questions={questions} summaryView={<Summary play={play} />} />;
}

export function SceneReplay({ play, questions, summaryView }: {
  play: Pick<Recording, "steps" | "formatTitle" | "nickname">;
  questions: Question[];
  summaryView: ReactNode;
}) {
  const { frame, step, text, paused, settled, restart, skip, toggle } = usePlayback(play.steps, questions);
  const summary = frame.phase === "summary";
  return <div className="space-y-6 [overflow-wrap:anywhere]">
    {summary ? <><SceneEnding formatTitle={play.formatTitle} line={play.steps.at(-1)?.exitLine} />{summaryView}</> :
      <TvFrame live={false} channel={play.formatTitle} progress={`${frame.index + 1} / ${play.steps.length}`}>
        <Caption as="h1" color="sky">{step.question}</Caption>
        {frame.phase === "spin" && <SlotReel question={step.question} items={frame.items} result={step.result} spinning
          paused={paused} durationMs={1200} onSettled={settled} />}
        {["result", "typing", "hold"].includes(frame.phase) && <Caption pop size="lg">{resultLabel(step.question, step.result)}</Caption>}
        {step.line && ["typing", "hold"].includes(frame.phase) && <SubtitleLine speaker={play.nickname} text={text} className="w-full whitespace-pre-wrap" />}
      </TvFrame>}
    <div className="flex flex-wrap gap-2">
      {!summary && <ChunkyButton onClick={toggle}>{paused ? "재생" : "일시정지"}</ChunkyButton>}
      <ChunkyButton variant="ghost" onClick={restart}>다시 재생</ChunkyButton>
      {!summary && <ChunkyButton variant="ghost" onClick={skip}>건너뛰기</ChunkyButton>}
    </div>
  </div>;
}
