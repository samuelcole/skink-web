"use client";

import {
  type FormEvent,
  Fragment,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  allowLabel,
  heading,
  listed,
  longSentence,
  longText,
  type PageAsk,
  type Part,
  readAsk,
  sentence,
  stillEmpty,
  warnings,
} from "@/lib/phone/ask";
import {
  type Computer,
  type Invitation,
  keepTo,
  NoRoom,
  pair,
  Refused,
  readInvitation,
  Stranger,
  savedComputer,
} from "@/lib/phone/link";
import {
  type Chat,
  type Item,
  isBusy,
  type Question,
  Skink,
  type State,
} from "@/lib/phone/skink";
import { Spiral } from "./spiral";

type Place =
  | { at: "start" }
  | { at: "none" }
  | ({ at: "invited" } & Invitation)
  | { at: "paired"; skink: Skink };

export function PhoneApp() {
  const [place, setPlace] = useState<Place>({ at: "start" });

  useEffect(() => {
    let gone = false;
    const start = async (again: boolean) => {
      const invited = readInvitation(location.hash);
      // Kept to one computer, this page can't pair with another.
      if (invited && !keepTo(invited.host)) return location.reload();
      // The code goes from the address, so it isn't kept in the history.
      if (location.hash) history.replaceState(null, "", location.pathname);
      if (invited) return setPlace({ at: "invited", ...invited });
      if (again) return;
      const computer = await savedComputer().catch(() => undefined);
      if (!gone)
        setPlace(
          computer
            ? { at: "paired", skink: new Skink(computer) }
            : { at: "none" },
        );
    };
    const invitedAgain = () => location.hash && void start(true);
    void start(false);
    window.addEventListener("hashchange", invitedAgain);
    return () => {
      gone = true;
      window.removeEventListener("hashchange", invitedAgain);
    };
  }, []);

  return (
    <main className="phone">
      {place.at === "none" && (
        <Message title="Your tasks, on your phone">
          On your computer, open Skink’s settings and choose Add a phone. Then
          point this phone’s camera at the picture.
        </Message>
      )}
      {place.at === "invited" && (
        <Pair
          {...place}
          onPaired={(computer) =>
            setPlace({ at: "paired", skink: new Skink(computer) })
          }
        />
      )}
      {place.at === "paired" && <Paired skink={place.skink} />}
    </main>
  );
}

function Message({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="phone-message">
      <h1>{title}</h1>
      <p>{children}</p>
      {action}
    </div>
  );
}

const phoneName = () =>
  /iPhone|iPad|Android/
    .exec(navigator.userAgent)?.[0]
    ?.replace("Android", "Android phone") ?? "Phone";

function Pair({
  host,
  code,
  print,
  onPaired,
}: Invitation & {
  onPaired: (computer: Computer) => void;
}) {
  const [state, setState] = useState<
    "asking" | "pairing" | "refused" | "noRoom" | "stranger" | "failed"
  >("asking");
  const [now, setNow] = useState("");
  useEffect(() => {
    savedComputer().then(
      (computer) => setNow(computer?.host ?? ""),
      () => {},
    );
  }, []);
  const go = async () => {
    setState("pairing");
    try {
      onPaired(await pair({ host, code, print }, phoneName()));
    } catch (error) {
      setState(
        error instanceof Refused
          ? "refused"
          : error instanceof NoRoom
            ? "noRoom"
            : error instanceof Stranger
              ? "stranger"
              : "failed",
      );
    }
  };
  if (state === "refused") {
    return (
      <Message title="That code doesn’t work any more">
        Each one works once, for 5 minutes. On your computer, choose Add a phone
        again for a new one.
      </Message>
    );
  }
  if (state === "stranger") return <NotSkink />;
  if (state === "noRoom") {
    return (
      <Message title="This browser can’t stay paired">
        It may be private browsing. Open this in an ordinary window by pointing
        your camera at the picture again.
      </Message>
    );
  }
  return (
    <Message
      title={`Pair this phone with Skink on ${host}?`}
      action={
        <>
          <button
            type="button"
            className="phone-main"
            disabled={state === "pairing"}
            onClick={() => void go()}
          >
            {state === "pairing"
              ? "Pairing…"
              : state === "failed"
                ? "Try again"
                : "Pair"}
          </button>
          <p role="alert">
            {state === "failed" &&
              "Can’t reach that computer. Is Tailscale on, on this phone?"}
          </p>
        </>
      }
    >
      {now && now !== host && (
        <strong>
          This phone is paired with {now} now. This one takes its place.{" "}
        </strong>
      )}
      Only pair if that’s your computer. You’ll see your tasks here, and can
      write to Skink. So can anyone who has this phone unlocked, until you
      remove it on the computer.
    </Message>
  );
}

/** Nothing was sent to it. */
function NotSkink({ action }: { action?: ReactNode }) {
  return (
    <Message title="That isn’t your Skink" action={action}>
      Something else answered in its place, so nothing was sent to it. Open
      Skink on your computer. If it is open, choose Add a phone there again.
    </Message>
  );
}

function Paired({ skink }: { skink: Skink }) {
  const state = useSyncExternalStore(
    skink.subscribe,
    skink.getSnapshot,
    skink.getSnapshot,
  );
  // Only while it's looked at: a phone in a pocket has no way in open.
  useEffect(() => {
    const look = () =>
      document.visibilityState === "visible"
        ? void skink.connect()
        : skink.disconnect();
    look();
    document.addEventListener("visibilitychange", look);
    window.addEventListener("online", look);
    return () => {
      document.removeEventListener("visibilitychange", look);
      window.removeEventListener("online", look);
      skink.disconnect();
    };
  }, [skink]);

  if (state.way === "removed") {
    return (
      <Message title="This phone isn’t paired">
        It was removed on your computer. To use it again, choose Add a phone in
        Skink’s settings there.
      </Message>
    );
  }
  const again = (words: string) => (
    <button
      type="button"
      className="phone-main"
      onClick={() => void skink.connect()}
    >
      {words}
    </button>
  );
  if (state.way === "stranger") return <NotSkink action={again("Try again")} />;
  if (state.way === "quiet") {
    return (
      <Message title="Still there?" action={again("Go on")}>
        You didn’t do anything here for 15 minutes, so this phone let go of your
        computer.
      </Message>
    );
  }
  if (state.way === "away") {
    return (
      <Message title="Can’t reach Skink" action={again("Try again")}>
        Your computer may be asleep, or Skink isn’t open there. Your tasks are
        still on the computer.
      </Message>
    );
  }
  if (!state.items) return <p className="phone-quiet">Connecting…</p>;
  if (state.chat) {
    const item = state.items.find(
      (one) => one.sessionId === state.chat?.session,
    );
    return (
      <Conversation
        key={state.chat.session}
        chat={state.chat}
        name={nameOfItem(item)}
        skink={skink}
      />
    );
  }
  return <List items={state.items} skink={skink} />;
}

const nameOfItem = (item?: Item) => item?.text ?? item?.url ?? "";

function statusOf({ state, status }: Item): string {
  if (status === "waiting") return "Needs your answer";
  if (status === "queued") return "Waiting for its turn…";
  if (status === "running") return "Skink is on it";
  if (state === "done") return "Completed";
  if (status === "failed") return "This didn’t work.";
  if (status === "cancelled") return "Stopped.";
  return "";
}

function List({
  items,
  skink,
}: {
  items: NonNullable<State["items"]>;
  skink: Skink;
}) {
  return (
    <>
      <ul className="phone-list" aria-label="Your tasks">
        {items.map((item) => {
          const asks = item.status === "waiting";
          const words = (
            <>
              <span>{nameOfItem(item)}</span>
              <small className={asks ? "phone-asks" : undefined}>
                {statusOf(item)}
              </small>
            </>
          );
          const { sessionId } = item;
          return (
            <li key={item.identifier}>
              {sessionId ? (
                <button type="button" onClick={() => skink.show(sessionId)}>
                  {words}
                </button>
              ) : (
                <div>{words}</div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="phone-foot">
        {items.length
          ? "Start and complete tasks on your computer for now."
          : "Nothing on your list. Add a task on your computer."}
      </p>
    </>
  );
}

function Conversation({
  chat,
  name,
  skink,
}: {
  chat: Chat;
  name: string;
  skink: Skink;
}) {
  const end = useRef<HTMLDivElement>(null);
  const { turns, question, loaded, sending, session, draft } = chat;
  const length = turns.reduce(
    (sum, turn) => sum + turn.question.length + turn.answer.length,
    0,
  );
  const busy = isBusy(chat);
  const unsent =
    chat.early && busy
      ? question
        ? "Not sent yet. Answer Skink’s question first."
        : "Not sent yet. Skink is still on your last message."
      : chat.unsent;
  const step = busy ? turns.at(-1)?.step : null;
  // To the very end, so that nothing new is behind the reply. Someone who's
  // reading further up stays there, unless Skink asks something.
  const follows = useRef(true);
  const asked = question?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: it follows what's added
  useEffect(() => {
    const page = end.current?.closest("main");
    if (page && follows.current) page.scrollTo({ top: page.scrollHeight });
  }, [length, step, unsent]);
  useEffect(() => {
    const page = end.current?.closest("main");
    if (page && asked !== undefined) page.scrollTo({ top: page.scrollHeight });
  }, [asked]);
  useEffect(() => {
    const page = end.current?.closest("main");
    if (!page) return;
    const look = () => {
      follows.current =
        page.scrollHeight - page.scrollTop - page.clientHeight < 60;
    };
    page.addEventListener("scroll", look, { passive: true });
    return () => page.removeEventListener("scroll", look);
  }, []);

  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!sending) void skink.say(session);
  };

  return (
    <div className="phone-chat">
      <button type="button" className="phone-back" onClick={() => skink.back()}>
        ‹ List
      </button>
      <h1 className="phone-hidden">{name}</h1>
      <div className="phone-turns">
        {!loaded && !turns.length && <p className="phone-quiet">Opening…</p>}
        {turns.map((turn, index) => (
          // Turns are only ever added at the end.
          // biome-ignore lint/suspicious/noArrayIndexKey: their place is what they are
          <article key={index}>
            <h2>{turn.question}</h2>
            <Answer text={turn.answer.trim()} />
            {busy && !question && index === turns.length - 1 && (
              <div className="phone-step">
                <p>{turn.step || "Starting…"}</p>
                <button type="button" onClick={() => skink.stop(session)}>
                  Stop
                </button>
              </div>
            )}
          </article>
        ))}
        {question && (
          <Asked
            key={question.id}
            question={question}
            answer={(yes) => skink.answer(question.id, yes)}
          />
        )}
        <div ref={end} />
      </div>
      <form className="phone-reply" onSubmit={send}>
        <p role="alert">{unsent}</p>
        <div>
          <textarea
            aria-label="Reply"
            placeholder="Reply"
            rows={1}
            maxLength={8000}
            value={draft}
            onChange={(event) => skink.write(session, event.target.value)}
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || sending}
          >
            <Spiral />
          </button>
        </div>
      </form>
    </div>
  );
}

/** Skink's words, with bold as bold. Never as HTML, and links stay words. */
function Answer({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="phone-answer">
      {text.split(/\n{2,}/).map((part, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the words only grow
        <p key={index}>
          <Bold text={part} />
        </p>
      ))}
    </div>
  );
}

/** Every second part was between two pairs of stars. */
function Bold({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/).map((words, index) => {
    const Tag = index % 2 ? "strong" : "span";
    // biome-ignore lint/suspicious/noArrayIndexKey: the words only grow
    return <Tag key={index}>{words}</Tag>;
  });
}

function Words({ parts }: { parts: Part[] }) {
  return parts.map((part, index) =>
    typeof part === "string" ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: a sentence never changes
      <Fragment key={index}>{part}</Fragment>
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: a sentence never changes
      <bdi key={index}>“{part.quote}”</bdi>
    ),
  );
}

function What({ ask }: { ask: PageAsk }) {
  const long = longText(ask);
  const several = ask.steps.length > 1;
  const empty = stillEmpty({
    empty: [...new Set(ask.steps.flatMap((step) => step.empty))],
  });
  return (
    <>
      <p>
        {several ? (
          heading(ask)
        ) : (
          <Words parts={long === null ? sentence(ask) : longSentence(ask)} />
        )}
      </p>
      {!several &&
        ask.steps[0] &&
        warnings(ask.steps[0]).map((warning) => (
          <strong key={warning}>{warning}</strong>
        ))}
      {empty && (
        <strong>
          <Words parts={empty} />
        </strong>
      )}
      {long !== null && (
        <blockquote>
          <bdi>“{long}”</bdi>
        </blockquote>
      )}
      {several && (
        <ol>
          {ask.steps.map((step, index) => {
            const { what, where } = listed(step);
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: the steps never change
              <li key={index}>
                <Words parts={what} /> <Words parts={where} />
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}

function Asked({
  question,
  answer,
}: {
  question: Question;
  answer: (yes: boolean) => void;
}) {
  const ask = readAsk(question.toolCall);
  // Letters that can’t be seen, or turn others around, can’t be checked here.
  const hidden = ask?.steps.some((step) => /[\p{Cf}\p{Co}]/u.test(step.text));
  const here = ask && !hidden && question.plain && !question.atTheComputer;
  // A tap just as it appears was meant for something else.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <section className="phone-question" aria-label="Skink’s question">
      <div role="alert">
        {ask ? <What ask={ask} /> : <p>Skink has a question.</p>}
      </div>
      {here ? (
        <div className="phone-answers">
          <button
            type="button"
            className="phone-main"
            disabled={!ready}
            onClick={() => answer(true)}
          >
            {allowLabel(ask)}
          </button>
          <button type="button" disabled={!ready} onClick={() => answer(false)}>
            Deny
          </button>
        </div>
      ) : (
        <p>This one waits for you at the computer.</p>
      )}
    </section>
  );
}
