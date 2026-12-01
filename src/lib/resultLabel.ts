export function resultLabel(question: string, result: string) {
  const match = question === "희망 연봉" && result.match(/^(\d+)만\s*원$/);
  if (!match) return result;
  const amount = Number(match[1]);
  const eok = Math.floor(amount / 10000);
  const remainder = amount % 10000;
  if (!eok) return `${amount.toLocaleString("ko-KR")}만 원`;
  return remainder ? `${eok}억 ${remainder.toLocaleString("ko-KR")}만 원` : `${eok}억 원`;
}
