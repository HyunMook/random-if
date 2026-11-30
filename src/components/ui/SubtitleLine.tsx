import { Fragment } from "react";

interface SubtitleLineProps {
  /** 이미 마스킹된 텍스트. '*' 연속 구간은 삐- 처리로 표시됨 */
  text: string;
  speaker?: string;
  className?: string;
}

/** 화면 하단 자막바. 플레이어 멘트 표시용 */
export function SubtitleLine({ text, speaker, className = "" }: SubtitleLineProps) {
  const parts = text.split(/(\*+)/);
  return (
    <p className={`caption caption-white text-2xl sm:text-3xl ${className}`}>
      {speaker && <span className="caption-sky mr-2">{speaker}:</span>}
      {parts.map((part, i) =>
        /^\*+$/.test(part) ? (
          <span key={i} className="bleep" aria-label="삐-">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </p>
  );
}
