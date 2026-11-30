"use client";

import { useState } from "react";

interface LikeButtonProps {
  liked: boolean;
  count: number;
  onToggle: () => void;
  disabled?: boolean;
}

/** 좋아요 버튼 (표시 전용, 상태와 API 호출은 바깥에서) */
export function LikeButton({ liked, count, onToggle, disabled }: LikeButtonProps) {
  const [burst, setBurst] = useState(0);
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={liked}
      onClick={() => {
        setBurst((b) => b + 1);
        onToggle();
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border-[3px] border-ink px-3 py-1 font-display shadow-chunk-sm transition-transform active:translate-y-1 active:shadow-none ${
        liked ? "bg-cap-pink text-white" : "bg-white text-ink"
      }`}
    >
      <span key={burst} className={burst > 0 ? "animate-heart" : ""} aria-hidden>
        {liked ? "♥" : "♡"}
      </span>
      <span>{count.toLocaleString("ko-KR")}</span>
      <span className="sr-only">좋아요</span>
    </button>
  );
}
