"use client";

import { useEffect, useRef, useState } from "react";
import { putLine } from "@/lib/line-place";
import { CoveClay } from "./cove-clay";
import { Border, Spiral } from "./line";

// The app's window (skink-gecko's DESIGN.md), with made-up tasks and a made-up
// studio. The words are the app's own.

const TASK = "Book Saturday’s pottery class at Cove Clay for two, as Robin";
const SITE = "coveclay.example";
const ASKED = { name: "Robin", seats: "2" };

/** ask: nothing open yet. look: Skink reads the page. answer: it waits for a
 * yes. act: it fills in the form. booked: the studio has it. yours: a no. */
type Stage = "ask" | "look" | "answer" | "act" | "booked" | "yours";

const OTHERS = ["Which seeds can I sow in January?", "Night trains to Lisbon"];
const IDEAS = [
  "Find a simple weeknight pasta recipe",
  "Look up a weekend hike",
];

const STATUS: Partial<Record<Stage, string>> = {
  look: `Reading ${SITE}`,
  answer: "Needs your answer",
  act: "Filling in the form",
};

export function Demo() {
  const [stage, setStage] = useState<Stage>("ask");
  const [name, setName] = useState("");
  const [seats, setSeats] = useState("");
  const pane = useRef<HTMLDivElement>(null);

  // The pressed button disappears with its step, so keep focus in the window.
  function go(next: Stage) {
    setStage(next);
    pane.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (stage === "look") {
      const timer = setTimeout(() => setStage("answer"), 3200);
      return () => clearTimeout(timer);
    }
    if (stage !== "act") return;
    const timers = [
      setTimeout(() => setName(ASKED.name), 700),
      setTimeout(() => setSeats(ASKED.seats), 1500),
      setTimeout(() => setStage("booked"), 2600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [stage]);

  // Once Skink has started here, its line is here whenever this is in view.
  useEffect(() => {
    if (stage === "ask" || !pane.current) return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) putLine("sample");
      },
      { threshold: 0.6 },
    );
    watch.observe(pane.current);
    return () => watch.disconnect();
  }, [stage]);

  function restart() {
    setName("");
    setSeats("");
    go("ask");
  }

  const has = stage === "look" || stage === "answer" || stage === "act";

  return (
    <div className="demo">
      <div
        className={`window skink ${stage === "ask" ? "start" : "open"}`}
        data-stage={stage}
        ref={pane}
        tabIndex={-1}
      >
        <span className="traffic" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>

        {stage === "ask" ? (
          <div className="next">
            <div className="nextBox">
              <p>{TASK}</p>
              <button type="button" className="go" onClick={() => go("look")}>
                Go
              </button>
            </div>
            <Tasks stage={stage} />
          </div>
        ) : (
          <>
            <Tasks stage={stage} />
            <p className="where">
              {SITE}
              <span>/workshops</span>
            </p>
            <div className={`page${has ? " has" : ""}`}>
              {stage === "booked" ? (
                <div className="coveThanks">
                  <h3>See you Saturday, {name.trim()}.</h3>
                  <p>
                    Intro to the wheel, 10 a.m.
                    <br />
                    {seats === "1" ? "One seat, $68" : "Two seats, $136"}. Pay
                    at the studio.
                  </p>
                </div>
              ) : (
                <CoveClay
                  name={name}
                  seats={seats}
                  inert={has}
                  onName={setName}
                  onSeats={setSeats}
                  onReserve={() => go("booked")}
                />
              )}
              <Border tail={12} steps={40} />
            </div>
            <div className="talk">
              <div aria-live="polite">
                <p className="yours">{TASK}</p>
                {(stage === "look" || stage === "answer") && (
                  <p className="did">Opened {SITE}</p>
                )}
                {stage === "act" && <p className="did">Filling in the form</p>}
                {stage === "booked" && (
                  <>
                    <p>Booked. You pay at the studio.</p>
                    <p className="did">Opened {SITE} and sent the form</p>
                  </>
                )}
                {stage === "yours" && (
                  <p>Nothing was filled in or sent. The page is yours.</p>
                )}
              </div>
              {stage === "answer" && (
                <fieldset className="wants">
                  <legend>Skink wants to do 3 things on {SITE}</legend>
                  <ol>
                    <li>Type “{ASKED.name}” in “Name”</li>
                    <li>Press “2 seats” under “Seats”</li>
                    <li>Press “Reserve, pay at the studio”</li>
                  </ol>
                  <p className="did">This sends a form.</p>
                  <button
                    type="button"
                    className="go"
                    onClick={() => go("act")}
                  >
                    Allow all 3
                  </button>
                  <button
                    type="button"
                    className="plain"
                    onClick={() => go("yours")}
                  >
                    Deny
                  </button>
                </fieldset>
              )}
              {(stage === "booked" || stage === "yours") && (
                <button type="button" className="plain" onClick={restart}>
                  Start again
                </button>
              )}
              <div className="reply" aria-hidden="true">
                {!has && <Spiral />}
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

function Tasks({ stage }: { stage: Stage }) {
  return (
    <ul className="tasks" aria-label="Tasks">
      {stage !== "ask" && <li className="new">New task</li>}
      {OTHERS.map((task) => (
        <li key={task}>{task}</li>
      ))}
      {stage !== "ask" && (
        <li className="current">
          {TASK}
          {STATUS[stage] && (
            <span className={stage === "answer" ? "needs" : undefined}>
              {STATUS[stage]}
            </span>
          )}
        </li>
      )}
      {IDEAS.map((task) => (
        <li className="idea" key={task}>
          {task}
        </li>
      ))}
    </ul>
  );
}
