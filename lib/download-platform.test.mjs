import assert from "node:assert/strict";
import { test } from "node:test";
import { downloadPlatform } from "./download-platform.ts";

test("the desktop browser's system is offered first", () => {
  assert.equal(
    downloadPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"),
    "windows",
  );
  assert.equal(
    downloadPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"),
    "mac",
  );
});

test("phones and unrecognized devices have no preferred download", () => {
  for (const agent of [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148",
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X) Mobile/15E148",
    "Mozilla/5.0 (X11; Linux x86_64)",
    "",
  ]) {
    assert.equal(downloadPlatform(agent), undefined, agent);
  }
});
