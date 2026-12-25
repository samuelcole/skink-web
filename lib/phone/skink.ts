// What this phone knows of the list and the conversation on show. All of it
// comes from the computer and is gone when the page is closed.

import { type Computer, enter, type Link, Refused, Stranger } from "./link";

export interface Item {
  identifier: string;
  state: "open" | "done" | "archived";
  text?: string;
  url?: string;
  sessionId?: string;
  status?: string;
}

export interface Turn {
  question: string;
  answer: string;
  /** What Skink is doing, or did last. */
  step: string;
}

export interface Question {
  id: string | number;
  toolCall: unknown;
  /** Allow and Deny are what it can be answered with. */
  plain: boolean;
  atTheComputer: boolean;
}

export interface Chat {
  session: string;
  loaded: boolean;
  status: string;
  turns: Turn[];
  question: Question | null;
  /** What's written and not sent. */
  draft: string;
  /** Why it wasn't sent. */
  unsent: string;
  /** Send was pressed while Skink was still on the last message. */
  early: boolean;
  sending: boolean;
}

export interface State {
  /** "removed": the computer doesn't know this phone. "stranger": something
   * else answered in its place. "quiet": nobody did anything for a while. */
  way: "connecting" | "here" | "away" | "removed" | "stranger" | "quiet";
  items: Item[] | null;
  chat: Chat | null;
}

interface Draft {
  draft: string;
  unsent: string;
  early?: boolean;
  /** Sent, but the connection ended before the computer said it came. */
  unsure?: { words: string; before: number; rest: string };
}

const LOOK_MS = 4000;

type Json = Record<string, unknown>;
const record = (value: unknown): Json =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Json)
    : {};
/** Skink is on something in this task, so new words have to wait. */
export const isBusy = ({ status, question }: Chat): boolean =>
  question !== null || status === "running" || status === "queued";
const textOf = (value: unknown): string =>
  typeof value === "string" ? value : "";

export function applyUpdate(turns: Turn[], update: Json): Turn[] {
  const last = turns.at(-1);
  const change = (turn: Partial<Turn>) => [
    ...turns.slice(0, -1),
    { ...(last ?? { question: "", answer: "", step: "" }), ...turn },
  ];
  const text =
    record(update.content).type === "text"
      ? textOf(record(update.content).text)
      : "";
  if (update.sessionUpdate === "user_message_chunk") {
    return last && !last.answer && !last.step
      ? change({ question: last.question + text })
      : [...turns, { question: text, answer: "", step: "" }];
  }
  if (update.sessionUpdate === "agent_message_chunk")
    return change({ answer: (last?.answer ?? "") + text });
  if (
    update.sessionUpdate === "tool_call" ||
    update.sessionUpdate === "tool_call_update"
  ) {
    const step = textOf(record(record(update._meta).skink).step);
    return step ? change({ step }) : turns;
  }
  return turns;
}

export class Skink {
  #computer: Computer;
  #state: State = { way: "connecting", items: null, chat: null };
  #listeners = new Set<() => void>();
  #link: Link | null = null;
  #waiting = new Map<
    string,
    { done: (result: Json) => void; failed: (error: Json) => void }
  >();
  #serial = 0;
  #coming = 0;
  #loading = 0;
  #drafts = new Map<string, Draft>();
  #timer: ReturnType<typeof setInterval> | undefined;

  constructor(computer: Computer) {
    this.#computer = computer;
  }

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => void this.#listeners.delete(listener);
  };
  getSnapshot = (): State => this.#state;

  #set(change: Partial<State>) {
    this.#state = { ...this.#state, ...change };
    for (const listener of [...this.#listeners]) listener();
  }
  #setChat(session: string, change: (chat: Chat) => Partial<Chat>) {
    const { chat } = this.#state;
    if (chat?.session === session)
      this.#set({ chat: { ...chat, ...change(chat) } });
  }

  async connect() {
    if (this.#link) return;
    const coming = ++this.#coming;
    this.#set({ way: "connecting" });
    let over = false;
    try {
      const link = await enter(
        this.#computer,
        (message) => coming === this.#coming && this.#got(message),
        (quiet) => {
          over = true;
          if (coming === this.#coming) this.#ended(quiet ? "quiet" : "away");
        },
      );
      if (over || coming !== this.#coming) return link.close();
      this.#link = link;
      this.#set({ way: "here" });
      this.#timer = setInterval(() => void this.#look(), LOOK_MS);
      await this.#look();
      // What was on show is read again: some of it may have been missed.
      if (this.#state.chat && coming === this.#coming)
        this.#load(this.#state.chat.session);
    } catch (error) {
      if (coming === this.#coming)
        this.#set({
          way:
            error instanceof Refused
              ? "removed"
              : error instanceof Stranger
                ? "stranger"
                : "away",
        });
    }
  }

  disconnect() {
    this.#coming++;
    const link = this.#link;
    this.#ended("connecting");
    link?.close();
  }

  #ended(way: State["way"] = "away") {
    clearInterval(this.#timer);
    this.#link = null;
    for (const { failed } of this.#waiting.values()) failed({});
    this.#waiting.clear();
    if (this.#state.way !== "removed") this.#set({ way });
  }

  #request(
    method: string,
    params: Json,
    done: (result: Json) => void,
    failed: (error: Json) => void,
  ) {
    if (!this.#link) return failed({});
    const id = `phone-${++this.#serial}`;
    this.#waiting.set(id, { done, failed });
    this.#link.send({ jsonrpc: "2.0", id, method, params });
  }
  #ask(method: string, params: Json): Promise<Json> {
    return new Promise((done, failed) =>
      this.#request(method, params, done, failed),
    );
  }

  async #look() {
    try {
      const { items } = await this.#ask("skink/items", {});
      if (Array.isArray(items)) this.#set({ items });
    } catch {
      // It says "Can't reach Skink" when it's gone, and looks again when not.
    }
  }

  #got(message: Json) {
    const params = record(message.params);
    const session = textOf(params.sessionId);
    if (message.method === "session/update") {
      return this.#setChat(session, ({ turns }) => ({
        turns: applyUpdate(turns, record(params.update)),
      }));
    }
    if (message.method === "_skink/task") {
      const task = record(params.task);
      this.#setChat(session, ({ question }) => ({
        status: textOf(task.status),
        // Answered here or on the computer.
        question: task.waiting ? question : null,
      }));
      const { chat } = this.#state;
      // They can go now, with another tap.
      if (chat?.session === session && chat.early && !isBusy(chat))
        this.write(session, chat.draft);
      return;
    }
    if (message.method === "session/request_permission") {
      const options = Array.isArray(params.options)
        ? params.options.map(record)
        : [];
      return this.#setChat(session, () => ({
        question: {
          id: message.id as string | number,
          toolCall: params.toolCall,
          plain: ["allow", "deny"].every((id) =>
            options.some((one) => one.optionId === id),
          ),
          atTheComputer:
            record(record(params._meta).skink).atTheComputer === true,
        },
      }));
    }
    const waiting = this.#waiting.get(String(message.id));
    if (!waiting || message.method !== undefined) return;
    this.#waiting.delete(String(message.id));
    if (message.error) waiting.failed(record(message.error));
    else waiting.done(record(message.result));
  }

  // Everything is read again. Until the last reading asked for has begun, what
  // comes may be from one before it, so each that ends starts it over.
  #load(session: string) {
    const loading = ++this.#loading;
    const afresh = () =>
      this.#setChat(session, () => ({
        turns: [],
        question: null,
        loaded: false,
      }));
    afresh();
    const over = () => {
      if (loading !== this.#loading) return afresh();
      this.#setChat(session, () => ({ loaded: true }));
      this.#settle(session);
    };
    this.#request("session/load", { sessionId: session }, over, over);
  }

  show(session: string) {
    this.#set({
      chat: {
        session,
        loaded: false,
        status: "",
        turns: [],
        question: null,
        sending: false,
        ...this.#kept(session),
      },
    });
    this.#load(session);
  }

  back() {
    const { chat } = this.#state;
    this.#set({ chat: null });
    if (chat)
      this.#ask("session/close", { sessionId: chat.session }).catch(() => {});
    void this.#look();
  }

  #kept = (session: string) => {
    const {
      draft = "",
      unsent = "",
      early = false,
    } = this.#drafts.get(session) ?? {};
    return { draft, unsent, early };
  };
  #keep(session: string, draft: Draft) {
    this.#drafts.set(session, draft);
    this.#setChat(session, () => this.#kept(session));
  }

  /** What's written and not sent, which stays with its task. */
  write(session: string, draft: string) {
    this.#keep(session, { draft, unsent: "" });
  }

  #times(session: string, words: string): number {
    const { chat } = this.#state;
    if (chat?.session !== session) return 0;
    return chat.turns.filter((turn) => turn.question === words).length;
  }

  /** Words nobody answered for came after all, if they're in the task now. */
  #settle(session: string) {
    const { unsure } = this.#drafts.get(session) ?? {};
    if (unsure && this.#times(session, unsure.words) > unsure.before)
      this.#keep(session, { draft: unsure.rest, unsent: "" });
  }

  async say(session: string) {
    const words = this.#kept(session).draft.trim();
    if (!words) return;
    const { chat } = this.#state;
    // The computer would turn them away. They stay where they were written.
    if (chat?.session === session && isBusy(chat))
      return this.#keep(session, {
        draft: chat.draft,
        unsent: "",
        early: true,
      });
    const before = this.#times(session, words);
    this.write(session, "");
    this.#setChat(session, () => ({ sending: true }));
    try {
      await this.#ask("session/prompt", {
        sessionId: session,
        prompt: [{ type: "text", text: words }],
      });
    } catch (error) {
      const why = textOf(record((error as Json).data).message);
      const rest = this.#kept(session).draft;
      this.#keep(session, {
        draft: rest ? `${words}\n${rest}` : words,
        unsent: why || "This may not have been sent. Check on your computer.",
        unsure: why ? undefined : { words, before, rest },
      });
    } finally {
      this.#setChat(session, () => ({ sending: false }));
    }
  }

  stop(session: string) {
    this.#link?.send({
      jsonrpc: "2.0",
      method: "session/cancel",
      params: { sessionId: session },
    });
  }

  /** `id`: the question that was read. */
  answer(id: Question["id"], yes: boolean) {
    const { chat } = this.#state;
    const question = chat?.question;
    const optionId = yes ? "allow" : "deny";
    if (!chat || !this.#link || question?.id !== id) return;
    if (!question.plain || question.atTheComputer) return;
    this.#link.send({
      jsonrpc: "2.0",
      id: question.id,
      result: { outcome: { outcome: "selected", optionId } },
    });
    this.#setChat(chat.session, () => ({ question: null }));
  }
}
