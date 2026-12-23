"use client";

import { useEffect, useRef, useState } from "react";
import { CoveClay } from "./cove-clay";
import { Mark } from "./mark";
import { AppWindow } from "./window";

const STUDIOS = [
  { name: "Bay Studio", result: "$110 · Sold out" },
  { name: "Cove Clay", result: "$136 · 3 spots left" },
  { name: "East Ridge", result: "$170 · 5 spots left" },
];

type Stage = "ask" | "checking" | "found" | "visit" | "booked";

// In the app, the person gives Skink the name in chat.
const SAMPLE = { name: "Robin", seats: "2" };

const ADDRESS: Record<Stage, string> = {
  ask: "Skink home",
  checking: "Comparing classes",
  found: "Comparing classes",
  visit: "coveclay.example / workshops",
  booked: "coveclay.example / workshops",
};

function Task() {
  const [stage, setStage] = useState<Stage>("ask");
  const [checked, setChecked] = useState(0);
  const [name, setName] = useState("");
  const [seats, setSeats] = useState("");
  const [bySkink, setBySkink] = useState(false);
  const [asking, setAsking] = useState(false);
  const [declined, setDeclined] = useState(false);
  const pane = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLDivElement>(null);

  // The pressed button disappears with its step, so keep focus in the window.
  function go(next: Stage) {
    setStage(next);
    pane.current?.focus({ preventScroll: true });
  }

  function focusPane() {
    pane.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (asking) question.current?.focus({ preventScroll: true });
  }, [asking]);

  useEffect(() => {
    if (stage !== "checking") return;
    const timer = setTimeout(
      () => {
        if (checked < STUDIOS.length) setChecked(checked + 1);
        else setStage("found");
      },
      checked < STUDIOS.length ? 750 : 350,
    );
    return () => clearTimeout(timer);
  }, [stage, checked]);

  function restart() {
    setChecked(0);
    setName("");
    setSeats("");
    setBySkink(false);
    setAsking(false);
    setDeclined(false);
    go("ask");
  }

  const proposed = {
    name: name.trim() || SAMPLE.name,
    seats: seats || SAMPLE.seats,
  };

  function askSkink() {
    setAsking(true);
  }

  // One answer covers filling in the form and sending it. After a no, Skink
  // has touched nothing, and the person's own Reserve never brings a question.
  function answer(yes: boolean) {
    setAsking(false);
    if (yes) {
      setName(proposed.name);
      setSeats(proposed.seats);
      setBySkink(true);
      go("booked");
    } else {
      setDeclined(true);
      focusPane();
    }
  }

  return (
    <>
      <AppWindow address={ADDRESS[stage]}>
        <div
          className={`pane${stage === "visit" ? " visiting" : ""}`}
          ref={pane}
          tabIndex={-1}
          aria-live={asking ? "off" : "polite"}
        >
          {stage === "ask" && (
            <div className="inner">
              <h3 className="serif">What’s next?</h3>
              <div className="compose">
                <p>
                  Find a beginner pottery class near Fairfax this Saturday for
                  two people, under $150 total.
                </p>
                <button
                  type="button"
                  className="main"
                  onClick={() => go("checking")}
                >
                  Find a class
                </button>
              </div>
            </div>
          )}

          {(stage === "checking" || stage === "found") && (
            <div className="inner">
              <h3 className="serif">
                {stage === "found"
                  ? "Here’s what I found."
                  : "Checking three studios…"}
              </h3>
              <ul className="rules">
                {STUDIOS.map(({ name: studio, result }, index) => (
                  <li key={studio}>
                    <b>{studio}</b>
                    {index < checked ? (
                      <span>{result}</span>
                    ) : (
                      <span className="spinning" />
                    )}
                  </li>
                ))}
              </ul>
              {stage === "found" && (
                <>
                  <p>
                    Cove Clay has two seats for $136, including materials. It’s
                    the lowest price still available.
                  </p>
                  <div className="actions">
                    <button
                      type="button"
                      className="main"
                      onClick={() => go("visit")}
                    >
                      View class
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {stage === "visit" && (
            <>
              <CoveClay
                name={name}
                seats={seats}
                inert={asking}
                onName={setName}
                onSeats={setSeats}
                onReserve={() => go("booked")}
              />
              <div className="askBar" inert={asking}>
                <Mark size={22} />
                <p>
                  {declined
                    ? "Nothing was filled in or sent. The form is yours."
                    : "Fill in the form yourself, or ask Skink."}
                </p>
                <button type="button" className="alt" onClick={askSkink}>
                  Ask Skink to book it
                </button>
              </div>
            </>
          )}

          {stage === "visit" && asking && (
            <div
              className="question"
              ref={question}
              role="alertdialog"
              aria-labelledby="askTitle"
              aria-describedby="askDetail"
              tabIndex={-1}
            >
              <h3 id="askTitle">
                Your agent wants to do this on coveclay.example:
              </h3>
              <ul className="rules" id="askDetail">
                <li>
                  <b>Type</b>
                  <span>“{proposed.name}” into Name</span>
                </li>
                <li>
                  <b>Click</b>
                  <span>{proposed.seats}, under Seats</span>
                </li>
                <li>
                  <b>Click</b>
                  <span>Reserve, pay at the studio</span>
                </li>
              </ul>
              <p className="small">
                Cove Clay gets the class, seats and name. It never gets your
                $150 limit or what the other studios charge.
              </p>
              <p className="small">Sends a form: always asks.</p>
              <div className="actions">
                <button
                  type="button"
                  className="alt"
                  onClick={() => answer(false)}
                >
                  No
                </button>
                <button
                  type="button"
                  className="main"
                  onClick={() => answer(true)}
                >
                  Yes
                </button>
              </div>
            </div>
          )}

          {stage === "booked" && (
            <div className="inner">
              <h3 className="serif">Saturday’s planned.</h3>
              <div className={`receipt${bySkink ? "" : " single"}`}>
                <div>
                  <h4>coveclay.example received</h4>
                  <p>class = Intro to the wheel</p>
                  <p>seats = {seats}</p>
                  <p>name = {name}</p>
                </div>
                {bySkink && (
                  <div>
                    <h4>What stayed with you</h4>
                    <p>Your request, and its $150 limit</p>
                    <p>What the other studios charge</p>
                  </div>
                )}
              </div>
              <div className="actions">
                <button type="button" className="alt" onClick={restart}>
                  Start again
                </button>
              </div>
            </div>
          )}
        </div>
      </AppWindow>
      {(stage === "visit" || stage === "booked") && (
        <p className="small demoNote">
          In the real app, you’d ask Skink in chat and tell it the name to use.
          The “Ask Skink to book it” button stands in for that, with a sample
          name.
        </p>
      )}
    </>
  );
}

function SharedLink() {
  const [asked, setAsked] = useState(false);

  return (
    <AppWindow address="Walden · Chapter 3, Reading">
      <div className="read">
        <p>
          <mark>A written word is the choicest of relics.</mark> It is something
          at once more intimate with us and more universal than any other work
          of art. It is the work of art nearest to life itself.
        </p>
      </div>
      <div className="dock" aria-live="polite">
        <Mark size={33} />
        {asked ? (
          <p>
            Thoreau is ranking writing above painting and sculpture. A relic
            usually sits in a case, but a sentence can be read, repeated and
            carried around by anyone.
          </p>
        ) : (
          <>
            <p>
              <b>Opening a link doesn’t send the page to a model.</b>
              <span className="small">Skink waits until you ask.</span>
            </p>
            <button
              type="button"
              className="main"
              onClick={() => setAsked(true)}
            >
              What does he mean by “relics”?
            </button>
          </>
        )}
      </div>
    </AppWindow>
  );
}

export function Demo() {
  const [view, setView] = useState<"task" | "link">("task");

  return (
    <div className="demo">
      {view === "task" ? <Task /> : <SharedLink />}
      <div className="switcher">
        <button
          type="button"
          aria-pressed={view === "task"}
          onClick={() => setView("task")}
        >
          Give it a job
        </button>
        <button
          type="button"
          aria-pressed={view === "link"}
          onClick={() => setView("link")}
        >
          Open a link
        </button>
        <span>Sample data. Nothing leaves this page.</span>
      </div>
    </div>
  );
}
