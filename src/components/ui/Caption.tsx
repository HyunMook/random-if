import type { ReactNode } from "react";

export type CaptionColor = "yellow" | "pink" | "sky" | "lime" | "white";
type CaptionSize = "sm" | "md" | "lg" | "xl";

const SIZE: Record<CaptionSize, string> = {
  sm: "text-xl",
  md: "text-3xl",
  lg: "text-5xl",
  xl: "text-6xl sm:text-7xl",
};

interface CaptionProps {
  children: ReactNode;
  color?: CaptionColor;
  size?: CaptionSize;
  /** 살짝 기울기 (deg). 예능 자막 느낌 */
  tilt?: number;
  pop?: boolean;
  as?: "span" | "h1" | "h2" | "p";
  className?: string;
}

/** 예능 자막 스타일 텍스트 */
export function Caption({
  children,
  color = "yellow",
  size = "md",
  tilt = 0,
  pop = false,
  as: Tag = "span",
  className = "",
}: CaptionProps) {
  return (
    <Tag
      className={`caption caption-${color} ${SIZE[size]} inline-block ${pop ? "animate-pop-in" : ""} ${className}`}
      style={{ transform: `rotate(${tilt}deg)`, ["--tilt" as string]: `${tilt}deg` }}
    >
      {children}
    </Tag>
  );
}
