const PLUM = "#43162f";
const CREAM = "#fff3e0";

function Lettering() {
  return (
    <div className="coveName" role="img" aria-label="Cove Clay">
      <svg viewBox="0 0 238 120" aria-hidden="true">
        <path d="M64 29C55 13 31 12 20 31 8 52 13 84 37 88c14 2 24-5 29-15" />
        <ellipse cx="101" cy="66" rx="19" ry="22" />
        <path d="m136 46 16 42 18-43M186 68l41-4c-2-28-39-28-42 2-2 28 29 32 43 14" />
      </svg>
      <svg viewBox="0 0 238 120" aria-hidden="true">
        <path d="M64 29C55 13 31 12 20 31 8 52 13 84 37 88c14 2 24-5 29-15M93 12l1 76" />
        <ellipse cx="133" cy="66" rx="19" ry="22" />
        <path d="m154 45 1 43M179 45l17 34M217 44c-7 27-16 55-38 64" />
      </svg>
    </div>
  );
}

function Cove() {
  return (
    <svg
      className="coveScene"
      viewBox="0 0 500 430"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <path fill="#ffb8c6" d="M0 0h500v430H0z" />
      <circle cx="318" cy="222" r="88" fill="#ffd447" />
      <path
        fill="#f56a4c"
        d="M268 340c18-34 48-46 78-52 26-6 34-34 66-38 36-5 58 14 98 10v90z"
      />
      <g fill="none" stroke={PLUM} strokeWidth="5" strokeLinecap="round">
        <path d="M432 130c7-11 17-11 21 0 6-11 16-10 21 1M396 108c5-8 12-8 15 0 5-8 12-7 15 1" />
      </g>
      <path
        fill="#a58be8"
        d="M0 330q21-20 42 0t42 0 42 0 42 0 42 0 42 0 42 0 42 0 42 0 42 0 42 0 42 0v100H0z"
      />
      <g transform="rotate(7 390 340)">
        <path
          fill="none"
          stroke={CREAM}
          strokeWidth="13"
          d="M428 296c40-8 40 54 2 58"
        />
        <path
          fill={CREAM}
          d="m348 250 14 8 54-1-3 24c24 18 28 74 2 112h-58c-26-36-22-92 2-112z"
        />
        <g fill="none" stroke={PLUM} strokeWidth="5" strokeLinecap="round">
          <path d="M366 318v5M402 317v5M374 336c6 9 16 9 22-1" />
        </g>
        <path
          fill="none"
          stroke="#e0416a"
          strokeWidth="6"
          strokeLinecap="round"
          d="M362 283c16 5 34 5 50-1"
        />
      </g>
      <path
        fill="#7350c4"
        d="M-20 362q23-22 46 0t46 0 46 0 46 0 46 0 46 0 46 0 46 0 46 0 46 0 46 0 46 0v70H-20z"
      />
      <g transform="rotate(-5 130 370)">
        <path
          stroke={PLUM}
          strokeWidth="6"
          strokeLinecap="round"
          d="m128 366-1-56"
        />
        <path fill="#e0416a" d="M133 310c22 2 36 10 46 22-14 6-30 8-46 6z" />
        <path
          fill="#ffd447"
          d="M66 358c42 8 84 7 126-2-4 34-24 58-62 60-38 0-60-24-64-58z"
        />
        <g fill="#e0416a">
          <circle cx="98" cy="379" r="6" />
          <circle cx="129" cy="382" r="6" />
          <circle cx="160" cy="378" r="6" />
        </g>
      </g>
      <g transform="rotate(9 262 380)">
        <path
          fill="none"
          stroke="#f56a4c"
          strokeWidth="11"
          d="M288 362c28-5 28 34 1 34"
        />
        <path fill="#f56a4c" d="M228 346c20 4 42 4 62 0l-3 62h-56z" />
        <path
          fill="none"
          stroke={CREAM}
          strokeWidth="6"
          strokeLinecap="round"
          d="m240 372 9-8 9 8 9-8 9 8"
        />
      </g>
      <path
        fill="#4a2b91"
        d="M0 402q25-22 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0 50 0v30H0z"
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
      <div className="coveArt">
        <Cove />
        <Lettering />
      </div>
      <form
        className="coveForm"
        onSubmit={(event) => {
          event.preventDefault();
          onReserve();
        }}
      >
        <h3>Intro to the wheel</h3>
        <p>Saturday 10 a.m. · $136 for two, materials included</p>
        <p className="coveAside">
          Your first bowl will be wonky. We like them that way.
        </p>
        <div className="coveFields">
          <label className="coveField">
            Name
            <input
              value={name}
              onChange={(event) => onName(event.target.value)}
              autoComplete="off"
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
                  checked={seats === count}
                  onChange={() => onSeats(count)}
                />
                <span>{count}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <button type="submit" disabled={!name.trim() || !seats}>
          Reserve, pay at the studio
        </button>
      </form>
    </div>
  );
}
