"use client";

import { ChunkyButton } from "@/components/ui";

export default function ErrorView({ reset }: { reset: () => void }) {
  return <main className="mx-auto max-w-md space-y-4 px-4 py-12">
    <h1 className="font-display text-2xl">방송을 불러오지 못했어요.</h1>
    <ChunkyButton onClick={reset}>다시 시도</ChunkyButton>
  </main>;
}
