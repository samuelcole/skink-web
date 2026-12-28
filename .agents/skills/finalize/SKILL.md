---
name: finalize
description: Check and review a finished change to Skink's site at its exact commit, open a PR that explains itself, and stop for the maintainer. Never merges or deploys.
---

# Finalize

Rules: [the workflow](../../../docs/agent-workflow.md).

Before re-finalizing a ready PR, even at the same head, return it to draft with `gh pr ready <number> --undo` and verify it. On failure at any step keep it in draft and report the blocker, including any inability to withdraw readiness.

1. **Settle the commit.** Commit everything, fetch, and merge `origin/main` in if it has moved. Read the whole diff against `origin/main`.
2. **Run the checks** at that commit: `pnpm lint`, `pnpm typecheck` and `pnpm build`. Then open the production build at both widths, as the workflow's [Evidence](../../../docs/agent-workflow.md#evidence) section says.
3. **Get it reviewed.** Send the [reviewer](../../roles/reviewer.md) the worktree, the base and head, what the change should do and what it leaves out. Don't send your own conclusions. If you can't start a separate agent, follow the role yourself and call it a self-review.
4. **Deal with each finding.** Confirm it, then fix it, or say why not. Repeat the checks a fix touches, and have a large fix reviewed again.
5. **Update the docs** the change makes wrong: `README.md` for what files do, `AGENTS.md` for lessons, the workflow for process.
6. **Read it as a stranger would.** The diff, the commits and the PR are public: no internal names, partner material, tokens or personal data.
7. **Update the draft in place.** Follow [early drafts](../../../docs/agent-workflow.md#early-drafts), including the preview permission check, before every push. Create a draft only if none exists. If blocked, stop and report why.

   Say what changes for a visitor, how it was checked, what wasn't tested, and anything also fixed. Check that the PR's `Vercel` check passes. Give desktop and phone screenshots to the maintainer if it changes how the page looks.
8. **Report** only after all gates pass at the verified remote head and you mark the draft ready with `gh pr ready <number>`. Immediately verify the open, non-draft state and checked SHA again. On mismatch or uncertainty, withhold readiness, restore draft status on the confirmed open PR with `gh pr ready <number> --undo`, report any failure and restart affected checks. If checks fail, keep the draft and report the blocker. Give the PR, its head commit and what's left to decide, and stop. A later push means repeating the steps it touches.
