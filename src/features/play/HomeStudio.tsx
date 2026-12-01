"use client";

import { useState } from "react";
import type { Format } from "@/lib/formats";
import { PlaySession } from "./PlaySession";
import { scenes } from "./scenes";

export function HomeStudio({ formats }: { formats: Format[] }) {
  const [selected, select] = useState(formats.find(f => f.id === "job-interview") ?? formats[0]);
  if (!selected) return <p>준비된 포맷이 없어요.</p>;
  return <section className="studio-desk">
    <div className="studio-program">
      <div>
        <p className="program-label">즉흥 연기 스튜디오</p>
        <h1>{selected.title}</h1>
        <p className="program-description">{scenes[selected.id]?.description ?? selected.description}</p>
      </div>
      <fieldset className="program-selector">
        <legend>포맷 선택</legend>
        <div>{formats.map(format => <button key={format.id} type="button"
          aria-pressed={selected.id === format.id} onClick={() => select(format)}>{format.title}</button>)}</div>
      </fieldset>
    </div>
    <div className="studio-monitor"><PlaySession key={selected.id} format={selected} /></div>
  </section>;
}
