# Agent instructions

Skink web is Skink's site: a Next.js and React app that is one marketing page today. It's live at <https://meetskink.com>. [`README.md`](README.md) says what each file does.

Work here follows [`docs/agent-workflow.md`](docs/agent-workflow.md): branches, evidence, review, deploying, and what the maintainer decides. Its skills (`start`, `orchestrate`, `finalize`, `merge`, `pre-close`) are in `.agents/skills/`, and its reviewer is in `.agents/roles/`. This file has what every change needs to know.

## Commands

Use pnpm, never npm or yarn.

```sh
pnpm install
pnpm dev          # http://localhost:3000; add -p <port> if it's taken
pnpm format       # fixes formatting
pnpm lint
pnpm typecheck
pnpm build
```

## Every change

- Work on a `sam/<slug>` branch (`sam/skk-<n>-<slug>` for a tracker issue) and open a PR to `main`. Never push to `main`. Only the maintainer approves a merge, and **merging puts the change live**.
- `pnpm lint`, `pnpm typecheck` and `pnpm build` each exit 0. There are no automated tests or lint in CI: Vercel only checks that the PR builds.
- Look at the page at 1440 and 390 px wide, and use whatever you changed with the keyboard too.
- The repo is public. No internal project names, partner material, strategy, tokens or personal data in code, commits or PRs.

## Commit attribution

Every commit an AI agent writes, or substantially helps write, ends with a `Co-Authored-By` trailer. It names the model that did the work, with its version, and the harness that ran it. Workers that commit under a coordinator's brief do this too.

```text
Co-Authored-By: <model and version> (<harness>) <model vendor's address>
```

For example:

```text
Co-Authored-By: Claude Opus 5.6 (Claude Code) <noreply@anthropic.com>
Co-Authored-By: gpt-6.3-astra (Pi) <codex@openai.com>
```

- Name the model that actually ran, not the one you asked for.
- Use the model vendor's address, not the harness's: `noreply@anthropic.com` for Anthropic, `codex@openai.com` for OpenAI. For another vendor, use the address of its official GitHub account if it has one.
- If your harness adds its own trailer, replace it with one in this format. Don't add a second.
- A squash merge replaces the branch's commit messages, so its message carries one trailer for each model and harness that wrote them.
- Leave older commits as they are.

## What the page says

- Every claim about Skink must be true of the newest **release**, not of the app's `main` or a design prototype. Check the app's code at the release's tag first. For example, the prototype says you can browse before setting up AI; build 2 can't.
- Names and behavior copied from the app, such as the acting levels in `components/levels.tsx`, must match it.
- The demo's data is made up, and the demo requests nothing. Keep it that way, and keep it labeled as a sample.
- Write plainly: short sentences, no hype.

## How it looks

[`DESIGN.md`](DESIGN.md) has the colors, type, layout and shapes. When you change one in `app/globals.css`, update `DESIGN.md` too.

- Keep the look in step with the app's first-run design: ivory windows on a sage gradient, tight Georgia headlines, system sans for everything else. The app's new window has a different design, which `DESIGN.md` links to. Don't restyle the site to match that one unless asked.
- Only the demo is drawn as an app window with window controls. A picture isn't an app, so don't dress it as one.
- `public/mark.svg` is the mark. `app/icon.svg` is a copy of it, so change both, then run `sh design/render.sh`. Skink's app draws its icon from the same mark (`branding/icon.svg` in `samuelcole/skink-gecko`), so a change to it belongs in both repos.
- The share image is `design/share-image.html`, drawn by `sh design/render.sh` from `design/coast-wide.png`. Slack crops it to the middle square, so keep both the word “Skink” and the whole lizard inside that square.
- The artwork isn't covered by the code's license. Don't add artwork without knowing who made it and that they agreed.

## Code

- This Next.js version may be newer than what you know. Read the guide for the part you're changing in `node_modules/next/dist/docs/` before writing code.
- Components are server components unless they need state or events. Mark only those `"use client"`.
- React Compiler is on, so don't add `useMemo`, `useCallback` or `memo` for speed.
- Styles are plain CSS in `app/globals.css`. Use its custom properties for color and type, and don't add a CSS framework.
- Add a dependency only when the platform, React and Next.js can't do the job.
- Keep the app able to run server code: no `output: "export"`.

## Pitfalls

- `.env.local` holds a Vercel token. Never print it, and list only the names of its variables.
- `lib/release.ts` falls back to a pinned release when GitHub can't be reached. After an app release, check that the pinned one still downloads.
- `.vercel/` and `.env.local` exist only in the root checkout, not in worktrees. Run `vercel` commands from the root checkout.
- `app/globals.css` sets a color on every `p`, so text on a colored panel needs its own. The studio's page in the demo once had dark green words on red, and the layout checks still passed: look at the pictures too.
- Chrome's window won't go narrower than 500px. For 390px, use its device emulation (`Emulation.setDeviceMetricsOverride`), headless.
