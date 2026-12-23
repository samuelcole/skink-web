// The name and the pot are drawn for this site, not set in or traced from a font.
function Name() {
  return (
    <svg
      className="coveName"
      viewBox="-1 -5 286 270"
      role="img"
      aria-label="Cove Clay"
    >
      <g
        fill="currentColor"
        fillRule="evenodd"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path d="M84.0 13.3A49 51 0 1 0 84.0 86.7L79.1 85.4A41.5 45.5 0 1 1 79.1 14.6ZM91 67a33 34.5 0 1 0 66 0a33 34.5 0 1 0-66 0zM101.5 67a22.5 29 0 1 1 45 0a22.5 29 0 1 1-45 0zM159 34h12l19.5 50 18-50h7.5L191 101h-5zM229.5 69H281.5C282 46 270 32.5 252 32.5C233 32.5 220 47 220 67.5C220 88 233 101.5 254 101.5C265 101.5 274 98 280 92L278 87.5C272 92.5 265 95.5 257 95.5C240 95.5 230 85 229.5 69zM230 63.5C232 47 240 38 251.5 38C263 38 270.5 47 271 63.5z" />
        <path
          transform="translate(0 134)"
          d="M84.0 13.3A49 51 0 1 0 84.0 86.7L79.1 85.4A41.5 45.5 0 1 1 79.1 14.6ZM95 -3H106.5Q105 50 106.5 100H95Q96 50 95 -3zM 123 46 C 129 37 137 32.5 147 32.5 C 161 32.5 168 40 168 54 L 168 100 L 159 100 L 158.5 91 C 153 98 146 101.5 138 101.5 C 126 101.5 119 94 119 83 C 119 68 132 62 158.5 60.5 L 158.5 54 C 158.5 43 154 38 145.5 38 C 138 38 131.5 41.5 127 47.5 Z M 158.5 65.5 C 137 67 128.5 72 128.5 82 C 128.5 90 133 95 140.5 95 C 148 95 154.5 90.5 158.5 84 ZM172 34h12l19 49 17.5-49h7L193 128h-8.5l13-32z"
        />
      </g>
    </svg>
  );
}

// A half-section, as potters draw them: the wall cut through on the left, and
// the outside with its throwing lines on the right.
function Pot() {
  return (
    <svg
      className="covePot"
      viewBox="26 0 208 322"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <clipPath id="coveOutside">
        <path d="M130 71h28c2 24 64 46 72 104 7 52-24 98-50 119h-50z" />
      </clipPath>
      <path d="M130 6V318" strokeDasharray="9 4 2 4" strokeWidth="1" />
      <path
        fill="currentColor"
        stroke="none"
        d="M96 22c-4 0-5 5-3 9 6 14 10 26 9 40-2 24-64 46-72 104-7 52 24 98 50 119l-3 14h53v-10H92l1-8c-28-22-56-64-50-114 8-52 68-74 70-104 1-18-5-32-9-43-2-5-4-7-8-7z"
      />
      <path d="M130 22h34c4 0 5 5 3 9-6 14-10 26-9 40 2 24 64 46 72 104 7 52-24 98-50 119l3 14h-53M130 71h28M130 294h50M96 22h34" />
      <path
        clipPath="url(#coveOutside)"
        strokeWidth=".8"
        opacity=".7"
        d="M130 96q70 9 130-5M130 112q70 9 130-5M130 128q70 9 130-5M130 144q70 9 130-5M130 160q70 9 130-5M130 176q70 9 130-5M130 192q70 9 130-5M130 208q70 9 130-5M130 224q70 9 130-5M130 240q70 9 130-5M130 256q70 9 130-5M130 272q70 9 130-5M130 286q70 9 130-5"
      />
    </svg>
  );
}

/** The made-up studio's own page. It has its own look, apart from Skink's. */
export function CoveClay({
  name,
  seats,
  inert,
  onName,
  onSeats,
  onReserve,
}: {
  name: string;
  seats: string;
  inert: boolean;
  onName: (name: string) => void;
  onSeats: (seats: string) => void;
  onReserve: () => void;
}) {
  return (
    <div className="cove" inert={inert}>
      <div className="covePanel">
        <Name />
        <p>
          Stoneware and classes
          <br />
          Open Thursday to Sunday
        </p>
        <Pot />
      </div>
      <form
        className="coveForm"
        onSubmit={(event) => {
          event.preventDefault();
          onReserve();
        }}
      >
        <h3>Intro to the wheel</h3>
        <dl>
          <dt>When</dt>
          <dd>Saturday, 10 a.m. to 1 p.m.</dd>
          <dt>Price</dt>
          <dd>$136 for two</dd>
          <dt>Included</dt>
          <dd>Clay, tools, glazing and firing</dd>
        </dl>
        <div className="coveFields">
          <label className="coveField">
            Name
            <input
              value={name}
              onChange={(event) => onName(event.target.value)}
              autoComplete="off"
              required
              pattern=".*\S.*"
            />
          </label>
          <fieldset className="coveField">
            <legend>Seats</legend>
            {["1", "2"].map((count) => (
              <label key={count}>
                <input
                  type="radio"
                  name="seats"
                  value={count}
                  aria-label={count === "1" ? "1 seat" : "2 seats"}
                  checked={seats === count}
                  onChange={() => onSeats(count)}
                  required
                />
                <span>{count}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <button type="submit">Reserve, pay at the studio</button>
      </form>
    </div>
  );
}
