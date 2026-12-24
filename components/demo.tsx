"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { putLine } from "@/lib/line-place";
import { CoveClay } from "./cove-clay";
import { Border, Spiral } from "./line";
import { Library, Pasta, Seeds, Walden } from "./pages";

// The app's window (skink-gecko's DESIGN.md), with made-up tasks and sites.
// Tasks are tabs: each one keeps its page and its conversation.

type Id = "pottery" | "library" | "seeds" | "walden" | "pasta";

/** new: not started. look: Skink has the page. answer: it waits for a yes.
 * act: it fills in the form. denied: the person said no. yours: the person has
 * the page, until they hand it back. done: answered. */
type Stage = "new" | "look" | "answer" | "act" | "denied" | "yours" | "done";

const TASKS: Record<Id, { name: string; site: string; path: string }> = {
  pottery: {
    name: "Book Saturday’s pottery class at Cove Clay for two",
    site: "coveclay.example",
    path: "/workshops",
  },
  library: {
    name: "When does Fellside Library close on Saturday?",
    site: "fellside.example",
    path: "/hours",
  },
  seeds: {
    name: "Which seeds can I sow in January?",
    site: "hollinseeds.example",
    path: "/calendar",
  },
  walden: {
    name: "Read Walden, chapter 3",
    site: "walden.example",
    path: "/reading",
  },
  pasta: {
    name: "Find a simple weeknight pasta recipe",
    site: "marrow.example",
    path: "/lemon-chickpea",
  },
};

const RELICS = "What does he mean by “relics”?";
const ASKED = { name: "Robin", seats: "2" };

const START: Record<Id, Stage> = {
  pottery: "new",
  library: "done",
  seeds: "done",
  walden: "new",
  pasta: "new",
};

const works = (stage: Stage) => stage === "look" || stage === "act";

function status(id: Id, stage: Stage): string | null {
  if (stage === "answer") return "Needs your answer";
  if (stage === "act") return "Filling in the form";
  return stage === "look" ? `Reading ${TASKS[id].site}` : null;
}

export function Demo({ download }: { download: string }) {
  const [open, setOpen] = useState<Id | null>(null);
  const [stages, setStages] = useState(START);
  const [completed, setCompleted] = useState<Id[]>([]);
  const [name, setName] = useState("");
  const [seats, setSeats] = useState("");
  const pane = useRef<HTMLDivElement>(null);

  // The pressed button can disappear with its step, so keep focus in the window.
  function show(id: Id | null) {
    setOpen(id);
    pane.current?.focus({ preventScroll: true });
  }

  function go(id: Id, stage: Stage) {
    setStages((all) => ({ ...all, [id]: stage }));
    show(id);
  }

  // Skink goes on with a task whichever one is open.
  const { pottery, walden, pasta } = stages;
  useEffect(() => {
    const next = (stage: Stage) =>
      setStages((all) => ({ ...all, pottery: stage }));
    if (pottery === "look") {
      const timer = setTimeout(() => next("answer"), 3200);
      return () => clearTimeout(timer);
    }
    if (pottery !== "act") return;
    const timers = [
      setTimeout(() => setName((now) => now.trim() || ASKED.name), 700),
      setTimeout(() => setSeats(ASKED.seats), 1500),
      setTimeout(() => next("done"), 2600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [pottery]);

  useEffect(() => {
    if (walden !== "look") return;
    const timer = setTimeout(
      () => setStages((all) => ({ ...all, walden: "done" })),
      2600,
    );
    return () => clearTimeout(timer);
  }, [walden]);

  useEffect(() => {
    if (pasta !== "look") return;
    const timer = setTimeout(
      () => setStages((all) => ({ ...all, pasta: "done" })),
      3200,
    );
    return () => clearTimeout(timer);
  }, [pasta]);

  // Once a task has been opened, Skink’s line is here whenever the sample is in
  // view.
  const started = open !== null || pottery !== "new";
  useEffect(() => {
    if (!started || !pane.current) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.6) putLine("sample");
      },
      { threshold: 0.6 },
    );
    watch.observe(pane.current);
    return () => watch.disconnect();
  }, [started]);

  function restart() {
    setStages(START);
    setCompleted([]);
    setName("");
    setSeats("");
    show(null);
  }

  function complete(id: Id) {
    setCompleted((all) => [...all, id]);
    show(null);
  }

  // Use the page while Skink has it, and it's yours.
  function take() {
    if (open && (has || stage === "denied")) {
      setStages((all) => ({ ...all, [open]: "yours" }));
    }
  }

  function undo(id: Id) {
    setCompleted((all) => all.filter((one) => one !== id));
    pane.current?.focus({ preventScroll: true });
  }

  const stage = open ? stages[open] : "new";
  const finished = open && stage === "done" && !completed.includes(open);
  const has = works(stage) || stage === "answer";
  const mine = stage === "yours" || stage === "denied";
  // Only what's left to do: the person may have filled some of it in.
  const steps = [
    !name.trim() && `Type “${ASKED.name}” in “Name”`,
    seats !== ASKED.seats && "Press “2 seats” under “Seats”",
    "Press “Reserve, pay at the studio”",
  ].filter((step) => step !== false);
  const pages: Record<Id, ReactNode> = {
    pottery:
      pottery === "done" ? (
        <div className="coveThanks">
          <h3>See you Saturday, {name.trim()}.</h3>
          <p>
            Intro to the wheel, 10 a.m.
            <br />
            {seats === "1" ? "One seat, $68" : "Two seats, $136"}
            <br />
            Pay at the studio
          </p>
        </div>
      ) : (
        <CoveClay
          name={name}
          seats={seats}
          onName={setName}
          onSeats={setSeats}
          onReserve={() => go("pottery", "done")}
        />
      ),
    library: <Library />,
    seeds: <Seeds />,
    walden: <Walden marked={walden === "done"} />,
    pasta: <Pasta />,
  };

  const list = (
    <ul className="tasks" aria-label="Tasks">
      {open && (
        <li className="new">
          <button type="button" onClick={() => show(null)}>
            New task
          </button>
        </li>
      )}
      {(["library", "seeds", "walden", "pottery", "pasta"] as const).map(
        (id) => {
          const idea = id === "pasta" && pasta === "new";
          if (id === "pottery" && pottery === "new") return null;
          const says = status(id, stages[id]);
          const over = completed.includes(id);
          return (
            <li className={idea ? "idea" : over ? "over" : undefined} key={id}>
              <button
                type="button"
                aria-current={id === open || undefined}
                onClick={() => (idea ? go(id, "look") : show(id))}
              >
                {TASKS[id].name}
                {says && (
                  <span
                    className={stages[id] === "answer" ? "needs" : undefined}
                  >
                    {says}
                  </span>
                )}
              </button>
              {over && (
                <p>
                  Completed
                  <button
                    type="button"
                    aria-label={`Undo completing ${TASKS[id].name}`}
                    onClick={() => undo(id)}
                  >
                    Undo
                  </button>
                </p>
              )}
            </li>
          );
        },
      )}
    </ul>
  );

  return (
    <div className="demo">
      <div
        className={`window skink ${open ? "open" : "start"}`}
        data-stage={stage}
        ref={pane}
        tabIndex={-1}
      >
        <span className="traffic" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>

        {!open && (
          <div className="next">
            {pottery === "new" ? (
              <div className="nextBox">
                <p>{TASKS.pottery.name}</p>
                <button
                  type="button"
                  className="go"
                  onClick={() => go("pottery", "look")}
                >
                  Go
                </button>
              </div>
            ) : (
              <a
                className="nextBox last"
                href={download}
                aria-label="What’s next? Download Skink for Mac"
              >
                <span className="ask">What’s next?</span>
                <span>Download Skink for Mac</span>
                <span className="main lined here">
                  Download
                  <Border tail={30} steps={40} />
                </span>
              </a>
            )}
            {list}
            {pottery !== "new" && (
              <button type="button" className="plain again" onClick={restart}>
                Start again
              </button>
            )}
          </div>
        )}

        {open && (
          <>
            {list}
            <p className="where">
              {TASKS[open].site}
              <span>{TASKS[open].path}</span>
            </p>
            <div
              className={`page${has ? " has" : ""}`}
              key={open}
              onClickCapture={take}
              onKeyDownCapture={(event) => {
                // Typing takes it; moving round or a shortcut doesn't.
                const types =
                  event.key.length === 1 || event.key === "Backspace";
                if (types && !event.metaKey && !event.ctrlKey) take();
              }}
            >
              {pages[open]}
              <Border tail={12} steps={40} />
            </div>
            <div className="talk">
              {!finished && (
                <button
                  type="button"
                  className="back"
                  onClick={() => show(null)}
                >
                  ‹ List
                </button>
              )}
              <div className="said" aria-live="polite">
                <Said id={open} stage={stage} />
                {works(stage) && (
                  <span className="heard">Skink has the page</span>
                )}
                {stage === "answer" && (
                  <span className="heard">
                    {TASKS[open].name}: needs your answer
                  </span>
                )}
                {mine && <span className="heard">You have the page</span>}
              </div>
              {open === "pottery" && stage === "answer" && (
                <section className="wants" aria-labelledby="wants">
                  <p id="wants">
                    Skink wants to do {steps.length}{" "}
                    {steps.length === 1 ? "thing" : "things"} on{" "}
                    {TASKS[open].site}
                  </p>
                  <ol>
                    {steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <p className="did">This sends a form.</p>
                  <button
                    type="button"
                    className="go"
                    onClick={() => go("pottery", "act")}
                  >
                    {steps.length === 1
                      ? "Allow"
                      : steps.length === 2
                        ? "Allow both"
                        : "Allow all 3"}
                  </button>
                  <button
                    type="button"
                    className="plain"
                    onClick={() => go("pottery", "denied")}
                  >
                    Deny
                  </button>
                </section>
              )}
              {open === "walden" && stage === "new" ? (
                <div className="reply asking">
                  <p>{RELICS}</p>
                  <button
                    type="button"
                    className="go"
                    onClick={() => go("walden", "look")}
                  >
                    Send
                    <Spiral />
                  </button>
                </div>
              ) : mine ? (
                <div className="reply back-to-skink">
                  <button
                    type="button"
                    aria-label="Hand back the page"
                    onClick={() => go(open, "look")}
                  >
                    <Spiral />
                  </button>
                </div>
              ) : (
                <div className="reply" aria-hidden="true">
                  {!has && <Spiral />}
                </div>
              )}
              <div className="finish">
                {finished && (
                  <button
                    type="button"
                    className="plain"
                    onClick={() => complete(open)}
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      <p className="small demoNote">
        A sample with made-up tasks. Nothing leaves this page.
      </p>
    </div>
  );
}

/** The conversation: your words, the answer, and what Skink did. The page is
 * the answer, so the words stay few. */
function Said({ id, stage }: { id: Id; stage: Stage }) {
  const { name, site } = TASKS[id];
  if (id === "walden") {
    if (stage === "new") return null;
    return (
      <>
        <p className="yours">{RELICS}</p>
        {stage === "done" ? (
          <p>
            Things kept because someone treasured them. A relic usually sits in
            a case, but anyone can carry a sentence around.
          </p>
        ) : (
          stage === "look" && <p className="did">Reading the page</p>
        )}
      </>
    );
  }
  return (
    <>
      <p className="yours">{name}</p>
      {id === "library" && (
        <p>At 1 this week. Most Saturdays it’s open until 5.</p>
      )}
      {id === "seeds" && <p>These four, all indoors.</p>}
      {id === "pottery" && stage === "done" && (
        <p>Booked. You pay at the studio.</p>
      )}
      <p className="did">Opened {site}</p>
      {stage === "denied" && <p>Nothing was sent.</p>}
    </>
  );
}
