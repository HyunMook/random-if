import { PlayCard } from "@/components/ui";
import type { Recording } from "./data";
import { Vote } from "./Vote";

function timeAgo(time: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(time)) / 60000));
  if (!minutes) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / 1440)}일 전`;
}

export function Cards({ items }: { items: Recording[] }) {
  if (!items.length) return <p className="rounded-2xl border-2 border-dashed border-ink/40 p-6">아직 방송된 플레이가 없어요.</p>;
  return <div className="grid gap-5 [overflow-wrap:anywhere] sm:grid-cols-2 lg:grid-cols-3">
    {items.map(play => <PlayCard key={play.id} href={"/p/" + play.id} formatTitle={play.formatTitle}
      nickname={play.nickname} headline={play.steps[0].line} steps={play.steps} timeAgo={timeAgo(play.time)}
      likeSlot={<Vote id={play.id} liked={play.liked} likeCount={play.likeCount} />} />)}
  </div>;
}
