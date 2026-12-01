export function endingTitle(formatTitle: string) {
  return formatTitle === "이직면접" ? "면접 종료" : `${formatTitle} 종료`;
}

export function SceneEnding({ formatTitle, line }: { formatTitle: string; line?: string }) {
  if (line === undefined) return null;
  return <div className="my-3 space-y-1">
    {line && <p className="whitespace-pre-wrap">“{line}”</p>}
    <p className="font-display">{endingTitle(formatTitle)}</p>
  </div>;
}
