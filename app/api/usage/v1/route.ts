const maxBytes = 128;
const dayMs = 86_400_000;

async function smallBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const bytes = new Uint8Array(maxBytes);
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done)
      return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
        bytes.subarray(0, size),
      );
    if (value.byteLength > maxBytes - size) {
      void reader.cancel().catch(() => {});
      return "";
    }
    bytes.set(value, size);
    size += value.byteLength;
  }
}

export async function POST(request: Request) {
  const empty = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return empty(204);
  }
  if (
    new URL(request.url).search ||
    request.headers.get("content-type") !== "application/json" ||
    request.headers.has("origin")
  ) {
    return empty(400);
  }
  let version: string, os: string, week: boolean, month: boolean;
  try {
    const text = await smallBody(request);
    const row = JSON.parse(text);
    ({ version, os, week, month } = row);
    // Compare the complete wire format, including key order. No extra keys,
    // duplicate keys, alternate encodings, or caller-supplied calendar values.
    if (
      typeof version !== "string" ||
      !/^\d{1,4}\.\d{1,4}(?:\.\d{1,4})?\+[1-9]\d{0,8}$/.test(version) ||
      (os !== "mac" && os !== "windows") ||
      typeof week !== "boolean" ||
      typeof month !== "boolean" ||
      text !== JSON.stringify({ version, os, day: true, week, month })
    )
      return empty(400);
  } catch {
    return empty(400);
  }
  const {
    UPSTASH_REDIS_REST_URL: url,
    UPSTASH_REDIS_REST_TOKEN: token,
    SKINK_USAGE_VERSIONS: versions,
  } = process.env;
  if (!url || !token || !versions) return empty(204);
  if (!versions.split(",").some((entry) => entry.trim() === version))
    return empty(400);

  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const monday = new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * dayMs)
    .toISOString()
    .slice(0, 10);
  const periods = [
    `day:${day}`,
    ...(week ? [`week:${monday}`] : []),
    ...(month ? [`month:${day.slice(0, 7)}`] : []),
  ];
  const commands = periods.flatMap((period) => {
    const key = `usage:${period}:${version}:${os}`;
    return [
      ["INCR", key],
      ["EXPIRE", key, 365 * 86400],
    ];
  });
  try {
    // Send only counter keys. Never forward request headers or the report.
    const response = await fetch(new URL("/multi-exec", url), {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
    });
    await response.body?.cancel();
  } catch {
    // Best effort. No retries or request logging, even when storage is down.
  }
  return empty(204);
}
