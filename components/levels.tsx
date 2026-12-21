"use client";

import { useState } from "react";

// Names and behavior match the app's acting levels.
const LEVELS = ["Only guide me", "Act with my OK", "Just do it"];

const ACTIONS = [
  { name: "Read the page", by: ["Does it", "Does it", "Does it"] },
  {
    name: "Click and type",
    by: ["Shows you where", "Asks first", "Does it"],
  },
  {
    name: "Pay, post, send or delete",
    by: ["Shows you where", "Asks first", "Asks first"],
  },
];

export function Levels() {
  const [level, setLevel] = useState(1);

  return (
    <div className="levels">
      <label htmlFor="level">
        <span>How far Skink may go</span>
        <output htmlFor="level">{LEVELS[level]}</output>
      </label>
      <input
        id="level"
        type="range"
        min={0}
        max={2}
        step={1}
        value={level}
        aria-valuetext={LEVELS[level]}
        onChange={(event) => setLevel(Number(event.target.value))}
      />
      <div className="ends" aria-hidden="true">
        <span>Shows me how</span>
        <span>Does it for me</span>
      </div>
      <ul className="rules" aria-live="polite">
        {ACTIONS.map(({ name, by }) => (
          <li key={name}>
            <b>{name}</b>
            <span className={by[level] === "Asks first" ? "asks" : undefined}>
              {by[level]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
