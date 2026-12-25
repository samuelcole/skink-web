// What this phone knows of the list and the conversation on show. All of it
// comes from the computer and is gone when the page is closed.

import { type Computer, enter, type Link, Refused } from "./link";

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
  /** Why what was typed wasn't sent. */
  unsent: string;
  sending: boolean;
}

export interface State {
  /** "removed": the computer doesn't know this phone. */
  way: "connecting" | "here" | "away" | "removed";
  items: Item[] | null;
  chat: Chat | null;
}

const LOOK_MS = 4000;

type Json = Record<string, unknown>;
const record = (value: unknown): Json =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Json)
    : {};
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
    try {
      const link = await enter(
        this.#computer,
        (message) => coming === this.#coming && this.#got(message),
        () => coming === this.#coming && this.#ended(),
      );
      if (coming !== this.#coming) return link.close();
      this.#link = link;
      this.#set({ way: "here" });
      this.#timer = setInterval(() => void this.#look(), LOOK_MS);
      await this.#look();
      // What was on show is read again: some of it may have been missed.
      if (this.#state.chat) void this.#load(this.#state.chat.session);
    } catch (error) {
      if (coming === this.#coming)
        this.#set({ way: error instanceof Refused ? "removed" : "away" });
    }
  }

  disconnect() {
    this.#coming++;
    const link = this.#link;
    this.#ended();
    link?.close();
  }

  #ended() {
    clearInterval(this.#timer);
    this.#link = null;
    for (const { failed } of this.#waiting.values()) failed({});
    this.#waiting.clear();
    this.#set({ way: "away" });
  }

  #ask(method: string, params: Json): Promise<Json> {
    return new Promise((done, failed) => {
      if (!this.#link) return failed({});
      const id = `phone-${++this.#serial}`;
      this.#waiting.set(id, { done, failed });
      this.#link.send({ jsonrpc: "2.0", id, method, params });
    });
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
      return this.#setChat(session, ({ question }) => ({
        status: textOf(task.status),
        // Answered here or on the computer.
        question: task.waiting ? question : null,
      }));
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

  async #load(session: string) {
    this.#setChat(session, () => ({
      turns: [],
      question: null,
      loaded: false,
    }));
    try {
      await this.#ask("session/load", { sessionId: session });
      this.#setChat(session, () => ({ loaded: true }));
    } catch {
      this.#setChat(session, () => ({ loaded: true }));
    }
  }

  show(session: string) {
    this.#set({
      chat: {
        session,
        loaded: false,
        status: "",
        turns: [],
        question: null,
        unsent: "",
        sending: false,
      },
    });
    void this.#load(session);
  }

  back() {
    const { chat } = this.#state;
    this.#set({ chat: null });
    if (chat)
      this.#ask("session/close", { sessionId: chat.session }).catch(() => {});
    void this.#look();
  }

  /** Resolves to whether it was sent. The words stay in the box if not. */
  async say(session: string, text: string): Promise<boolean> {
    this.#setChat(session, () => ({ unsent: "", sending: true }));
    try {
      await this.#ask("session/prompt", {
        sessionId: session,
        prompt: [{ type: "text", text }],
      });
      return true;
    } catch (error) {
      const why = textOf(record((error as Json).data).message);
      this.#setChat(session, () => ({
        unsent: why || "This may not have been sent. Check on your computer.",
      }));
      return false;
    } finally {
      this.#setChat(session, () => ({ sending: false }));
    }
  }

  /** The words that weren't sent are being changed. */
  changed(session: string) {
    this.#setChat(session, () => ({ unsent: "" }));
  }

  answer(yes: boolean) {
    const { chat } = this.#state;
    const question = chat?.question;
    const optionId = yes ? "allow" : "deny";
    if (!chat || !question?.plain || question.atTheComputer) return;
    this.#link?.send({
      jsonrpc: "2.0",
      id: question.id,
      result: { outcome: { outcome: "selected", optionId } },
    });
    this.#setChat(chat.session, () => ({ question: null }));
  }
}
