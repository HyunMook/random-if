export class InputError extends Error {
  constructor(message: string, readonly status = 400) { super(message); }
}

export async function respond<T>(action: () => Promise<T>, status = 200) {
  try {
    return Response.json({ success: true, data: await action() }, {
      status, headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (error instanceof InputError) {
      return Response.json({ success: false, error: error.message }, { status: error.status });
    }
    // Database errors may contain the SQL parameters or the connection URL.
    const cause = error instanceof Error ? error.cause : null;
    const code = cause && typeof cause === "object" && "code" in cause ? cause.code : undefined;
    console.error("Random IF 요청 처리 실패", { name: error instanceof Error ? error.name : "unknown", code,
      location: error instanceof Error ? error.stack?.split("\n").filter(s => /^\s+at /.test(s)).slice(0, 3) : [] });
    return Response.json({ success: false, error: "요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요." }, { status: 500 });
  }
}

type Window = { count: number; end: number };
const windows = new Map<string, Window>();
let nextSweep = 0;
export function limit(key: string, max: number, duration: number) {
  const now = Date.now();
  if (now >= nextSweep) {
    for (const [id, window] of windows) if (window.end <= now) windows.delete(id);
    nextSweep = now + 60_000;
  }
  const window = windows.get(key);
  if (!window || window.end <= now) windows.set(key, { count: 1, end: now + duration });
  else if (window.count >= max) throw new InputError("잠시 후 다시 시도해 주세요.", 429);
  else windows.set(key, { ...window, count: window.count + 1 });
}
