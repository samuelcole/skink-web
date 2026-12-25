// How this phone reaches Skink on the computer. The rest of the page knows only
// `pair` and `enter`, so another way there can take this one's place.
//
// The phone's key is made here, can't be read out again, and stays in this
// browser. The website never gets it, nor anything about tasks.

export interface Computer {
  /** The name this phone reaches it by. */
  host: string;
  /** What the computer calls this phone. */
  phone: string;
  key: CryptoKey;
}

export interface Link {
  send(message: object): void;
  close(): void;
}

/** The computer answered, and said no. */
export class Refused extends Error {}

const CURVE = { name: "ECDSA", namedCurve: "P-256" };
// The computer sends something every 20 seconds.
const SILENT_MS = 50_000;
const ANSWER_MS = 15_000;

/** Only names in someone's own Tailscale network, and this device itself, which
 * is for checks. A link can't point the page at any other place. */
export function knownHost(host: string): boolean {
  return (
    /^([a-z0-9-]+\.){2}ts\.net(:\d{1,5})?$/.test(host) ||
    /^127\.0\.0\.1:\d{1,5}$/.test(host)
  );
}

/** The computer and the code in the address the picture opens. */
export function readInvitation(
  hash: string,
): { host: string; code: string } | null {
  const [host = "", code = "", more] = hash.replace(/^#/, "").split("/");
  return more === undefined &&
    knownHost(host) &&
    /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code)
    ? { host, code }
    : null;
}

/** What to call a computer: the first part of its name. */
export const nameOf = (host: string): string =>
  host.startsWith("127.") ? "this computer" : (host.split(".")[0] ?? host);

const base = (host: string) =>
  `${host.startsWith("127.") ? "http" : "https"}://${host}`;
const base64 = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

async function ask(
  host: string,
  path: string,
  body: object,
  token?: string,
): Promise<Record<string, unknown>> {
  const answer = await fetch(base(host) + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    credentials: "omit",
    signal: AbortSignal.timeout(ANSWER_MS),
  });
  if (answer.status === 403) throw new Refused();
  if (!answer.ok) throw new Error(`Status ${answer.status}`);
  return answer.json();
}

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const asked = indexedDB.open("skink-phone", 1);
    asked.onupgradeneeded = () => asked.result.createObjectStore("computer");
    asked.onsuccess = () => resolve(asked.result);
    asked.onerror = () => reject(asked.error);
  });
}

async function store<T>(
  mode: IDBTransactionMode,
  use: (all: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await database();
  try {
    return await new Promise<T>((resolve, reject) => {
      const change = db.transaction("computer", mode);
      const asked = use(change.objectStore("computer"));
      change.oncomplete = () => resolve(asked.result);
      change.onerror = change.onabort = () => reject(change.error);
    });
  } finally {
    db.close();
  }
}

export const savedComputer = (): Promise<Computer | undefined> =>
  store<Computer | undefined>("readonly", (all) => all.get("one"));

export async function pair(
  { host, code }: { host: string; code: string },
  name: string,
): Promise<Computer> {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(
    CURVE,
    false,
    ["sign", "verify"],
  );
  const key = base64(await crypto.subtle.exportKey("raw", publicKey));
  const { phone } = await ask(host, "/pair", { code, key, name });
  if (typeof phone !== "string") throw new Error("No answer");
  const computer = { host, phone, key: privateKey };
  await store("readwrite", (all) => all.put(computer, "one"));
  return computer;
}

/** Comes in, and calls `got` for each message and `over` once when it ends. */
export async function enter(
  { host, phone, key }: Computer,
  got: (message: Record<string, unknown>) => void,
  over: () => void,
): Promise<Link> {
  const { nonce } = await ask(host, "/nonce", {});
  const what = new TextEncoder().encode(
    ["skink door 1", location.origin, host, phone, nonce].join("\n"),
  );
  const signature = base64(
    await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, what),
  );
  const token = String(
    (await ask(host, "/open", { phone, nonce, signature })).token,
  );

  const stop = new AbortController();
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    clearTimeout(silent);
    stop.abort();
    over();
  };
  let silent = setTimeout(end, SILENT_MS);
  const lines = await fetch(`${base(host)}/lines`, {
    headers: { Authorization: `Bearer ${token}` },
    credentials: "omit",
    signal: stop.signal,
  }).catch((error) => {
    clearTimeout(silent);
    throw error;
  });
  if (!lines.ok || !lines.body) {
    clearTimeout(silent);
    throw new Refused();
  }
  const reader = lines.body.getReader();
  void (async () => {
    const decoder = new TextDecoder();
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done || ended) return;
      clearTimeout(silent);
      silent = setTimeout(end, SILENT_MS);
      text += decoder.decode(value, { stream: true });
      const whole = text.split("\n");
      text = whole.pop() ?? "";
      for (const line of whole) if (line) got(JSON.parse(line));
    }
  })()
    .catch(() => {})
    .finally(end);

  // One after the other, so that they arrive in the order they were said.
  let last: Promise<unknown> = Promise.resolve();
  return {
    send(message) {
      last = last
        .then(async () => {
          if (!ended) await ask(host, "/say", message, token);
        })
        .catch(end);
    },
    close: end,
  };
}
