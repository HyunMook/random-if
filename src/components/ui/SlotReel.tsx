"use client";

import { useEffect, useMemo, useState } from "react";
import { Caption } from "./Caption";

const ITEM_H = 88; // px, 릴 한 칸 높이
const LOOPS = 4; // 멈추기 전 몇 바퀴 돌지

interface SlotReelProps {
  /** 릴에 스쳐 지나갈 후보들 (range형이면 샘플 숫자 몇 개) */
  items: string[];
  /** 최종 결과. null이면 대기 상태 */
  result: string | null;
  /** true로 바뀌는 순간 회전 시작 → result에 멈춤 */
  spinning: boolean;
  durationMs?: number;
  onSettled?: () => void;
}

/**
 * 슬롯 릴 (표시 전용). 결과 추첨은 바깥에서 하고 result로 넘겨준다.
 * spinning=true → 감속 애니메이션 → result 칸에 정지 → onSettled 호출.
 */
export function SlotReel({ items, result, spinning, durationMs = 1800, onSettled }: SlotReelProps) {
  const strip = useMemo(() => {
    const pool = items.length > 0 ? items : ["?"];
    const filler = Array.from({ length: LOOPS * pool.length }, (_, i) => pool[i % pool.length]);
    return [...filler, result ?? "?"];
  }, [items, result]);

  const [offset, setOffset] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (!spinning || result === null) return;
    setAnimating(false);
    setOffset(0);
    const raf = requestAnimationFrame(() => {
      setAnimating(true);
      setOffset((strip.length - 1) * ITEM_H);
    });
    const done = setTimeout(() => onSettled?.(), durationMs + 50);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
  }, [spinning, result, strip.length, durationMs, onSettled]);

  const settled = !spinning && result !== null;

  return (
    <div
      className="reel-window relative w-full max-w-xs overflow-hidden rounded-2xl border-4 border-ink bg-ink-2"
      style={{ height: ITEM_H * 1.6 }}
      aria-live="polite"
    >
      <div className="pointer-events-none absolute inset-x-2 top-1/2 z-10 h-[88px] -translate-y-1/2 rounded-xl border-2 border-cap-yellow/70" />
      <ul
        className="reel-strip"
        style={{
          transform: `translateY(${ITEM_H * 0.3 - (settled ? (strip.length - 1) * ITEM_H : offset)}px)`,
          transition: animating ? `transform ${durationMs}ms cubic-bezier(0.12, 0.8, 0.2, 1)` : "none",
        }}
      >
        {strip.map((label, i) => (
          <li key={i} className="flex items-center justify-center" style={{ height: ITEM_H }}>
            <Caption size={label.length > 6 ? "md" : "lg"} color={i === strip.length - 1 ? "yellow" : "white"}>
              {label}
            </Caption>
          </li>
        ))}
      </ul>
    </div>
  );
}
