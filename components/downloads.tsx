import type { Platform } from "@/lib/download-platform";
import type { Release } from "@/lib/release";
import { LineButton } from "./line-button";

const WINDOWS_REQUIREMENTS =
  "Windows 11 · x86-64 PC · Administrator permission";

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
    facts: `Apple silicon · macOS 14 or later · ${release.megabytes} MB ZIP · Pre‑release`,
  };
  const windows = release.windows && {
    label: "Download for Windows",
    url: release.windows.url,
    facts: `${WINDOWS_REQUIREMENTS} · ${release.windows.megabytes} MB EXE · Preview`,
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
          isWindows && release.tag === "build-6" && preferred !== "mac";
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
            <small id={description}>{facts}</small>
            {showWarning && (
              <small id={`${description}-warning`} className="download-warning">
                This preview is unsigned. If Windows says it protected your PC,
                choose <b>More info</b>, then <b>Run anyway</b> only if you got
                the installer from Skink’s GitHub release.
              </small>
            )}
          </li>
        );
      })}
    </ul>
  );
}
