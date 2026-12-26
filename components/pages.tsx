// Pages the sample opens. The sites are made up, and each has its own look;
// the passage from Walden is in the public domain.

export function Library() {
  return (
    <div className="site library">
      <div className="masthead">Fellside Library</div>
      <h3>Opening hours</h3>
      <dl>
        <dt>Monday to Friday</dt>
        <dd>9 to 8</dd>
        <dt>Saturday</dt>
        <dd>10 to 5</dd>
        <dt>Sunday</dt>
        <dd>Closed</dd>
      </dl>
      <p>
        <mark>This Saturday we close at 1</mark> for the reading room’s new
        floor.
      </p>
    </div>
  );
}

const SOWING = [
  { month: "January", seeds: "Onions, leeks, peppers, sweet peas" },
  { month: "February", seeds: "Tomatoes, eggplant, celery" },
  { month: "March", seeds: "Carrots, beets, peas, spinach" },
  { month: "April", seeds: "Zucchini, sunflowers, basil" },
];

export function Seeds() {
  return (
    <div className="site seeds">
      <div className="masthead">Hollin &amp; Daughter, seeds</div>
      <h3>What to sow, month by month</h3>
      <ul>
        {SOWING.map(({ month, seeds }, index) => (
          <li key={month}>
            <b>{month}</b>
            {index === 0 ? <mark>{seeds}</mark> : <span>{seeds}</span>}
          </li>
        ))}
      </ul>
      <p>
        January and February’s are all sown indoors, on a bright windowsill.
      </p>
    </div>
  );
}

export function Pasta() {
  return (
    <div className="site pasta">
      <div className="masthead">Marrow Kitchen</div>
      <h3>Lemon and chickpea pasta</h3>
      <p>Serves 2 · 20 minutes · One pot</p>
      <ol>
        <li>Boil 200 g of short pasta. Keep a cup of the water.</li>
        <li>Soften two cloves of garlic in olive oil, in the same pot.</li>
        <li>Add a can of chickpeas and crush a few of them.</li>
        <li>Stir in the pasta, the water and the juice of a lemon.</li>
      </ol>
    </div>
  );
}

export function Walden({ marked }: { marked: boolean }) {
  const relics = "A written word is the choicest of relics.";
  return (
    <div className="site walden">
      <h3>Reading</h3>
      <p>
        {marked ? <mark>{relics}</mark> : relics} It is something at once more
        intimate with us and more universal than any other work of art. It is
        the work of art nearest to life itself.
      </p>
    </div>
  );
}
