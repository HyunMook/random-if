"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Caption } from "./Caption";

const ITEM_H = 88;
const LOOPS = 4;
const position = (offset: number) => `translateY(${ITEM_H * 0.3 - offset}px)`;

interface SlotReelProps {
  question?: string;
  items: string[];
  result: string | null;
  spinning: boolean;
  paused?: boolean;
  durationMs?: number;
  onSettled?: () => void;
}

function SalaryReel({ digits, paused, onSettled }: {
  digits: string; paused?: boolean; onSettled?: () => void;
}) {
  const [tick, setTick] = useState(0);
  const ticksPerDigit = 8;
  const finishedDigits = Math.floor(tick / ticksPerDigit);
  useEffect(() => {
    if (paused) return;
    if (finishedDigits >= digits.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onSettled?.();
      return;
    }
    const interval = window.setInterval(() => setTick(n => n + 1), 80);
    return () => window.clearInterval(interval);
  }, [paused, finishedDigits, digits, onSettled]);

  return <div aria-label="희망 연봉 추첨 중" className="grid w-full justify-items-center gap-2 py-4">
    <div aria-hidden className="flex w-full max-w-56 justify-center gap-0.5 font-mono text-2xl font-bold">
      {Array.from(digits, (digit, index) => {
        const place = digits.length - 1 - index;
        const settled = place < finishedDigits;
        const symbol = settled ? digit : place === finishedDigits ? (Number(digit) + tick) % 10 : "?";
        return <span key={place} className={`min-w-0 flex-1 rounded bg-ink py-2 text-center ${settled ? "text-cap-yellow" : "text-white/75"}`}>{symbol}
          <small className="block text-xs">{["백만", "천만", "억"][place]}</small>
        </span>;
      })}
    </div>
    <span className="text-sm font-bold">원</span>
  </div>;
}

export function SlotReel(props: SlotReelProps) {
  const salary = props.question === "희망 연봉" && props.spinning && props.result?.match(/^(\d+)만\s*원$/);
  if (salary && Number(salary[1]) % 100 === 0) {
    const digits = String(Number(salary[1]) / 100).padStart(3, "0");
    return <SalaryReel key={digits} digits={digits} paused={props.paused} onSettled={props.onSettled} />;
  }
  return <ItemReel {...props} />;
}

function ItemReel({ items, result, spinning, paused = false, durationMs = 1800, onSettled }: SlotReelProps) {
  const strip = useMemo(() => {
    const pool = items.length > 0 ? items : ["?"];
    return [...Array.from({ length: LOOPS * pool.length }, (_, i) => pool[i % pool.length]), result ?? "?"];
  }, [items, result]);
  const list = useRef<HTMLUListElement>(null);
  const animation = useRef<Animation | null>(null);
  const end = (strip.length - 1) * ITEM_H;

  useEffect(() => {
    if (!spinning || result === null || !list.current) return;
    const spin = list.current.animate([{ transform: position(0) }, { transform: position(end) }],
      { duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : durationMs, easing: "cubic-bezier(0.12, 0.8, 0.2, 1)", fill: "both" });
    animation.current = spin;
    spin.onfinish = () => onSettled?.();
    return () => { spin.onfinish = null; spin.cancel(); animation.current = null; };
  }, [spinning, result, end, durationMs, onSettled]);
  useEffect(() => {
    if (paused) animation.current?.pause();
    else if (animation.current?.playState === "paused") animation.current.play();
  }, [paused, spinning]);

  return (
    <div className="reel-window relative w-full max-w-xs overflow-hidden rounded-2xl border-4 border-ink bg-ink-2"
      style={{ height: ITEM_H * 1.6 }} aria-live="polite" aria-label={spinning ? "추첨 중" : result ?? "추첨 대기"}>
      <div className="pointer-events-none absolute inset-x-2 top-1/2 z-10 h-[88px] -translate-y-1/2 rounded-xl border-2 border-cap-yellow/70" />
      <ul ref={list} className={result === null && items.length > 1 ? "reel-strip reel-preview" : "reel-strip"} aria-hidden style={{ transform: position(result !== null && !spinning ? end : 0) }}>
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
