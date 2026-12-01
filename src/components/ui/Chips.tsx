import { resultLabel } from "@/lib/resultLabel";

interface NextQuestionChipProps {
  label: string;
}

/** "NEXT ▶ 나이" 다음 질문 미리보기 */
export function NextQuestionChip({ label }: NextQuestionChipProps) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/20 bg-white/5 px-3 py-1 text-sm font-bold text-white/80">
      <span className="font-display text-cap-pink">NEXT ▶</span>
      {label}
    </span>
  );
}

interface StatChipProps {
  question: string;
  result: string;
}

/** 피드 카드용 "나이 88세" 요약 칩 */
export function StatChip({ question, result }: StatChipProps) {
  return (
    <span className="inline-flex items-baseline gap-1 rounded-lg border-2 border-ink bg-paper-2 px-2 py-0.5 text-sm">
      <span className="text-ink/60">{question}</span>
      <b className="font-display">{resultLabel(question, result)}</b>
    </span>
  );
}
