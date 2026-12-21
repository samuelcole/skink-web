---
name: start
description: Begin a change to Skink's site. Settle what's wanted, check nobody is already doing it, and make a branch in its own worktree. Use for a plain-English request, an SKK issue, or choosing what to do next.
---

# Start

Rules: [the workflow](../../../docs/agent-workflow.md).

1. **Settle the scope.** Say in a sentence or two what will be different for a visitor, and what's left out. Ask only what you can't settle from the request, the code or the app, and anything on the [maintainer-decides list](../../../docs/agent-workflow.md#what-the-maintainer-decides).
   - With an SKK number, read the issue and its newest comments, and claim it as the workflow's [Tracking](../../../docs/agent-workflow.md#tracking) section says.
   - With no request, list open PRs, unmerged branches and any SKK issues about the site. Recommend one, and wait.
2. **Look for existing work.**

   ```sh
   git fetch origin
   gh pr list --repo samuelcole/skink-web --state open
   git worktree list
   git branch -a --no-merged origin/main
   ```

   Squash-merged branches still show as unmerged: check for a merged PR before calling one unfinished. Resume a branch that already does this, unless someone else is on it.
3. **Make the worktree,** from the root checkout. For an SKK issue, `<slug>` starts with `skk-<n>-`:

   ```sh
   git worktree add --no-track -b sam/<slug> ../skink-web-wt/<slug> origin/main
   cd ../skink-web-wt/<slug>
   pnpm install
   ```

4. **Go on to orchestrate.**
