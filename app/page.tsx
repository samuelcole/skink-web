import Image from "next/image";
import { Demo } from "@/components/demo";
import { LineButton } from "@/components/line-button";
import { Mark } from "@/components/mark";
import { getRelease, REPO_URL } from "@/lib/release";
import coast from "./coast.webp";

const MODELS = [
  {
    name: "Otari · Online",
    intro:
      "Otari is a service from Mozilla AI that connects Skink to AI models.",
    needs: "Sign in with an Otari account. You may need credit.",
    detail:
      "Otari and its AI provider get your questions, page content and relevant memories.",
  },
  {
    name: "On this Mac",
    needs:
      "No account needed. About 5.4 GB to download in all. We recommend 16 GB of RAM.",
    detail: "The AI reads your questions, pages and memories on your Mac.",
  },
  {
    name: "ChatGPT · Online",
    needs: "Sign in with a ChatGPT plan that allows access from Skink.",
    detail: "OpenAI gets your questions, page content and relevant memories.",
  },
];

const LIMITS = [
  {
    name: "Macs with Apple silicon, on macOS 14 or later",
    detail: "On Linux, you can build it from source.",
  },
  {
    name: "Updates are automatic",
    detail:
      "Move Skink to your Applications folder. It checks once a day and installs new versions when you quit.",
  },
  {
    name: "No protected video",
    detail:
      "Streaming services that need Widevine, such as Netflix, won’t play.",
  },
  {
    name: "Chats are saved unencrypted",
    detail:
      "They stay in a folder on your Mac. You can delete any of them, but Skink keeps what it remembered.",
  },
];

// What this release does. It has no setting for how far Skink may go.
const RULES = [
  { name: "Read the page", answer: "Does it" },
  { name: "Click and type", answer: "Asks first", asks: true },
  {
    name: "Paying, posting, sending or deleting",
    answer: "Asks separately when it can tell",
    asks: true,
  },
  { name: "Password and card boxes it recognizes", answer: "Yours to type" },
];

export default async function Home() {
  const release = await getRelease();
  const facts = `Apple silicon · macOS 14 or later · ${release.megabytes} MB ZIP · Pre‑release`;

  return (
    <div className="frame">
      <header>
        <a className="brand" href="/">
          <Mark size={34} />
          Skink
        </a>
        <nav aria-label="Main">
          <a href="#try">Try it</a>
          <a href="#models">Run AI</a>
          <a href={REPO_URL}>Source</a>
        </nav>
      </header>

      <main>
        <section className="window split">
          <div className="hero">
            <Mark size={62} />
            <h1>Meet Skink.</h1>
            <p>
              Skink is a web browser with an AI built in. Tell it what you want
              to do. It can compare options and fill out forms. You choose which
              AI it uses, and when to take over.
            </p>
            <LineButton href={release.url} place="top">
              Download for Mac
            </LineButton>
            <small>{facts}</small>
          </div>
          <div className="art">
            <Image
              src={coast}
              alt="A striped skink with a bright blue tail, resting on a red rock above the California coast among orange poppies."
              fill
              preload
              placeholder="blur"
              sizes="(max-width: 760px) 96vw, 500px"
            />
          </div>
        </section>

        <section className="part" id="try">
          <div className="intro">
            <h2>Say what’s next.</h2>
            <p>
              Skink works through the pages with you. Before it presses or types
              on a page, it shows you what and waits for your answer.
            </p>
          </div>
          <Demo download={release.url} />
        </section>

        <section className="part window sheet">
          <div>
            <h2>You stay in control.</h2>
            <p>
              Skink asks before it clicks or types. It shows you the spot on the
              page and what it wants to do there.
            </p>
          </div>
          <ul className="rules">
            {RULES.map(({ name, answer, asks }) => (
              <li key={name}>
                <b>{name}</b>
                <span className={asks ? "asks" : undefined}>{answer}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="part window sheet" id="models">
          <div>
            <h2>Where should Skink’s AI run?</h2>
            <p>You can switch during a chat.</p>
            <p>
              Skink can read any page you open. Search words go to a search
              service.
            </p>
            <p>
              All three download about 360 MB for memory. Only “On this Mac”
              downloads the AI model.
            </p>
            <p>Otari also works with EU and custom servers.</p>
          </div>
          <ul className="choices">
            {MODELS.map(({ name, intro, needs, detail }) => (
              <li key={name}>
                <h3>{name}</h3>
                {intro && <p>{intro}</p>}
                <p>{detail}</p>
                <small>{needs}</small>
              </li>
            ))}
          </ul>
        </section>

        <section className="part early">
          <div className="intro">
            <h2>It’s early.</h2>
            <p>
              Skink is a pre-release, built in the open from Firefox’s source
              code. Know these before you install it.
            </p>
            <LineButton href={release.url} place="bottom">
              Download for Mac
            </LineButton>
            <small>{facts}</small>
          </div>
          <dl>
            {LIMITS.map(({ name, detail }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer>
        <span>The app is open source under the Mozilla Public License 2.0</span>
        <nav aria-label="Source code">
          <a href={REPO_URL}>App</a>
          <a href="https://github.com/samuelcole/skink-agent">Agent</a>
          <a href="https://github.com/samuelcole/skink-memory">Memory</a>
          <a href={`${REPO_URL}/releases`}>All releases</a>
        </nav>
      </footer>
    </div>
  );
}
