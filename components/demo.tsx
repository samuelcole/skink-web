"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./mark";
import { AppWindow } from "./window";

const STUDIOS = [
  { name: "Bay Studio", result: "$110 · Sold out" },
  { name: "Cove Clay", result: "$136 · 3 spots left" },
  { name: "East Ridge", result: "$170 · 5 spots left" },
];

type Stage = "ask" | "checking" | "found" | "visit" | "booked";
type FilledBy = "self" | "skink" | null;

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
  const [seats, setSeats] = useState("2");
  const [filledBy, setFilledBy] = useState<FilledBy>(null);
  const [asking, setAsking] = useState(false);
  const [declinedOnce, setDeclinedOnce] = useState(false);
  const pane = useRef<HTMLDivElement>(null);

  // The pressed button disappears with its step, so keep focus in the window.
  function go(next: Stage) {
    setStage(next);
    pane.current?.focus({ preventScroll: true });
  }

  function focusPane() {
    pane.current?.focus({ preventScroll: true });
  }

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
    setSeats("2");
    setFilledBy(null);
    setAsking(false);
    setDeclinedOnce(false);
    go("ask");
  }

  function fillWithSkink() {
    setName("Robin");
    setSeats("2");
    setFilledBy("skink");
    setDeclinedOnce(false);
    focusPane();
  }

  function editName(value: string) {
    setName(value);
    setDeclinedOnce(false);
    if (!filledBy) setFilledBy("self");
  }

  function editSeats(value: string) {
    setSeats(value);
    setDeclinedOnce(false);
    if (!filledBy) setFilledBy("self");
  }

  function reserve() {
    if (filledBy === "skink") {
      setAsking(true);
      focusPane();
    } else {
      go("booked");
    }
  }

  function answer(yes: boolean) {
    setAsking(false);
    if (yes) go("booked");
    else {
      // After a no, the form is the person's: their own Reserve needs no question.
      setFilledBy("self");
      setDeclinedOnce(true);
      focusPane();
    }
  }

  return (
    <>
      <AppWindow address={ADDRESS[stage]}>
        <div className="pane" ref={pane} tabIndex={-1} aria-live="polite">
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

          {stage === "visit" && !asking && (
            <div className="inner">
              <div className="site">
                <span className="siteBadge">
                  <Mark size={16} />
                  Skink
                </span>
                <h3 className="serif">Intro to the wheel</h3>
                <p className="small">
                  Cove Clay · Saturday 10 a.m. · $136 for two, materials
                  included
                </p>
                {declinedOnce ? (
                  <p className="small" role="status">
                    Nothing was sent. Finish the form yourself, change it, or
                    ask Skink again.
                  </p>
                ) : (
                  filledBy === "skink" && (
                    <p className="small" role="status">
                      Skink filled this in with sample details. Check it, then
                      Reserve.
                    </p>
                  )
                )}
                <form
                  className="signup"
                  onSubmit={(event) => {
                    event.preventDefault();
                    reserve();
                  }}
                >
                  <label className="field">
                    Name
                    <input
                      value={name}
                      onChange={(event) => editName(event.target.value)}
                      placeholder="Your name"
                      autoComplete="off"
                    />
                  </label>
                  <label className="field">
                    Seats
                    <select
                      value={seats}
                      onChange={(event) => editSeats(event.target.value)}
                    >
                      <option value="1">1</option>
                      <option value="2">2</option>
                    </select>
                  </label>
                  <div className="actions">
                    <button
                      type="button"
                      className="alt"
                      onClick={fillWithSkink}
                    >
                      Ask Skink to fill this in
                    </button>
                    <button
                      type="submit"
                      className="main"
                      disabled={!name.trim()}
                    >
                      Reserve, pay at the studio
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {stage === "visit" && asking && (
            <div className="inner question">
              <h3>Your agent wants to do this on coveclay.example:</h3>
              <ul className="rules">
                <li>
                  <b>Choose</b>
                  <span>Intro to the wheel, Saturday 10 a.m.</span>
                </li>
                <li>
                  <b>Enter</b>
                  <span>
                    {seats} seat{seats === "1" ? "" : "s"}, under “{name}”
                  </span>
                </li>
                <li>
                  <b>Press</b>
                  <span>Reserve, pay at the studio</span>
                </li>
              </ul>
              <p className="small">
                Cove Clay gets the class, seats and name above. It never gets
                your $150 limit or what the other studios charge.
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
              <div className={`receipt${filledBy === "self" ? " single" : ""}`}>
                <div>
                  <h4>coveclay.example received</h4>
                  <p>class = Intro to the wheel</p>
                  <p>seats = {seats}</p>
                  <p>name = {name}</p>
                </div>
                {filledBy === "skink" && (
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
          In the real app, you’d ask Skink this in chat. The “Ask Skink to fill
          this in” button here stands in for that conversation.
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
