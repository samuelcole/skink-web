import Image from "next/image";
import { Demo } from "@/components/demo";
import { Levels } from "@/components/levels";
import { Mark } from "@/components/mark";
import { getRelease, REPO_URL } from "@/lib/release";
import coast from "./coast.webp";

// Vercel Web Analytics: counts visits, with no cookies. Vercel serves the script
// itself, and only on the live site, so tests and previews aren't counted. Only
// here: the phone page's address has a pairing code in it.
const COUNT_VISITS = process.env.VERCEL_ENV === "production";

const MODELS = [
  {
    name: "On this Mac",
    needs: "5.1 GB download · Needs 16 GB of memory or more",
    detail: "Skink’s AI runs on your Mac, not on a server.",
  },
  {
    name: "Otari",
    needs: "Choose a server and sign in · No model download",
    detail: "Your questions and page content go to the server you choose.",
  },
  {
    name: "ChatGPT",
    needs: "Sign in through your browser · Uses your ChatGPT plan",
    detail: "Your questions and page content go to OpenAI.",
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
    detail: "They stay in a folder on your Mac. You can delete any of them.",
  },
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
              Tell Skink what you want to do on the web. It can compare options
              and fill out forms. You choose what to share and when to take
              over.
            </p>
            <a className="main" href={release.url}>
              Download for Mac
            </a>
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
            <h2>Give it a job, or open a link.</h2>
            <p>
              Skink works through the pages with you. When it’s ready to send
              something, it shows you what and waits for your answer.
            </p>
          </div>
          <Demo />
        </section>

        <section className="part window sheet">
          <div>
            <h2>You set the limit.</h2>
            <p>
              Choose how far Skink may go, everywhere or one site at a time.
              Paying, posting, sending and deleting are never automatic.
            </p>
          </div>
          <Levels />
        </section>

        <section className="part window sheet" id="models">
          <div>
            <h2>Choose how to run AI.</h2>
            <p>
              You decide where your requests are processed, and you can switch
              during a chat. Memory works when the AI runs on your Mac.
            </p>
          </div>
          <ul className="choices">
            {MODELS.map(({ name, needs, detail }) => (
              <li key={name}>
                <h3>{name}</h3>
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
            <a className="main" href={release.url}>
              Download for Mac
            </a>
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
      {COUNT_VISITS && <script defer src="/_vercel/insights/script.js" />}
    </div>
  );
}
