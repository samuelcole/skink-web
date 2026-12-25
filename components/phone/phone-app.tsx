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
  nameOf,
  pair,
  Refused,
  readInvitation,
  savedComputer,
} from "@/lib/phone/link";
import {
  type Chat,
  type Item,
  type Question,
  Skink,
  type State,
} from "@/lib/phone/skink";
import { Spiral } from "./spiral";

type Place =
  | { at: "start" }
  | { at: "none" }
  | { at: "invited"; host: string; code: string }
  | { at: "paired"; skink: Skink };

export function PhoneApp() {
  const [place, setPlace] = useState<Place>({ at: "start" });

  useEffect(() => {
    let gone = false;
    const start = async () => {
      const invited = readInvitation(location.hash);
      // The code goes from the address, so it isn't kept in the history.
      if (location.hash) history.replaceState(null, "", location.pathname);
      if (invited) return setPlace({ at: "invited", ...invited });
      const computer = await savedComputer().catch(() => undefined);
      if (!gone)
        setPlace(
          computer
            ? { at: "paired", skink: new Skink(computer) }
            : { at: "none" },
        );
    };
    const invitedAgain = () => location.hash && void start();
    void start();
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
  onPaired,
}: {
  host: string;
  code: string;
  onPaired: (computer: Computer) => void;
}) {
  const [state, setState] = useState<
    "asking" | "pairing" | "refused" | "failed"
  >("asking");
  const go = async () => {
    setState("pairing");
    try {
      onPaired(await pair({ host, code }, phoneName()));
    } catch (error) {
      setState(error instanceof Refused ? "refused" : "failed");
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
  const name = nameOf(host);
  return (
    <Message
      title={`Pair this phone with Skink on ${name === "this computer" ? name : `“${name}”`}?`}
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
          <small>{host}</small>
        </>
      }
    >
      You’ll see your tasks here, and can write to Skink. You can remove this
      phone on the computer at any time.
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
  if (state.way === "away") {
    return (
      <Message
        title="Can’t reach Skink"
        action={
          <button
            type="button"
            className="phone-main"
            onClick={() => void skink.connect()}
          >
            Try again
          </button>
        }
      >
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
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const { turns, question, status, loaded, unsent, sending, session } = chat;
  const length = turns.reduce(
    (sum, turn) => sum + turn.question.length + turn.answer.length,
    0,
  );
  // To the very end, so that nothing new is behind the reply.
  // biome-ignore lint/correctness/useExhaustiveDependencies: it follows what's added
  useEffect(() => {
    const page = end.current?.closest("main");
    page?.scrollTo({ top: page.scrollHeight });
  }, [length, question, unsent]);
  const busy = status === "running" || status === "queued";

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const words = text.trim();
    if (!words || sending) return;
    setText("");
    if (!(await skink.say(session, words))) setText((now) => now || words);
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
              <p className="phone-step">{turn.step || "Starting…"}</p>
            )}
          </article>
        ))}
        {question && (
          <Asked
            key={question.id}
            question={question}
            answer={(yes) => skink.answer(yes)}
          />
        )}
        <div ref={end} />
      </div>
      <form className="phone-reply" onSubmit={(event) => void send(event)}>
        <p role="alert">{unsent}</p>
        <div>
          <textarea
            aria-label="Reply"
            placeholder="Reply"
            rows={1}
            maxLength={8000}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (unsent) skink.changed(session);
            }}
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!text.trim() || sending}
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
  const here = ask && question.plain && !question.atTheComputer;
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
