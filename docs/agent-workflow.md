# Agent workflow

How agents change this site. [`AGENTS.md`](../AGENTS.md) has the commands and the rules for the page itself; this has the process around them. It's a small version of [Skink Gecko's workflow](https://github.com/samuelcole/skink-gecko/blob/main/docs/agent-workflow.md), without the parts that exist for Firefox builds.

**start → orchestrate → finalize → merge**, with the maintainer's approval before merge.

| Skill | Outcome |
| --- | --- |
| [start](../.agents/skills/start/SKILL.md) | A clear scope, and a branch in its own worktree |
| [orchestrate](../.agents/skills/orchestrate/SKILL.md) | The change, built and looked at |
| [finalize](../.agents/skills/finalize/SKILL.md) | A reviewed, checked PR waiting for the maintainer |
| [merge](../.agents/skills/merge/SKILL.md) | The approved PR on `main`, and checked on the live site |
| [pre-close](../.agents/skills/pre-close/SKILL.md) | Nothing lost when a session ends |

"The maintainer" is Skink's lead, Sam. Run the skills in order without asking again between them, and stop once the PR is ready for the maintainer. A typo doesn't need ceremony: the steps are short when the change is.

## Closing a session

Only a request from the user or the session's current manager starts [pre-close](../.agents/skills/pre-close/SKILL.md), even after a merge. Nobody, including a manager, should close a session before that session completes it. Immediately before closing, match the worker's handoff and `session closed, safe to exit` to the current session and repeat the skill's GitHub gate across all repos, including transferred PRs. Leave it open on any open PR, later work or mail, missing evidence or uncertainty. An idle or renamed tab proves nothing.

With Rex Fleet #32, also require the worker's current `pre-closed` marker. The coordinator uses `pr-release` only after verifying closure or merge on GitHub. Never bypass Fleet refusal. Older versions still require the full project checks.

## Harnesses

Everything lives in one place and each harness is pointed at it, so there are no copies to keep in step.

| What | Source | Claude Code | Codex | Others |
| --- | --- | --- | --- | --- |
| Instructions | `AGENTS.md` | `CLAUDE.md` imports it | reads it | read `AGENTS.md` |
| Skills | `.agents/skills/` | `.claude/skills`, a symlink | reads it | read the `SKILL.md` |
| Reviewer | `.agents/roles/reviewer.md` | `.claude/agents/skink-web-reviewer.md` | `.codex/agents/skink-web-reviewer.toml` | follow the role by hand |

Edit the source, never through a harness's own folder. The skills name no harness's tools, so keep them that way. A session may need a restart to see a new skill or agent.

## Branches and worktrees

- Branches are `sam/<slug>`, or `sam/skk-<n>-<slug>` for a tracker issue, based on `origin/main`.
- Each has a worktree at `../skink-web-wt/<slug>`, seen from the root checkout. Don't switch branches in the root checkout: another session or the maintainer may be using it.
- Never use `git stash`. Every worktree shares one stash.
- Several dev servers can run at once. Give each its own port, and stop only the ones you started.

## Early drafts

At the first coherent safe commit, the owning session immediately pushes its branch and opens a draft with `gh pr create --repo samuelcole/skink-web --base main --draft`, without waiting for review or checks. First check the diff, commits and PR text for private material and confirm publication and the automatic Vercel preview are permitted. Respect no-push instructions and all deployment and human gates. If blocked, preserve the local commit and record why instead.

Follow [tracking](#tracking). List pending or failed checks. Record the URL and head with the open session's claim or private handoff, never public session details. Keep the session open and tracked work In Progress. Look up the branch's existing PR before creating one. Update the same PR as work continues. Before pushing a revision to a ready PR, return it to draft with `gh pr ready <number> --undo` and verify draft state. If uncertain, stop before pushing. A draft isn't approval or readiness.

## Tracking

The PR is the record. Most changes need nothing else.

Skink's tracker is internal (Linear, team SKK). Use it when the work came from an issue there, or won't be finished in this session. Then claim and update the issue by Skink Gecko's [ownership](https://github.com/samuelcole/skink-gecko/blob/main/docs/agent-workflow.md#ownership) and [Linear call](https://github.com/samuelcole/skink-gecko/blob/main/docs/agent-workflow.md#linear-calls) rules. The PR's body says `Fixes SKK-<n>`; its title has no number. If you can't reach the tracker, say so and carry on in the PR.

## Evidence

- **Commands:** `pnpm lint`, `pnpm typecheck` and `pnpm build`, each judged by its own exit code and never through a pipe.
- **The page:** open the production build (`pnpm build && pnpm start -p <port>`) at 1440 and 390 px. Read the screenshots and the browser console. Check that nothing scrolls sideways or is cut off, that focus is visible, and that a changed control works by mouse and keyboard.
- **Bugs:** show the bug before the fix and its absence after, the same way both times.
- **Claims:** for new or changed copy about Skink, name the file in the app, at the release's tag, that makes it true.
- **Not tested** is written down as not tested.

Run `pnpm test` for the release lookup. Add automated tests when logic can break without showing on the page.

## Review

One independent reviewer reads any change to behavior, claims or dependencies. A typo, a comment or a docs fix can be self-reviewed, and is called that.

Review closely, with a second reviewer on security, anything that takes input from visitors, handles accounts or secrets, or talks to an agent. None of that exists yet.

## What the maintainer decides

- merging, which also deploys, and any deploy or rollback outside a merge;
- new product scope, new pages, and anything the site promises;
- accounts, domains, environment variables, analytics and other outside services;
- artwork, and whether its maker has agreed to it;
- contacting anyone outside the repo.

Approval is the maintainer's own words in the session, their GitHub review, or `/merge`. It covers the PR it names at the head they saw. It covers the deploy that the merge causes.

## Deploying

The site is on Vercel, connected to this repo. Every push to a branch builds a preview, and every merge to `main` goes live at <https://meetskink.com>. So a PR must be ready for visitors when it merges. [merge](../.agents/skills/merge/SKILL.md) says how to check the result.
