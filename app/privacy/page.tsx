import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy | Skink" };

export default function Privacy() {
  return (
    <main className="part early">
      <section className="privacy-copy">
        <a href="/">‹ Skink</a>
        <h1>Privacy</h1>
        <h2>In the Skink app</h2>
        <p>
          The usage count tells us how often Skink is used. It doesn’t tell us
          how many different people use Skink. Separate computers or browser
          profiles can each send a report.
        </p>
        <p>
          In Skink versions with <strong>Share usage counts</strong>, the app
          can send one report a day to meetskink.com when you use it. The report
          gives the Skink version, whether it’s on Mac or Windows, and whether
          this is the first counted use today, this week or this month. It
          doesn’t include an ID, sites, chats, which AI you use, or what Skink
          remembers.
        </p>
        <p>
          Vercel hosts meetskink.com and handles the connection. Its{" "}
          <a href="https://vercel.com/docs/logs/runtime">
            short-lived request logs
          </a>{" "}
          may include the connection’s internet address (IP address). Skink
          doesn’t use those logs for the count. Our counting code doesn’t log or
          store your IP address or the report. We keep only the totals by day,
          week or month, Skink version, and Mac or Windows.
        </p>
        <p>
          The switch starts on, but Skink sends nothing for this count until
          you’ve been shown the switch and pressed <strong>Continue</strong>.
          You see it on first launch or after updating from a version without
          the switch. Turn off <strong>Share usage counts</strong> in{" "}
          <strong>Settings</strong> any time. Skink doesn’t count use in private
          windows or send reports for past days when you come back online.
        </p>
        <p>
          This switch doesn’t change what goes to websites you open or an online
          AI you choose. Skink shows what goes to an AI when you choose it.
        </p>
        <h2>On meetskink.com</h2>
        <p>
          We use{" "}
          <a href="https://vercel.com/docs/analytics/privacy-policy">
            Vercel Web Analytics
          </a>{" "}
          to count visits to this site without cookies. Vercel uses information
          from the request to make a code for counting repeat visits and
          discards the code after 24 hours. Website analytics are separate from
          the app’s usage count.
        </p>
      </section>
    </main>
  );
}
