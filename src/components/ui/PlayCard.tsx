import type { ReactNode } from "react";
import { StatChip } from "./Chips";
import { SceneEnding } from "./SceneEnding";

interface PlayCardProps {
  href: string;
  formatTitle: string;
  nickname: string;
  steps: { question: string; result: string; line: string; exitLine?: string }[];
  timeAgo: string;
  /** LikeButton을 넣는 슬롯 */
  likeSlot: ReactNode;
}

/** 피드용 플레이 카드 */
export function PlayCard({ href, formatTitle, nickname, steps, timeAgo, likeSlot }: PlayCardProps) {
  const responses = steps.filter(step => step.line.trim());
  const renderResponse = (step: PlayCardProps["steps"][number]) => (
    <li key={step.question} className="space-y-1">
      <StatChip question={step.question} result={step.result} />
      <p className="whitespace-pre-line font-display text-lg leading-snug">“{step.line}”</p>
    </li>
  );
  return (
    <article className="group relative rounded-3xl border-4 border-ink bg-white p-4 shadow-chunk transition-transform hover:-translate-y-1 hover:rotate-[-0.4deg]">
      <div className="mb-2 flex items-center justify-between text-xs font-bold">
        <span className="rounded-md bg-ink px-2 py-0.5 text-cap-yellow">{formatTitle}</span>
        <span className="text-muted">{timeAgo}</span>
      </div>
      {responses.length ? <>
        <ol className="space-y-3">{responses.slice(0, 2).map(renderResponse)}</ol>
        {responses.length > 2 && <details className="mt-3">
          <summary className="cursor-pointer text-sm font-bold">남은 멘트 {responses.length - 2}개</summary>
          <ol start={3} className="mt-3 space-y-3">{responses.slice(2).map(renderResponse)}</ol>
        </details>}
      </> : <div className="flex flex-wrap gap-1.5">
        {steps.map(step => <StatChip key={step.question} question={step.question} result={step.result} />)}
      </div>}
      <SceneEnding formatTitle={formatTitle} line={steps.at(-1)?.exitLine} />
      <a href={href} className="mt-3 inline-block text-sm font-bold underline"
        aria-label={`${nickname}의 ${formatTitle} 장면 재생`}>장면 재생</a>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm font-bold">@{nickname}</span>
        <div className="relative z-10">{likeSlot}</div>
      </div>
    </article>
  );
}
