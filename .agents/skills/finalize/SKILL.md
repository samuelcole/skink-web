---
name: finalize
description: Check and review a finished change to Skink's site at its exact commit, open a PR that explains itself, and stop for the maintainer. Never merges or deploys.
---

# Finalize

Rules: [the workflow](../../../docs/agent-workflow.md).

1. **Settle the commit.** Commit everything, fetch, and merge `origin/main` in if it has moved. Read the whole diff against `origin/main`.
2. **Run the checks** at that commit: `pnpm lint`, `pnpm typecheck` and `pnpm build`. Then open the production build at both widths, as the workflow's [Evidence](../../../docs/agent-workflow.md#evidence) section says.
3. **Get it reviewed.** Send the [reviewer](../../roles/reviewer.md) the worktree, the base and head, what the change should do and what it leaves out. Don't send your own conclusions. If you can't start a separate agent, follow the role yourself and call it a self-review.
4. **Deal with each finding.** Confirm it, then fix it, or say why not. Repeat the checks a fix touches, and have a large fix reviewed again.
5. **Update the docs** the change makes wrong: `README.md` for what files do, `AGENTS.md` for lessons, the workflow for process.
6. **Read it as a stranger would.** The diff, the commits and the PR are public: no internal names, partner material, tokens or personal data.
7. **Push and open the PR:**

   ```sh
   git push -u origin HEAD
   gh pr create --repo samuelcole/skink-web --base main --title "<title>" --body "<body>"
   ```

   Say what changes for a visitor, how it was checked, what wasn't tested, and anything also fixed. Check that the PR's `Vercel` check passes. Give desktop and phone screenshots to the maintainer if it changes how the page looks.
8. **Report** the PR, its head commit and what's left to decide, and stop. A later push means repeating the steps it touches.
