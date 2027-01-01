import assert from "node:assert/strict";
import { test } from "node:test";
import { POST } from "../app/api/usage/v1/route.ts";

const report = {
  version: "162.0.1+7",
  os: "mac",
  day: true,
  week: true,
  month: false,
};
const body = JSON.stringify(report);
function send(text = body, url = "https://meetskink.com/api/usage/v1") {
  return POST(
    new Request(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": "192.0.2.1",
        Cookie: "fixture=private",
      },
      body: text,
    }),
  );
}

test("valid reports write only dated aggregate counts; failures never reach the app", async (t) => {
  process.env.UPSTASH_REDIS_REST_URL = "https://fixture.invalid";
  process.env.UPSTASH_REDIS_REST_TOKEN = "fixture-token";
  process.env.SKINK_USAGE_VERSIONS = `162.0.1+6, ${report.version}`;
  t.after(() => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.SKINK_USAGE_VERSIONS;
    delete process.env.VERCEL_ENV;
  });
  const writes = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(String(url), "https://fixture.invalid/multi-exec");
    assert.equal(new Headers(options.headers).has("cookie"), false);
    assert.equal(new Headers(options.headers).has("x-forwarded-for"), false);
    assert.equal(options.redirect, "error");
    return new Response("[]");
  });
  assert.equal((await send()).status, 204);
  assert.equal(writes.mock.callCount(), 1);
  const commands = JSON.parse(writes.mock.calls[0].arguments[1].body);
  assert.equal(commands.length, 4);
  assert.match(commands[0][1], /^usage:day:\d{4}-\d\d-\d\d:162\.0\.1\+7:mac$/);
  assert.match(commands[2][1], /^usage:week:\d{4}-\d\d-\d\d:162\.0\.1\+7:mac$/);
  assert.deepEqual(
    commands.map(([name]) => name),
    ["INCR", "EXPIRE", "INCR", "EXPIRE"],
  );
  assert.equal(commands[1][1], commands[0][1]);
  assert.equal(commands[3][1], commands[2][1]);
  const windows = JSON.stringify({
    ...report,
    os: "windows",
    week: false,
    month: true,
  });
  assert.equal((await send(windows)).status, 204);
  assert.match(
    JSON.parse(writes.mock.calls[1].arguments[1].body)[2][1],
    /^usage:month:\d{4}-\d\d:162\.0\.1\+7:windows$/,
  );
  for (const bad of [
    body + "\n",
    body.replace("false}", 'false,"day":true}'),
    "{",
    "x".repeat(200),
    JSON.stringify({ ...report, version: "162.0.1+999" }),
    JSON.stringify({ ...report, day: false }),
    JSON.stringify({ ...report, id: 1 }),
  ]) {
    assert.equal((await send(bad)).status, 400);
  }
  assert.equal(
    (await send(body, "https://meetskink.com/api/usage/v1?x=1")).status,
    400,
  );
  assert.equal(writes.mock.callCount(), 2);
  writes.mock.mockImplementation(async () => {
    throw new Error("fixture outage");
  });
  const failed = await send();
  assert.equal(failed.status, 204);
  assert.equal(await failed.text(), "");
  process.env.VERCEL_ENV = "preview";
  assert.equal((await send()).status, 204);
  assert.equal(
    writes.mock.callCount(),
    3,
    "preview must not contact even a configured store",
  );
  delete process.env.VERCEL_ENV;
  delete process.env.UPSTASH_REDIS_REST_URL;
  assert.equal((await send()).status, 204);
  assert.equal(writes.mock.callCount(), 3);
});
