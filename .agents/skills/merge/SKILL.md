---
name: merge
description: Land a skink-web PR the maintainer has approved, which also puts it live, and check the live site. Only the maintainer's approval starts this.
---

# Merge

Rules: [the workflow](../../../docs/agent-workflow.md). Check [what counts as approval](../../../docs/agent-workflow.md#what-the-maintainer-decides). If it's unclear which PR was approved, ask.

1. **Check that nothing moved.** Run `git fetch origin`. The PR is open, not a draft and mergeable, its `Vercel` check passed, its head is the one finalize checked, and `origin/main` is the one it was checked against. If either moved, go back to **finalize**.
2. **Merge that head:**

   ```sh
   gh pr merge <n> --repo samuelcole/skink-web --squash --match-head-commit <full sha> --subject "<subject>" --body "<body>"
   ```

   Write the subject and body from the final diff. Keep `Fixes SKK-<n>` if there is one. Never force or override.
3. **Bring the root checkout up to date.** Only if it's on `main` with no changes, run `git fetch origin` and then `git merge --ff-only origin/main`. Its `HEAD` must now be the PR's merge commit (`gh pr view <n> --repo samuelcole/skink-web --json mergeCommit`), or a later one on `main`. Otherwise leave it alone and say so.
4. **Check it live.** The merge deploys by itself, usually within a minute or two. Wait for the merge commit's `Vercel` status to say `success`:

   ```sh
   gh api repos/samuelcole/skink-web/commits/<merge sha>/status --jq '.statuses[] | [.context, .state, .target_url] | @tsv'
   ```

   Then open <https://meetskink.com> and check that the change is there, the page returns 200, and the download link works. If the deploy failed or the site is broken, tell the maintainer straight away and offer to roll back.
5. **Clean up what's yours.** Stop your dev servers. Remove the worktree once `git status` in it is clean and nothing runs from it, then delete the branch on GitHub and here. Git doesn't recognize a squash merge, so it takes `git branch -D`: use it only when GitHub shows the PR merged at that branch's last commit. Never use `--force` on a worktree.
6. **Report** merged and live separately, and update the SKK issue if there is one.
