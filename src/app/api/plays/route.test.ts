import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { config, proxy } from "@/proxy";
import { POST as save } from "./route";
import { POST as like } from "./[id]/like/route";

const db = vi.hoisted(() => ({
  select: vi.fn(), insert: vi.fn(), execute: vi.fn(), batch: vi.fn(),
}));
vi.mock("@/db", () => ({ db }));
vi.mock("@/features/feed/data", () => ({ getFeed: vi.fn() }));

const origin = "https://example.test";
const id = crypto.randomUUID();
const context = { params: Promise.resolve({ id }) };
const likePath = `/api/plays/${id}/like`;
const questions = [
  { label: "색", type: "pick", options: ["빨강", "파랑"] },
  { label: "온도", type: "range", min: -2, max: 2, suffix: "°C" },
  { label: "개수", type: "range", min: 0, max: 9 },
];

beforeEach(() => {
  vi.clearAllMocks();
  db.select.mockReturnValue({ from: () => ({ where: async () => [{ questions }] }) });
  db.insert.mockReturnValue({ values: () => ({ returning: async () => [{ id }] }) });
  db.batch.mockResolvedValue([{}, { rows: [{ liked: true, likeCount: 1 }] }]);
});
afterEach(() => { vi.useRealTimers(); });

function post(path: string, headers: Record<string, string>, body?: string) {
  return new NextRequest(origin + path, { method: "POST", headers, body });
}

it("페이지 GET에서만 투표 쿠키를 발급한다", () => {
  for (const url of ["/api", "/api/plays", likePath]) {
    expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url })).toBe(false);
  }
  expect(unstable_doesMiddlewareMatch({ config, nextConfig: {}, url: "/feed" })).toBe(true);
  expect(proxy(new NextRequest(origin + "/feed")).cookies.has("rif_vid")).toBe(true);
  for (const method of ["HEAD", "POST"]) {
    expect(proxy(new NextRequest(origin + "/feed", { method })).cookies.has("rif_vid")).toBe(false);
  }
});

it.each([
  [{ question: "색", result: "빨강", line: "", exitLine: "" }, 201],
  [{ question: "색", result: "빨강", line: "반가워요", exitLine: "먼저 갈게요." }, 201],
  [{ question: "색", result: "빨강", line: "" }, 400],
  [{ question: "온도", result: "1°C", line: "", exitLine: "" }, 400],
  [{ question: "색", result: "보라", line: "", exitLine: "" }, 400],
] as const)("중도 종료 기록의 순서와 결과를 검증한다", async (step, status) => {
  const body = JSON.stringify({ formatId: "demo", nickname: "수달", steps: [step] });
  expect((await save(post("/api/plays", { origin, "x-real-ip": crypto.randomUUID() }, body))).status).toBe(status);
});

it.each([undefined, "null", "https://other.test", "http://example.test", "https://example.test:8443"])
  ("두 POST 모두 다른 출처나 누락된 출처를 거절한다 (%s)", async source => {
    const headers: Record<string, string> = { cookie: `rif_vid=${id}` };
    if (source !== undefined) headers.origin = source;
    expect((await save(post("/api/plays", headers))).status).toBe(403);
    expect((await like(post(likePath, headers), context)).status).toBe(403);
    expect(db.select).not.toHaveBeenCalled();
    expect(db.batch).not.toHaveBeenCalled();
  });

it.each(["", "other=value", "rif_vid=invalid"])("유효한 요청 쿠키가 없으면 좋아요는 401이다 (%s)", async cookie => {
  const response = await like(post(likePath, { origin, cookie }), context);
  expect(response.status).toBe(401);
  expect(response.headers.has("set-cookie")).toBe(false);
  expect(db.batch).not.toHaveBeenCalled();
});

it("투표자가 달라도 IP당 30회까지 허용하고 1분 후 다시 허용한다", async () => {
  vi.useFakeTimers();
  const vote = (ip: string) => like(post(likePath, {
    origin, cookie: `rif_vid=${crypto.randomUUID()}`, "x-forwarded-for": ip,
  }), context);
  for (let i = 0; i < 30; i++) expect((await vote("192.0.2.1")).status).toBe(200);
  vi.advanceTimersByTime(59_999);
  expect((await vote("192.0.2.1")).status).toBe(429);
  expect((await vote("192.0.2.2")).status).toBe(200);
  vi.advanceTimersByTime(1);
  expect((await vote("192.0.2.1")).status).toBe(200);
  expect(db.batch).toHaveBeenCalledTimes(32);
});

it.each([
  ["빨강", "-2°C", "0", 201], ["파랑", "2°C", "9", 201], ["빨강", "0°C", "5", 201],
  ["보라", "1°C", "5", 400], ["빨강", "-3°C", "5", 400], ["빨강", "3°C", "5", 400],
  ["빨강", "1.5°C", "5", 400], ["빨강", "1", "5", 400], ["빨강", "1°F", "5", 400],
  ["빨강", "°C", "5", 400], ["빨강", "1°C", "5개", 400], ["빨강", "1°C", "1e0", 400],
])("저장 시 선택지와 범위·단위를 검증한다 (%s, %s, %s)", async (color, temperature, count, status) => {
  const results = [color, temperature, count];
  const body = JSON.stringify({ formatId: "demo", nickname: "수달",
    steps: questions.map(({ label }, i) => ({ question: label, result: results[i], line: "멘트" })),
  });
  const response = await save(post("/api/plays", { origin, "x-real-ip": crypto.randomUUID() }, body));
  expect(response.status).toBe(status);
  expect(db.insert).toHaveBeenCalledTimes(status === 201 ? 1 : 0);
});
