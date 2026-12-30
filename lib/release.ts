export const REPO_URL = "https://github.com/samuelcole/skink-gecko";
// The app's download, best first. Releases before 5 have only the old name,
// which newer ones keep for updates from inside the app.
const ASSETS = ["Skink.zip", "Skink-Gecko.zip"];

// The filename produced by Skink's Windows packaging script.
const WINDOWS_SETUP = /^skink-gecko-\d+(?:\.\d+)*\+\d+-setup\.exe$/;

type Download = { url: string; megabytes: number };
export type Release = Download & {
  name: string;
  tag: string;
  windows?: Download;
};

// Used when GitHub can't be reached, so the download button always works.
const FALLBACK: Release = {
  name: "Skink 5",
  tag: "build-5",
  url: `${REPO_URL}/releases/download/build-5/Skink.zip`,
  megabytes: 123,
};

type GitHubAsset = {
  name: string;
  size: number;
  state: string;
  browser_download_url: string;
};

type GitHubRelease = {
  name: string;
  tag_name: string;
  draft: boolean;
  assets: GitHubAsset[];
};

function download(asset: GitHubAsset): Download {
  return {
    url: asset.browser_download_url,
    megabytes: Math.round(asset.size / 1_000_000),
  };
}

/**
 * The newest release that has a Mac app. GitHub's own "latest" link skips
 * pre-releases, and every Skink release so far is one. Offer Windows only
 * when the same release has an uploaded installer.
 */
export async function getRelease(): Promise<Release> {
  try {
    const response = await fetch(
      "https://api.github.com/repos/samuelcole/skink-gecko/releases?per_page=10",
      {
        headers: { Accept: "application/vnd.github+json" },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!response.ok) return FALLBACK;
    const releases = (await response.json()) as GitHubRelease[];
    for (const release of releases) {
      const asset = ASSETS.map((wanted) =>
        release.assets.find(({ name }) => name === wanted),
      ).find(Boolean);
      if (release.draft || !asset) continue;
      const setup = release.assets.find(
        ({ name, size, state }) =>
          WINDOWS_SETUP.test(name) && state === "uploaded" && size > 0,
      );
      return {
        name: release.name,
        tag: release.tag_name,
        ...download(asset),
        ...(setup ? { windows: download(setup) } : {}),
      };
    }
  } catch {
    // Fall through to the pinned release.
  }
  return FALLBACK;
}
