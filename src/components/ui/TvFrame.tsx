import type { ReactNode } from "react";

interface TvFrameProps {
  children: ReactNode;
  /** 좌상단 채널 라벨 (예: 포맷명) */
  channel?: string;
  /** 우상단 진행 표시 (예: "3 / 6") */
  progress?: string;
  live?: boolean;
  className?: string;
}

/** 방송 화면 프레임. 플레이/재생 화면의 메인 무대 */
export function TvFrame({ children, channel, progress, live = true, className = "" }: TvFrameProps) {
  return (
    <section className={`tv-screen text-white ${className}`}>
      <header className="relative z-10 flex items-center justify-between gap-2 px-4 pt-4 text-xs font-bold">
        <div className="flex items-center gap-2">
          {live && (
            <span className="flex items-center gap-1 rounded-md bg-cap-red px-2 py-0.5 tracking-widest">
              <span className="animate-live size-1.5 rounded-full bg-white" />
              LIVE
            </span>
          )}
          {channel && (
            <span className="rounded-md bg-white/10 px-2 py-0.5 text-white/80">{channel}</span>
          )}
        </div>
        {progress && <span className="font-display text-sm text-cap-yellow">{progress}</span>}
      </header>
      <div className="relative z-10 flex min-h-[22rem] flex-col items-center justify-center gap-6 px-5 pb-6 pt-2 text-center">
        {children}
      </div>
    </section>
  );
}
