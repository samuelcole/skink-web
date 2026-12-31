import { headers } from "next/headers";
import Image from "next/image";
import { Demo } from "@/components/demo";
import { Downloads } from "@/components/downloads";
import { Mark } from "@/components/mark";
import { downloadPlatform } from "@/lib/download-platform";
import { getRelease, REPO_URL } from "@/lib/release";
import { DESCRIPTION } from "@/lib/site";
import coast from "./coast.webp";

const MODELS = [
  {
    name: "Otari",
    needs: "Choose a server and sign in · No model download",
    detail:
      "A service that runs AIs online. Your questions, pages and what Skink remembers go to the server you choose.",
  },
  {
    name: "Local AI",
    needs: "About 5.4 GB to download · Needs 16 GB of memory or more",
    detail: "Skink’s AI runs on your computer, not on a server.",
  },
  {
    name: "ChatGPT",
    needs: "Sign in through your browser · Uses your ChatGPT plan",
    detail: "Your questions, pages and what Skink remembers go to OpenAI.",
  },
];

const LIMITS = [
  {
    name: "Mac updates are automatic",
    detail:
      "Move Skink to your Applications folder. Skink checks for updates once a day.",
  },
  {
    name: "Building from source",
    detail: "On Linux, you can build it from source.",
  },
  {
    name: "No protected video",
    detail:
      "Streaming services that need Widevine, such as Netflix, won’t play.",
  },
  {
    name: "Chats are saved unencrypted",
    detail:
      "They stay in a folder on your computer. You can delete any of them, but Skink keeps what it remembered.",
  },
];

// What this release does. It has no setting for how far Skink may go.
const RULES = [
  { name: "Read the page", answer: "Does it" },
  {
    name: "Click and type",
    answer:
      "Asks first, except for site searches in a task that hasn’t used memory",
    asks: true,
  },
  {
    name: "Paying, posting, sending or deleting",
    answer: "Asks separately when it can tell",
    asks: true,
  },
  { name: "Password and card boxes it recognizes", answer: "Yours to type" },
];

export default async function Home() {
  const [release, request] = await Promise.all([getRelease(), headers()]);
  const preferred = downloadPlatform(request.get("user-agent") ?? "");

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
            <p>{DESCRIPTION}</p>
            <Downloads release={release} preferred={preferred} place="top" />
            <small className="download-note">
              Open the sites you visit in Skink.
            </small>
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
              Skink works through pages with you. When it asks to click or type,
              it shows you what it wants to do and waits for your answer.
            </p>
          </div>
          <Demo />
        </section>

        <section className="part window sheet">
          <div>
            <h2>You stay in control.</h2>
            <p>
              Check what Skink wants to do before you let it act on a page. It
              can ask once for several steps.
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
            <h2>Choose how to run AI.</h2>
            <p>
              You decide where your requests go, and you can switch whenever you
              like. Skink remembers what you tell it, whichever AI you use. What
              Skink remembers is stored on your computer. When it’s relevant,
              Skink can send it to the online AI you choose.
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

        <section className="part early" id="download">
          <div className="intro">
            <h2>It’s early.</h2>
            <p>
              Skink is a preview, built in the open from Firefox’s source code.
              Know these before you install it.
            </p>
            <Downloads release={release} preferred={preferred} place="bottom" />
          </div>
          <dl>
            {release.windows && (
              <div>
                <dt>Installing on Windows</dt>
                <dd>
                  Windows may ask for administrator permission. Without it,
                  Skink installs just for you. To update, download and run the
                  new installer.
                </dd>
              </div>
            )}
            {LIMITS.map(({ name, detail }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
        {release.tag === "build-6" && (
          <section
            className="part window sheet"
            aria-labelledby="release-notes"
          >
            <div>
              <h2 id="release-notes">What’s new in Skink 6.</h2>
              <p>
                <a href={`${REPO_URL}/releases/tag/build-6`}>
                  Read the release notes
                </a>
                .
              </p>
            </div>
            <ul className="choices">
              <li>
                <h3>See what Skink remembers</h3>
                <p>Open Settings to look through your memories.</p>
              </li>
              <li>
                <h3>Make room for the conversation</h3>
                <p>Drag the edges of the page to give either side more room.</p>
              </li>
              <li>
                <h3>Choose how much help you want</h3>
                <p>
                  Click the AI’s name to change how it handles your next
                  message.
                </p>
              </li>
            </ul>
          </section>
        )}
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
