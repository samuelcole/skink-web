import assert from "node:assert/strict";
import { test } from "node:test";
import { getRelease, REPO_URL } from "./release.ts";

function asset(tag, name, size, state = "uploaded") {
  return {
    name,
    size,
    state,
    browser_download_url: `${REPO_URL}/releases/download/${tag}/${encodeURIComponent(name)}`,
  };
}

const mac = asset("build-6", "Skink.zip", 124_030_000);
const macUpdate = asset("build-6", "Skink-Gecko.zip", 124_031_000);
const setup = asset("build-6", "skink-162.0.1+6-setup.exe", 136_777_000);
const memory = asset(
  "build-6",
  "Skink-Memory-windows-x86_64.tar.gz",
  356_000_000,
);

function release(assets, { name = "Skink 6", draft = false } = {}) {
  return {
    name,
    tag_name: `build-${name.at(-1)}`,
    draft,
    prerelease: true,
    assets,
  };
}

function github(t, data) {
  return t.mock.method(globalThis, "fetch", async () => Response.json(data));
}

const macOnly = {
  name: "Skink 6",
  tag: "build-6",
  url: mac.browser_download_url,
  megabytes: 124,
};

await test("the newest published release supplies both actual downloads", async (t) => {
  const fetch = github(t, [
    release([mac, setup], { name: "Skink 7", draft: true }),
    release([macUpdate, memory, setup, mac]),
  ]);
  assert.deepEqual(await getRelease(), {
    ...macOnly,
    windows: { url: setup.browser_download_url, megabytes: 137, signed: false },
  });
  assert.equal(fetch.mock.callCount(), 1);
});

await test("a Mac-only release does not borrow a Windows installer from an older release", async (t) => {
  github(t, [
    release([
      mac,
      memory,
      asset("build-6", "setup.exe", 1_000_000),
      asset("build-6", "skink-gecko-162.0.1+6-setup.exe", 136_777_000),
      asset("build-6", `${setup.name}.sig`, 1_000),
      asset("build-6", setup.name, 0, "starter"),
    ]),
    release(
      [
        asset("build-5", "Skink.zip", 123_281_605),
        asset("build-5", "skink-161.0+5-setup.exe", 137_000_000),
      ],
      { name: "Skink 5" },
    ),
  ]);
  assert.deepEqual(await getRelease(), macOnly);
});

await test("an incomplete Mac ZIP falls back to the uploaded older ZIP name", async (t) => {
  github(t, [
    release([asset("build-6", "Skink.zip", 0, "starter"), macUpdate]),
  ]);
  assert.deepEqual(await getRelease(), {
    ...macOnly,
    url: macUpdate.browser_download_url,
  });
});

await test("incomplete Mac ZIPs are skipped, even when Windows is ready", async (t) => {
  const older = asset("build-5", "Skink.zip", 121_000_000);
  github(t, [
    release([
      asset("build-6", "Skink.zip", 0, "starter"),
      asset("build-6", "Skink-Gecko.zip", 0),
      setup,
    ]),
    release([older], { name: "Skink 5" }),
  ]);
  assert.deepEqual(await getRelease(), {
    name: "Skink 5",
    tag: "build-5",
    url: older.browser_download_url,
    megabytes: 121,
  });
});

await test("a Windows-only release is skipped in favor of an older Mac release", async (t) => {
  const older = asset("build-5", "Skink.zip", 121_000_000);
  github(t, [release([setup]), release([older], { name: "Skink 5" })]);
  assert.deepEqual(await getRelease(), {
    name: "Skink 5",
    tag: "build-5",
    url: older.browser_download_url,
    megabytes: 121,
  });
});

await test("a later Windows installer is not marked signed without verification", async (t) => {
  const tag = "build-7";
  const installer = {
    ...asset(tag, "skink-163.0.1+7-setup.exe", 137_050_000),
    digest: `sha256:${"0".repeat(64)}`,
  };
  github(t, [
    release([asset(tag, "Skink.zip", mac.size), installer], {
      name: "Skink 7",
    }),
  ]);
  assert.deepEqual((await getRelease()).windows, {
    url: installer.browser_download_url,
    megabytes: 137,
    signed: false,
  });
});

await test("only the listed Windows installer is marked signed", async (t) => {
  const verified = new Set(["fixture-verified-installer"]);
  for (const [digest, signed] of [
    ["fixture-verified-installer", true],
    ["fixture-unlisted-installer", false],
    [undefined, false],
  ]) {
    github(t, [release([mac, { ...setup, digest }])]);
    assert.deepEqual((await getRelease(verified)).windows, {
      url: setup.browser_download_url,
      megabytes: 137,
      signed,
    });
    t.mock.restoreAll();
  }
});

await test("outages and an empty list use the pinned Mac download only", async (t) => {
  const fallback = {
    name: "Skink 6",
    tag: "build-6",
    url: `${REPO_URL}/releases/download/build-6/Skink.zip`,
    megabytes: 124,
  };
  for (const fetch of [
    async () => {
      throw new TypeError("unreachable");
    },
    async () => new Response(null, { status: 503 }),
    async () => new Response("not JSON"),
    async () => Response.json([]),
  ]) {
    t.mock.method(globalThis, "fetch", fetch);
    assert.deepEqual(await getRelease(), fallback);
    t.mock.restoreAll();
  }
});
