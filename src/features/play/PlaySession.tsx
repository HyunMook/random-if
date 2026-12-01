"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Format } from "@/lib/formats";
import type { Question } from "@/db/schema";
import { Caption, ChunkyButton, SlotReel, TvFrame } from "@/components/ui";
import { SceneReplay } from "@/features/replay/Replay";
import { draw, reelItems } from "./draw";
import { scenes } from "./scenes";
import { resultLabel } from "@/lib/resultLabel";
import { endingTitle } from "@/components/ui/SceneEnding";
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

interface Action { label: string; onClick: () => void; disabled?: boolean }

/** 질문 단계의 하단 고정 버튼: 돌려! → (결과 확정 후) 다음 */
function stepAction(draft: Draft, questions: Question[], edit: Editor, line: string): Action {
  const question = questions[draft.steps.length];
  const decided = Boolean(draft.result) && !draft.spinning;
  if (!decided) {
    return {
      label: draft.spinning ? "두구두구…" : "돌려!",
      onClick: () => edit({ result: draw(question), spinning: true }),
      disabled: draft.spinning,
    };
  }
  const isLast = draft.steps.length + 1 >= questions.length;
  return {
    label: isLast ? "내 장면 보기" : "다음",
    onClick: () => {
      if (!draft.result) return;
      const steps = [...draft.steps, { question: question.label, result: draft.result, line: line.trim() }];
      const upcoming = questions[steps.length];
      edit({ steps, stage: upcoming ? "step" : "finish", result: upcoming ? draw(upcoming) : null, spinning: Boolean(upcoming), items: upcoming ? reelItems(upcoming) : [], line: "" });
    },
  };
}

function LineInput({ line, animate, onChange }: {
  line: string; animate: boolean; onChange: (line: string) => void;
}) {
  const [visible, setVisible] = useState(() =>
    animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : null);
  const typing = animate && visible !== null;
  useEffect(() => {
    if (!typing) return;
    const start = performance.now();
    let frame = requestAnimationFrame(tick);
    function tick(now: number) {
      const progress = (now - start) / 1500;
      if (progress >= 1) setVisible(null);
      else {
        setVisible(Math.floor(line.length * progress));
        frame = requestAnimationFrame(tick);
      }
    }
    return () => cancelAnimationFrame(frame);
  }, [typing, line]);
  const value = typing ? line.slice(0, visible) : line;
  return <label className="grid w-full gap-1 text-left text-sm">나의 멘트 (선택)
    <textarea className={field} maxLength={120} rows={2} value={value}
      onFocus={() => setVisible(null)} onChange={e => onChange(e.target.value)}
      placeholder={typing ? "" : "방금 한 말을 남겨 보세요"} />
    <span className="text-right text-xs text-paper">{value.length} / 120</span>
  </label>;
}

function QuestionPreview({ label, value, number }: { label?: string; value: string; number: number }) {
  if (!label) return <div aria-hidden="true" />;
  return <div className="question-preview">
    <span className="font-display text-xs text-cap-pink">Q{number}</span>
    <Caption size="sm" color="sky">{label}</Caption>
    <Caption size="md">{resultLabel(label, value)}</Caption>
  </div>;
}

function QuestionStage({ draft, questions, opening, edit, settled }: {
  draft: Draft; questions: Question[]; opening?: string; edit: Editor; settled: () => void;
}) {
  const index = draft.steps.length;
  const question = questions[index];
  const decided = Boolean(draft.result) && !draft.spinning;
  return <>
    <div className="question-window">
    <div key={index} className={`question-track ${index > 0 ? "question-advance" : ""}`}>
      <QuestionPreview label={draft.steps[index - 1]?.question} value={draft.steps[index - 1]?.result ?? ""} number={index} />
      <div className="question-current">
      <span className="font-display rounded-md bg-cap-pink px-2 py-0.5 text-sm text-white">Q{index + 1}</span>
      <Caption as="h1" color="sky" size="md">{decided ? question.label : `${question.label}${josa(question.label)}?`}</Caption>
      {decided ? <Caption pop size="lg">{resultLabel(question.label, draft.result ?? "")}</Caption> :
        <SlotReel question={question.label} items={draft.items} result={draft.result} spinning={draft.spinning} onSettled={settled} />}
      </div>
      <QuestionPreview label={questions[index + 1]?.label} value="?" number={index + 2} />
    </div>
    </div>
    {decided ?
      <LineInput line={opening ?? draft.line} animate={Boolean(opening)}
        onChange={line => edit(index === 0 ? { line, openingEdited: true } : { line })} /> :
      !draft.spinning && <p className="text-sm text-white/60">아래 버튼으로 슬롯을 돌리면 {question.label}{josaSubject(question.label)} 정해져요</p>}
  </>;
}

function useSession(format: Format) {
  const key = "rif:play:" + format.id;
  const [draft, setDraft] = useState(() => {
    const saved = restoreDraft(key, format.questions);
    return saved.stage === "intro"
      ? { ...saved, stage: "step" as const, items: reelItems(format.questions[0]) }
      : saved;
  });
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
        body: JSON.stringify({ formatId: format.id, nickname: draft.nickname, steps: draft.steps.map(s => ({ ...s, exitLine: s.exitLine?.trim() })) }) });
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
    const first = format.questions[0];
    setDraft({ ...freshDraft(), stage: "step", items: reelItems(first), result: draw(first), spinning: true });
  }
  return { draft, edit, settled, save, saving, error, restart };
}

function StudioSession({ format }: { format: Format }) {
  const { draft, edit, settled, save, saving, error, restart } = useSession(format);
  const finished = draft.stage === "finish";
  function restartRound() {
    const hasLines = draft.line.trim() || draft.steps.some((step, index) =>
      step.line.trim() && (index !== 0 || draft.openingEdited || step.line !== scene?.opening));
    if (!hasLines || window.confirm("쓴 멘트를 지우고 새 판을 시작할까요?")) restart();
  }
  const scene = scenes[format.id];
  const restartButton = <ChunkyButton variant="ghost" disabled={saving || draft.spinning} onClick={restartRound}>
    {scene ? `새 ${scene.profile} 만나기` : "다시 시작"}
  </ChunkyButton>;
  if (finished) {
    const last = draft.steps.at(-1);
    return <div className="play-viewport flex flex-col gap-4 rounded-2xl bg-ink p-4 text-white">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
      <h2 className="font-display text-xl">내 장면 미리보기</h2>
      {last?.exitLine !== undefined && <label className="grid gap-1 text-sm">
        {endingTitle(format.title)} · 마지막 한마디 (선택)
        <textarea className={field} rows={2} maxLength={120} disabled={saving}
          placeholder="말없이 끝내도 돼요" value={last.exitLine}
          onChange={e => edit({ steps: [...draft.steps.slice(0, -1), { ...last, exitLine: e.target.value }] })} />
      </label>}
      <SceneReplay play={{ steps: draft.steps, nickname: draft.nickname, formatTitle: format.title }}
        questions={format.questions} summaryView={
          <ol className="space-y-3">{draft.steps.map(step =>
            <li key={step.question} className="border-b border-white/20 pb-2">
              <p className="text-sm text-cap-yellow">{step.question} · {resultLabel(step.question, step.result)}</p>
              {step.line && <p>{step.line}</p>}
            </li>)}</ol>
        } />
      <label className="grid gap-1 text-sm">피드에 표시할 닉네임
        <input className={field} value={draft.nickname} maxLength={12} disabled={saving}
          onChange={e => edit({ nickname: e.target.value })} />
      </label>
      {error && <p role="alert">{error}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">{restartButton}
        <ChunkyButton onClick={save} disabled={saving || !draft.nickname.trim()}>{saving ? "올리는 중…" : "피드에 올리기"}</ChunkyButton>
      </div>
    </div>;
  }
  const opening = !draft.steps.length && !draft.openingEdited && !draft.line ? scene?.opening : undefined;
  const action = stepAction(draft, format.questions, edit, opening ?? draft.line);
  const canExit = draft.steps.length + 1 < format.questions.length;
  function endScene() {
    if (!draft.result || draft.spinning) return;
    const step = { question: format.questions[draft.steps.length].label, result: draft.result,
      line: (opening ?? draft.line).trim(), exitLine: "" };
    edit({ stage: "finish", steps: [...draft.steps, step], result: null, items: [], line: "" });
  }
  return <TvFrame channel={scene ? `${scene.profile} 프로필` : format.title} progress={`${draft.steps.length + 1} / ${format.questions.length}`}
    footer={<div className="grid w-full grid-cols-2 gap-2">
      <ChunkyButton onClick={action.onClick} disabled={action.disabled}>{action.label}</ChunkyButton>
      <div className={`grid ${draft.result ? "" : "invisible"}`}>{canExit ?
        <ChunkyButton variant="ghost" disabled={draft.spinning} onClick={endScene}>{endingTitle(format.title)}</ChunkyButton> : restartButton}</div>
    </div>}>
    <QuestionStage draft={draft} questions={format.questions} opening={opening} edit={edit} settled={settled} />
  </TvFrame>;
}

const subscribe = () => () => {};
const browser = () => true;
const server = () => false;

export function PlaySession({ format }: { format: Format }) {
  const hydrated = useSyncExternalStore(subscribe, browser, server);
  return hydrated ? <StudioSession format={format} /> : <TvFrame className="play-viewport" channel={format.title}>플레이를 준비하고 있어요…</TvFrame>;
}
