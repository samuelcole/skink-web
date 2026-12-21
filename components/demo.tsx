"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "./mark";
import { AppWindow } from "./window";

const STUDIOS = [
  { name: "Bay Studio", result: "$110 · Sold out" },
  { name: "Cove Clay", result: "$136 · 3 spots left" },
  { name: "East Ridge", result: "$170 · 5 spots left" },
];

type Stage = "ask" | "checking" | "found" | "approve" | "booked" | "declined";

const ADDRESS: Record<Stage, string> = {
  ask: "Skink home",
  checking: "Comparing classes",
  found: "Comparing classes",
  approve: "coveclay.example / workshops",
  booked: "coveclay.example / workshops",
  declined: "coveclay.example / workshops",
};

function Task() {
  const [stage, setStage] = useState<Stage>("ask");
  const [checked, setChecked] = useState(0);
  const pane = useRef<HTMLDivElement>(null);

  // The pressed button disappears with its step, so keep focus in the window.
  function go(next: Stage) {
    setStage(next);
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
    go("ask");
  }

  return (
    <AppWindow address={ADDRESS[stage]}>
      <div className="pane" ref={pane} tabIndex={-1} aria-live="polite">
        {stage === "ask" && (
          <div className="inner">
            <h3 className="serif">What’s next?</h3>
            <div className="compose">
              <p>
                Find a beginner pottery class near Fairfax this Saturday for two
                people, under $150 total.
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
              {STUDIOS.map(({ name, result }, index) => (
                <li key={name}>
                  <b>{name}</b>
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
                    onClick={() => go("approve")}
                  >
                    Reserve two seats
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {stage === "approve" && (
          <div className="inner question">
            <h3>Your agent wants to do this on coveclay.example:</h3>
            <ul className="rules">
              <li>
                <b>Choose</b>
                <span>Intro to the wheel, Saturday 10 a.m.</span>
              </li>
              <li>
                <b>Enter</b>
                <span>2 seats, under “Robin”</span>
              </li>
              <li>
                <b>Press</b>
                <span>Reserve, pay at the studio</span>
              </li>
            </ul>
            <p className="small">Sends a form: always asks.</p>
            <div className="actions">
              <button
                type="button"
                className="alt"
                onClick={() => go("declined")}
              >
                No
              </button>
              <button
                type="button"
                className="main"
                onClick={() => go("booked")}
              >
                Yes
              </button>
            </div>
          </div>
        )}

        {stage === "booked" && (
          <div className="inner">
            <h3 className="serif">Saturday’s planned.</h3>
            <div className="receipt">
              <div>
                <h4>coveclay.example received</h4>
                <p>class = Intro to the wheel</p>
                <p>seats = 2</p>
                <p>name = Robin</p>
              </div>
              <div>
                <h4>What stayed with you</h4>
                <p>Your request, and its $150 limit</p>
                <p>What the other studios charge</p>
              </div>
            </div>
            <div className="actions">
              <button type="button" className="alt" onClick={restart}>
                Start again
              </button>
            </div>
          </div>
        )}

        {stage === "declined" && (
          <div className="inner">
            <h3 className="serif">Nothing was sent.</h3>
            <p>
              The page is still open. Change the plan, or fill in the form
              yourself.
            </p>
            <div className="actions">
              <button type="button" className="alt" onClick={restart}>
                Start again
              </button>
              <button
                type="button"
                className="main"
                onClick={() => go("approve")}
              >
                Ask me again
              </button>
            </div>
          </div>
        )}
      </div>
    </AppWindow>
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
