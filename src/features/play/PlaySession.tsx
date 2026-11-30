"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Format } from "@/lib/formats";
import type { Question } from "@/db/schema";
import { Caption, ChunkyButton, NextQuestionChip, SlotReel, TvFrame } from "@/components/ui";
import { draw, reelItems } from "./draw";
import { freshDraft, persistDraft, restoreDraft, type Draft } from "./draft";

type Editor = (changes: Partial<Draft>) => void;

/** 마지막 글자 받침 여부 */
function hasBatchim(word: string): boolean {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0;
}
const josa = (word: string) => (hasBatchim(word) ? "은" : "는");
const josaSubject = (word: string) => (hasBatchim(word) ? "이" : "가");
const field = "w-full rounded-xl border-2 border-ink bg-paper px-3 py-2 text-lg text-ink";

interface Action { label: string; onClick: () => void; disabled?: boolean; className?: string }

/** 질문 단계의 하단 고정 버튼: 돌려! → (결과 확정 후) 다음 */
function stepAction(draft: Draft, questions: Question[], edit: Editor): Action {
  const question = questions[draft.steps.length];
  const decided = Boolean(draft.result) && !draft.spinning;
  if (!decided) {
    return {
      label: draft.spinning ? "두구두구…" : "돌려!",
      onClick: () => edit({ result: draw(question), spinning: true }),
      disabled: draft.spinning,
      className: draft.spinning ? "" : "animate-drum",
    };
  }
  const isLast = draft.steps.length + 1 >= questions.length;
  return {
    label: isLast ? "녹화 끝!" : "다음 ▶",
    disabled: !draft.line.trim(),
    onClick: () => {
      if (!draft.result || !draft.line.trim()) return;
      const steps = [...draft.steps, { question: question.label, result: draft.result, line: draft.line }];
      const upcoming = questions[steps.length];
      edit({ steps, stage: upcoming ? "step" : "finish", result: null, items: upcoming ? reelItems(upcoming) : [], line: "" });
    },
  };
}

function QuestionStage({ draft, questions, edit, settled }: {
  draft: Draft; questions: Question[]; edit: Editor; settled: () => void;
}) {
  const index = draft.steps.length;
  const question = questions[index];
  const decided = Boolean(draft.result) && !draft.spinning;
  return <>
    <div className="flex flex-col items-center gap-1">
      <span className="font-display rounded-md bg-cap-pink px-2 py-0.5 text-sm text-white">Q{index + 1}</span>
      <Caption as="h1" color="sky" size={decided ? "md" : "lg"}>{decided ? question.label : `${question.label}${josa(question.label)}?`}</Caption>
    </div>
    {decided ? <>
      <Caption pop size="lg">{draft.result}</Caption>
      <NextQuestionChip label={questions[index + 1]?.label ?? "마지막!"} />
      <label className="grid w-full gap-2 text-left font-bold">나의 멘트
        <textarea className={field} maxLength={120} rows={3} value={draft.line}
          onChange={e => edit({ line: e.target.value })} placeholder="이 설정의 나라면 뭐라고 할까?" />
        <span className="text-right text-xs text-paper">{draft.line.length} / 120</span>
      </label>
    </> : <>
      <SlotReel key={index} items={draft.items} result={draft.result} spinning={draft.spinning} onSettled={settled} />
      {!draft.spinning && <p className="text-sm text-white/60">아래 버튼으로 슬롯을 돌리면 {question.label}{josaSubject(question.label)} 정해져요</p>}
    </>}
  </>;
}

function Restart({ onRestart }: { onRestart: () => void }) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) return <ChunkyButton variant="ghost" onClick={() => setConfirming(true)}>다시하기</ChunkyButton>;
  return <div className="space-y-3 rounded-2xl border-2 border-ink bg-paper-2 p-4" role="group" aria-label="다시하기 확인">
    <p>지금까지 쓴 멘트를 지우고 첫 질문부터 시작할까요?</p>
    <div className="flex flex-wrap gap-2">
      <ChunkyButton variant="ghost" onClick={() => setConfirming(false)}>계속하기</ChunkyButton>
      <ChunkyButton variant="pink" onClick={() => { setConfirming(false); onRestart(); }}>처음부터 시작</ChunkyButton>
    </div>
  </div>;
}

function useSession(format: Format) {
  const key = "rif:play:" + format.id;
  const [draft, setDraft] = useState(() => restoreDraft(key, format.questions));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { persistDraft(key, format.questions, draft); }, [key, format.questions, draft]);
  const edit = useCallback((changes: Partial<Draft>) => setDraft(d => ({ ...d, ...changes })), []);
  const settled = useCallback(() => edit({ spinning: false }), [edit]);
  async function save() {
    if (saving || !draft.nickname.trim()) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/plays", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formatId: format.id, nickname: draft.nickname, steps: draft.steps }) });
      const result = response.ok ? await response.json().catch(() => null) : null;
      if (!result?.success || !result.data?.id) {
        setError("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
        setSaving(false);
        return;
      }
      persistDraft(key, format.questions, null);
      window.location.replace("/p/" + result.data.id);
    } catch (e) {
      setError(e instanceof TypeError ? "네트워크 연결을 확인하고 다시 저장해 주세요." :
        e instanceof Error ? e.message : "저장하지 못했어요.");
      setSaving(false);
    }
  }
  function restart() {
    setError("");
    setDraft({ ...freshDraft(), stage: "step", items: reelItems(format.questions[0]) });
  }
  return { draft, edit, settled, save, saving, error, restart };
}

function StudioSession({ format }: { format: Format }) {
  const { draft, edit, settled, save, saving, error, restart } = useSession(format);
  const total = format.questions.length;
  const action: Action =
    draft.stage === "intro" ? { label: "시작!", onClick: () => edit({ stage: "step", items: reelItems(format.questions[0]) }) }
    : draft.stage === "step" ? stepAction(draft, format.questions, edit)
    : { label: saving ? "저장 중…" : "저장하고 재생하기", onClick: save, disabled: saving || !draft.nickname.trim() };
  const footer = (
    <ChunkyButton size="lg" className={`w-full ${action.className ?? ""}`} onClick={action.onClick} disabled={action.disabled}>
      {action.label}
    </ChunkyButton>
  );
  return <div className="space-y-6">
    <TvFrame channel={format.title} footer={footer}
      progress={draft.stage === "step" ? `${draft.steps.length + 1} / ${total}` : undefined}>
      {draft.stage === "intro" && <>
        <Caption as="h1" size="lg" tilt={-3}>{format.title}</Caption>
        <p>{format.description}</p><p className="text-sm">{total}번의 추첨 · 단계마다 한마디</p>
      </>}
      {draft.stage === "step" && <QuestionStage draft={draft} questions={format.questions} edit={edit} settled={settled} />}
      {draft.stage === "finish" && <>
        <Caption as="h1" color="pink">녹화 완료!</Caption>
        <label className="grid w-full gap-2 text-left font-bold">방송에 나갈 닉네임
          <input className={field} value={draft.nickname} maxLength={12} disabled={saving}
            onChange={e => edit({ nickname: e.target.value })} />
        </label>
        {error && <p role="alert">{error}</p>}
      </>}
    </TvFrame>
    {!saving && <Restart onRestart={restart} />}
  </div>;
}

const subscribe = () => () => {};
const browser = () => true;
const server = () => false;

export function PlaySession({ format }: { format: Format }) {
  const hydrated = useSyncExternalStore(subscribe, browser, server);
  return hydrated ? <StudioSession format={format} /> : <TvFrame channel={format.title}>플레이를 준비하고 있어요…</TvFrame>;
}
