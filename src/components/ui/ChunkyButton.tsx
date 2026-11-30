import type { ButtonHTMLAttributes } from "react";

type Variant = "yellow" | "pink" | "sky" | "ghost";

const VARIANT: Record<Variant, string> = {
  yellow: "bg-cap-yellow text-ink",
  pink: "bg-cap-pink text-white",
  sky: "bg-cap-sky text-ink",
  ghost: "bg-white text-ink",
};

interface ChunkyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "md" | "lg";
}

/** 눌리는 느낌의 두꺼운 버튼 */
export function ChunkyButton({ variant = "yellow", size = "md", className = "", ...rest }: ChunkyButtonProps) {
  const sizeCls = size === "lg" ? "px-8 py-4 text-2xl" : "px-5 py-2.5 text-lg";
  return (
    <button
      {...rest}
      className={`font-display rounded-2xl border-4 border-ink shadow-chunk transition-[transform,box-shadow] duration-75 hover:-translate-y-0.5 active:translate-y-1.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${VARIANT[variant]} ${sizeCls} ${className}`}
    />
  );
}
