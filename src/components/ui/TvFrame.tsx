import type { ReactNode } from "react";

interface TvFrameProps {
  children: ReactNode;
  /** 좌상단 채널 라벨 (예: 포맷명) */
  channel?: string;
  /** 우상단 진행 표시 (예: "3 / 6") */
  progress?: string;
  live?: boolean;
  /**
   * 하단 고정 액션 영역. 주요 버튼(돌려!/다음/저장)을 항상 같은 자리에 두기 위해 사용.
   * 지정하면 프레임 높이가 고정되고 본문은 그 안에서 스크롤된다.
   */
  footer?: ReactNode;
  className?: string;
}

/** 방송 화면 프레임. 플레이/재생 화면의 메인 무대 */
export function TvFrame({ children, channel, progress, live = true, footer, className = "" }: TvFrameProps) {
  const fixed = footer !== undefined;
  return (
    <section
      className={`tv-screen flex flex-col text-white ${fixed ? "play-viewport" : ""} ${className}`}
    >
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 px-4 pt-4 text-xs font-bold">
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
      <div
        className={`relative z-10 flex flex-col items-center gap-6 px-5 pt-2 text-center ${
          fixed ? "min-h-0 flex-1 justify-center-safe overflow-y-auto pb-4 [scrollbar-gutter:stable_both-edges] [&>*]:shrink-0" : "min-h-[22rem] justify-center pb-6"
        }`}
      >
        {children}
      </div>
      {fixed && (
        <footer className="relative z-10 flex shrink-0 flex-col items-center gap-2 border-t-2 border-white/10 bg-ink/60 px-5 py-4">
          {footer}
        </footer>
      )}
    </section>
  );
}
