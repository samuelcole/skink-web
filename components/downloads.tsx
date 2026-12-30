import type { Platform } from "@/lib/download-platform";
import type { Release } from "@/lib/release";
import { LineButton } from "./line-button";

// Break after a separator if needed, never before it.
const FACT_SEPARATOR = "\u00a0· ";

export function Downloads({
  release,
  preferred,
  place,
}: {
  release: Release;
  preferred: Platform | undefined;
  place: "top" | "bottom";
}) {
  const mac = {
    label: "Download for Mac",
    url: release.url,
    facts: [
      "Apple silicon",
      "macOS 14 or later",
      `${release.megabytes}\u00a0MB\u00a0ZIP`,
      "Preview",
    ],
  };
  const windows = release.windows && {
    label: "Download for Windows",
    url: release.windows.url,
    facts: [
      "Windows 11 on Intel or AMD",
      `${release.windows.megabytes}\u00a0MB`,
      "Preview",
    ],
  };
  const downloads = windows
    ? preferred === "windows"
      ? [windows, mac]
      : [mac, windows]
    : [mac];
  const hasMain = !windows || preferred !== undefined;

  return (
    <ul className="downloads" aria-label="Downloads">
      {downloads.map(({ label, url, facts }, index) => {
        const isWindows = url === windows?.url;
        const showWarning =
          isWindows && !release.windows?.signed && preferred !== "mac";
        const description = `${place}-${isWindows ? "windows" : "mac"}-download`;
        const details = showWarning
          ? `${description} ${description}-warning`
          : description;
        return (
          <li className="download" key={label}>
            {hasMain && index === 0 ? (
              <LineButton href={url} place={place} describedBy={details}>
                {label}
              </LineButton>
            ) : (
              <a
                href={url}
                className={hasMain ? "download-link" : "download-button"}
                aria-describedby={details}
              >
                {label}
              </a>
            )}
            <small id={description}>{facts.join(FACT_SEPARATOR)}</small>
            {showWarning && (
              <small id={`${description}-warning`} className="download-warning">
                This installer may be unsigned. If Windows says it protected
                your PC, choose <b>More info</b>, then <b>Run anyway</b> only if
                you got the installer from Skink’s GitHub release.
              </small>
            )}
          </li>
        );
      })}
    </ul>
  );
}
