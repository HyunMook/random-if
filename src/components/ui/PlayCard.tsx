import type { ReactNode } from "react";
import { StatChip } from "./Chips";

interface PlayCardProps {
  href: string;
  formatTitle: string;
  nickname: string;
  /** 첫 멘트 (마스킹 적용된 상태) */
  headline: string;
  steps: { question: string; result: string }[];
  timeAgo: string;
  /** LikeButton을 넣는 슬롯 */
  likeSlot: ReactNode;
}

/** 피드용 플레이 카드 */
export function PlayCard({ href, formatTitle, nickname, headline, steps, timeAgo, likeSlot }: PlayCardProps) {
  return (
    <article className="group relative rounded-3xl border-4 border-ink bg-white p-4 shadow-chunk transition-transform hover:-translate-y-1 hover:rotate-[-0.4deg]">
      <div className="mb-2 flex items-center justify-between text-xs font-bold">
        <span className="rounded-md bg-ink px-2 py-0.5 text-cap-yellow">{formatTitle}</span>
        <span className="text-muted">{timeAgo}</span>
      </div>
      <a href={href} className="block after:absolute after:inset-0 after:content-['']">
        <p className="font-display line-clamp-2 text-xl leading-snug">“{headline}”</p>
      </a>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {steps.slice(0, 4).map((s) => (
          <StatChip key={s.question} question={s.question} result={s.result} />
        ))}
        {steps.length > 4 && <span className="self-center text-sm text-muted">+{steps.length - 4}</span>}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm font-bold">@{nickname}</span>
        <div className="relative z-10">{likeSlot}</div>
      </div>
    </article>
  );
}
