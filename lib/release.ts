export const REPO_URL = "https://github.com/samuelcole/skink-gecko";
const ASSET = "Skink-Gecko.zip";

export type Release = { name: string; url: string; megabytes: number };

// Used when GitHub can't be reached, so the download button always works.
const FALLBACK: Release = {
  name: "Skink Gecko 3",
  url: `${REPO_URL}/releases/download/build-3/${ASSET}`,
  megabytes: 122,
};

type GitHubRelease = {
  name: string;
  draft: boolean;
  assets: { name: string; size: number; browser_download_url: string }[];
};

/**
 * The newest release that has a Mac app. GitHub's own "latest" link skips
 * pre-releases, and every Skink release so far is one.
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
      const asset = release.assets.find(({ name }) => name === ASSET);
      if (release.draft || !asset) continue;
      return {
        name: release.name,
        url: asset.browser_download_url,
        megabytes: Math.round(asset.size / 1_000_000),
      };
    }
  } catch {
    // Fall through to the pinned release.
  }
  return FALLBACK;
}
