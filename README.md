# Skink web

The marketing site for [Skink](https://github.com/samuelcole/skink-gecko): one page, built with Next.js and React.

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm test       # Node.js 22.18 or later
pnpm typecheck
pnpm build
```

Set `NEXT_PUBLIC_SITE_URL` to the site's address for share links and the sitemap. On Vercel it falls back to the project's production domain.

Vercel builds a preview for each pull request, and merging to `main` puts the change live.

## What's where

- `app/page.tsx`: the page and most of its copy.
- `components/demo.tsx`: the sample window and its tasks. All data is made up and nothing is requested.
- `components/cove-clay.tsx`: the made-up studio's page in the sample task. Claude, the AI that wrote the page, drew the studio's name and the pot for this site. No font or outside picture was used.
- `components/pages.tsx`: the other made-up sites in the sample, and a passage from *Walden*, which is in the public domain.
- `components/line.tsx`, `components/line-button.tsx` and `lib/line-place.ts`: Skink's line, the download buttons it goes to, and where it is now.
- `lib/release.ts`: finds the newest release with an uploaded Mac app and returns its Windows installer if one was uploaded. It checks hourly and falls back to a pinned Mac download if GitHub is unavailable. To remove the unsigned-installer warning, add the published installer's GitHub asset digest to `SIGNED_WINDOWS_INSTALLERS` only after verifying its signature.
- `DESIGN.md`: how the site looks, and why it differs from the app.
- `app/globals.css`: colors, type and window shapes, from Carman Nareau's first-run design.
- `app/coast.webp` and `public/mark.svg`: artwork from the same design. `app/icon.svg` is a copy of the mark.
- `app/opengraph-image.jpg` and `app/apple-icon.png`: the image shared links show and the iPhone home-screen icon. `sh design/render.sh` draws the share image from `design/share-image.html` and the icon from the mark. The share image uses `design/coast-wide.png`, made with ChatGPT from the original coast artwork and approved by the maintainer for the site.
- `AGENTS.md`, `docs/agent-workflow.md` and `.agents/`: how coding agents work here. `CLAUDE.md`, `.claude/` and `.codex/` point Claude Code and Codex to them.

## License

The code is under the [Apache License 2.0](LICENSE). The artwork isn't covered by it: `app/apple-icon.png`, `app/coast.webp`, `app/icon.svg`, `app/opengraph-image.jpg`, `design/coast-wide.png` and `public/mark.svg`.
