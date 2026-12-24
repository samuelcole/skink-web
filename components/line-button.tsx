import type { CSSProperties, ReactNode } from "react";

// Skink's line, as the app draws it (ui/next/line.ts in samuelcole/skink-gecko):
// a spiral at rest, or a border that goes round after its own tail and never
// closes. Here it leaves the spiral once, then goes round the button. It's all
// CSS, so it needs no script, and Reduce Motion holds it still.

const SPIRAL =
  "M10.5 7.8L10.5 8.3L10.3 9.1L10.1 9.5L9.6 10.1L9.2 10.5L8.6 10.9L8.1 11.1L7.6 11.2L6.8 11.3L6.3 11.2L5.6 11.0L5.1 10.8L4.5 10.4L4.1 10.0L3.8 9.6L3.4 8.9L3.2 8.4L3.0 7.7L3.0 7.2L3.0 6.4L3.1 5.9L3.3 5.4L3.6 4.7L3.9 4.2L4.3 3.6L4.7 3.3L5.3 2.8L5.7 2.5L6.2 2.3L6.9 2.0L7.5 1.9L8.2 1.8L8.7 1.8L9.5 1.9L10.0 2.0L10.5 2.1L11.2 2.4L11.7 2.6L12.3 3.0L12.7 3.4L13.3 3.9L13.6 4.3L13.9 4.8L14.3 5.4L14.5 5.9L14.8 6.6L14.9 7.1L15.0 7.8L15.0 8.4L15.0 8.9L14.9 9.7L14.8 10.2L14.6 10.9L14.4 11.4L14.0 12.0L13.7 12.5L13.3 12.9L12.8 13.4L12.4 13.8L11.8 14.2L11.4 14.5L10.7 14.8L10.2 15.1L9.7 15.3L9.0 15.5L8.5 15.7L7.8 15.9L7.3 16.0L6.5 16.1L6.0 16.2";

/** How much of the way round is drawn; the rest stays open. */
const LONG = 91;
const TAIL = 45;
const STEPS = 48;
/** It starts on the right, where the spiral is. */
const DOOR = 47;

// The head is one long piece. The tail is short ones, each fainter and thinner.
const PIECES = Array.from({ length: STEPS + 1 }, (_, i) => {
  if (i === 0) return { long: LONG - TAIL, back: 0, width: 2, strength: 1 };
  const left = 1 - (i - 0.5) / STEPS;
  return {
    long: TAIL / STEPS,
    back: LONG - TAIL + ((i - 1) * TAIL) / STEPS,
    width: 0.7 + 1.3 * left,
    strength: left * left * (3 - 2 * left),
  };
});

export function LineButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a className="main lined" href={href}>
      {children}
      <svg className="spiral" viewBox="0 0 18 18" aria-hidden="true">
        <path d={SPIRAL} pathLength={100} />
      </svg>
      <svg className="round" aria-hidden="true">
        {PIECES.map(({ long, back, width, strength }, i) => (
          <rect
            key={back}
            pathLength={100}
            strokeWidth={width}
            strokeDasharray={`${long} ${100 - long}`}
            strokeLinecap={i === 0 ? "round" : "butt"}
            style={
              {
                "--at": back + long - DOOR,
                "--strength": strength,
                "--late": `${(back / LONG) * 0.45}s`,
              } as CSSProperties
            }
          />
        ))}
      </svg>
    </a>
  );
}
