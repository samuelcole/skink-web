// How this phone reaches Skink on the computer. The rest of the page knows only
// `pair` and `enter`, so another way there can take this one's place.
//
// The phone's key is made here, can't be read out again, and stays in this
// browser. The website never gets it, nor anything about tasks.
//
// Nothing is sent, the code included, before the computer has signed with the
// key that the picture named: another program may have taken its place. After
// that everything is sealed with keys for this one visit, so one that takes its
// place later can't read or say anything either.

export interface Computer {
  /** The name this phone reaches it by. */
  host: string;
  /** What the computer calls this phone. */
  phone: string;
  key: CryptoKey;
  /** The fingerprint of the computer's own key. */
  print: string;
}

export interface Link {
  send(message: object): void;
  close(): void;
}

/** The computer answered, and said no. */
export class Refused extends Error {
  /** What shows that it was the computer. */
  constructor(readonly box?: unknown) {
    super();
  }
}

/** Something answered in its place. */
export class Stranger extends Error {}

const CURVE = { name: "ECDSA", namedCurve: "P-256" };
const AGREE = { name: "ECDH", namedCurve: "P-256" };
const SIGN = { name: "ECDSA", hash: "SHA-256" };
// The computer sends something every 20 seconds.
const SILENT_MS = 50_000;
const ANSWER_MS = 15_000;

/** This browser can't keep the phone's key. */
export class NoRoom extends Error {}

// Set only in builds for checks, which stand in for the computer on this device.
const CHECKS = process.env.NEXT_PUBLIC_PHONE_CHECKS === "1";

/** Only names in a Tailscale network. */
export function knownHost(host: string): boolean {
  return (
    /^([a-z0-9-]+\.){2}ts\.net(:\d{1,5})?$/.test(host) ||
    (CHECKS && /^127\.0\.0\.1:\d{1,5}$/.test(host))
  );
}

export interface Invitation {
  host: string;
  code: string;
  print: string;
}

/** The computer and the code in the address the picture opens. */
export function readInvitation(hash: string): Invitation | null {
  const [host = "", code = "", print = "", more] = hash
    .replace(/^#/, "")
    .split("/");
  return more === undefined &&
    knownHost(host) &&
    /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(code) &&
    /^[\w-]{43}$/.test(print)
    ? { host, code, print }
    : null;
}

const base = (host: string) =>
  `${host.startsWith("127.") ? "http" : "https"}://${host}`;
const base64 = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  let text = "";
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
};
const fromBase64 = (text: unknown) =>
  Uint8Array.from(
    atob(String(text).replaceAll("-", "+").replaceAll("_", "/")),
    (one) => one.charCodeAt(0),
  );
const bytes = (text: string) => new TextEncoder().encode(text);

let only = "";
/** From now on this page can reach no other computer, whatever runs in it.
 * False if it was already kept to another one: then it has to start anew. */
export function keepTo(host: string): boolean {
  if (only) return only === host;
  only = host;
  const rule = document.createElement("meta");
  rule.httpEquiv = "Content-Security-Policy";
  rule.content = `connect-src 'self' ${base(host)}`;
  document.head.append(rule);
  return true;
}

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
  if (answer.status === 403)
    throw new Refused((await answer.json().catch(() => null))?.box);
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

interface Channel {
  seal(text: string): Promise<string>;
  open(box: unknown): Promise<string>;
}

/** Each box opens once, and only in its place. */
async function makeChannel(
  mine: CryptoKey,
  theirs: Uint8Array<ArrayBuffer>,
  salt: Uint8Array<ArrayBuffer>,
): Promise<Channel> {
  const other = await crypto.subtle.importKey("raw", theirs, AGREE, false, []);
  const secret = await crypto.subtle.deriveBits(
    { name: "ECDH", public: other },
    mine,
    256,
  );
  const from = await crypto.subtle.importKey("raw", secret, "HKDF", false, [
    "deriveKey",
  ]);
  const way = (to: string, use: KeyUsage) =>
    crypto.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt, info: bytes(`skink to ${to}`) },
      from,
      { name: "AES-GCM", length: 256 },
      false,
      [use],
    );
  const out = await way("computer", "encrypt");
  const into = await way("phone", "decrypt");
  const counted = (n: number) => {
    const iv = new Uint8Array(12);
    new DataView(iv.buffer).setUint32(8, n);
    return { name: "AES-GCM", iv };
  };
  let sealed = 0;
  let opened = 0;
  return {
    seal: async (text) =>
      base64(await crypto.subtle.encrypt(counted(sealed++), out, bytes(text))),
    open: async (box) =>
      new TextDecoder().decode(
        await crypto.subtle.decrypt(counted(opened++), into, fromBase64(box)),
      ),
  };
}

/** Asks who's there, and goes on only with the computer of that fingerprint. */
async function meet(host: string, print: string) {
  if (!keepTo(host)) throw new Error("Kept to another computer");
  const { privateKey, publicKey } = await crypto.subtle.generateKey(
    AGREE,
    false,
    ["deriveBits"],
  );
  const theirs = base64(await crypto.subtle.exportKey("raw", publicKey));
  const said = await ask(host, "/hello", { key: theirs }).catch((error) => {
    throw error instanceof Refused ? new Stranger() : error;
  });
  const { nonce, key: mine, computer, signature } = said;
  let known = false;
  try {
    const raw = fromBase64(computer);
    known =
      base64(await crypto.subtle.digest("SHA-256", raw)) === print &&
      (await crypto.subtle.verify(
        SIGN,
        await crypto.subtle.importKey("raw", raw, CURVE, false, ["verify"]),
        fromBase64(signature),
        bytes(
          ["skink computer 2", location.origin, host, theirs, mine, nonce].join(
            "\n",
          ),
        ),
      ));
  } catch {
    // Not a key, or not a signature.
  }
  if (!known) throw new Stranger();
  const channel = await makeChannel(
    privateKey,
    fromBase64(mine),
    fromBase64(nonce),
  );
  return {
    channel,
    met: [theirs, mine, nonce],
    async first(path: string, body: object): Promise<Record<string, unknown>> {
      const box = await channel.seal(JSON.stringify(body));
      const answer = await ask(host, path, { nonce, box }).catch(
        async (error) => {
          // Only the computer can say no. If this can't be opened, it wasn't it.
          if (error instanceof Refused) await channel.open(error.box);
          throw error;
        },
      );
      return JSON.parse(await channel.open(answer.box));
    },
  };
}

export async function pair(
  { host, code, print }: Invitation,
  name: string,
): Promise<Computer> {
  // Before the code is used: it works only once.
  try {
    await store("readwrite", (all) => all.put(true, "room"));
  } catch {
    throw new NoRoom();
  }
  const { privateKey, publicKey } = await crypto.subtle.generateKey(
    CURVE,
    false,
    ["sign", "verify"],
  );
  const key = base64(await crypto.subtle.exportKey("raw", publicKey));
  const { first } = await meet(host, print);
  const { phone } = await first("/pair", { code, key, name });
  if (typeof phone !== "string") throw new Error("No answer");
  const computer = { host, phone, key: privateKey, print };
  await store("readwrite", (all) => all.put(computer, "one"));
  return computer;
}

/** Comes in, and calls `got` for each message and `over` once when it ends.
 * `quiet`: the computer ended it, since nobody did anything for a while. */
export async function enter(
  { host, phone, key, print }: Computer,
  got: (message: Record<string, unknown>) => void,
  over: (quiet: boolean) => void,
): Promise<Link> {
  const { channel, met, first } = await meet(host, print);
  const what = ["skink phone 2", location.origin, host, phone, ...met];
  const signature = base64(
    await crypto.subtle.sign(SIGN, key, bytes(what.join("\n"))),
  );
  const token = String((await first("/open", { phone, signature })).token);

  const stop = new AbortController();
  let ended = false;
  let quiet = false;
  const end = () => {
    if (ended) return;
    ended = true;
    clearTimeout(silent);
    stop.abort();
    over(quiet);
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
    // Another tab of this phone may have come in meanwhile.
    throw new Error("No lines");
  }
  const reader = lines.body.getReader();
  let here = false;
  let itsHere = () => {};
  const sure = new Promise<void>((resolve, reject) => {
    itsHere = resolve;
    stop.signal.addEventListener("abort", () => reject(new Error("Ended")));
  });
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
      for (const line of whole) {
        if (!line) continue;
        const message = JSON.parse(await channel.open(line));
        if (ended) return;
        if (message.over) {
          quiet = message.over === "quiet";
          return;
        }
        // The first says only that it's still the computer.
        if (here) got(message);
        else itsHere();
        here = true;
      }
    }
  })()
    .catch(() => {})
    .finally(end);

  await sure;

  // One after the other, so that they arrive in the order they were said.
  let last: Promise<unknown> = Promise.resolve();
  return {
    send(message) {
      last = last
        .then(async () => {
          if (ended) return;
          const box = await channel.seal(JSON.stringify(message));
          await ask(host, "/say", { box }, token);
        })
        .catch((error) => {
          // A visit that ran out is refused here, and its lines say why. They
          // can come a little later.
          if (error instanceof Refused) setTimeout(end, 2000);
          else end();
        });
    },
    close: end,
  };
}
