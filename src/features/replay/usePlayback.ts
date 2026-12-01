import { useCallback, useEffect, useState } from "react";
import type { Question, PlayStep } from "@/db/schema";
import { reelItems } from "@/features/play/draw";

type Phase = "question" | "spin" | "result" | "typing" | "hold" | "summary";
type Frame = { index: number; phase: Phase; typed: number; items: string[] };
const firstFrame = (): Frame => ({ index: 0, phase: "question", typed: 0, items: [] });

export function usePlayback(steps: PlayStep[], questions: Question[]) {
  const [frame, setFrame] = useState(firstFrame);
  const [paused, setPaused] = useState(false);
  const step = steps[frame.index];
  const characters = Array.from(step.line);
  const length = characters.length;
  const settled = useCallback(() => setFrame(f => ({ ...f, phase: "result" })), []);
  useEffect(() => {
    if (paused || frame.phase === "summary" || frame.phase === "spin") return;
    const delay = { question: 650, result: 450, typing: 40, hold: 1200 }[frame.phase];
    const timer = setTimeout(() => {
      if (frame.phase === "question") {
        const q = questions.find(q => q.label === step.question);
        const items = q ? reelItems(q) : [step.result];
        setFrame({ ...frame, phase: "spin", items });
      } else if (frame.phase === "result") {
        setFrame({ ...frame, phase: length ? "typing" : "hold" });
      } else if (frame.phase === "typing") {
        const typed = frame.typed + 1;
        setFrame({ ...frame, typed, phase: typed >= length ? "hold" : "typing" });
      } else {
        setFrame(frame.index + 1 === steps.length ? { ...frame, phase: "summary" } :
          { ...firstFrame(), index: frame.index + 1 });
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [frame, paused, step, length, steps.length, questions]);
  function restart() { setFrame(firstFrame()); setPaused(false); }
  function skip() { setFrame(f => ({ ...f, phase: "summary" })); setPaused(false); }
  return { frame, step, text: characters.slice(0, frame.typed).join(""), paused, settled, restart, skip,
    toggle: () => setPaused(p => !p) };
}
