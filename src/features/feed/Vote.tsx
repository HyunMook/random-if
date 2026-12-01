"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LikeButton } from "@/components/ui";

export function Vote({ id, liked, likeCount }: { id: string; liked: boolean; likeCount: number }) {
  const router = useRouter();
  const [vote, setVote] = useState({ liked, likeCount });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function toggle() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/plays/${id}/like`, { method: "POST" });
      const result = await response.json();
      if (!result.success) { setError(result.error); return; }
      setVote(result.data);
      router.refresh();
    } catch { setError("연결을 확인하고 다시 눌러 주세요."); }
    finally { setBusy(false); }
  }
  return <div className="space-y-1">
    <LikeButton liked={vote.liked} count={vote.likeCount} disabled={busy} onToggle={toggle} />
    {error && <p role="alert" className="max-w-32 text-sm">{error}</p>}
  </div>;
}
