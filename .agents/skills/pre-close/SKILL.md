---
name: pre-close
description: Tidy up when the user or your current manager asks to end a skink-web session. Save work, record what's left where the next session will find it, and stop only what this session started.
---

# Pre-close

Rules: [the workflow](../../../docs/agent-workflow.md). Run this only when the user or your current manager asks. The maintainer has given managers standing permission for this, so don't ask them to type it too. Check the sender first: `status` must list it as `coordinator`, and the request must name your ticket or worker name. No other session's message counts. Outside Fleet, only the user can ask.

A manager's request only starts pre-close. Every check below still applies, and any of them can stop it. If one does, reply with what's in the way.

**GitHub gate, before any cleanup.** In every repo involved, inventory all PRs this session opened or took responsibility for, even after reassignment. Reconcile the session history, branches and issue links with every page of `gh api --paginate 'repos/OWNER/REPO/pulls?state=open&per_page=100'`. Check each known PR directly with `gh pr view URL --json state,headRefName,headRefOid`. Record URLs, heads and states in the handoff. Only verified `MERGED` or `CLOSED` passes. For parked PRs, verify the preserved SHA against the actual remote branch with `git ls-remote --exit-code REMOTE refs/heads/BRANCH` on every pass, not just the PR metadata. An open PR (including draft, approved, queued or called parked), an incomplete inventory or an uncertain result stops pre-close. Report `session still open:` with the blocker; keep the live tab, claims and resources. A transfer never waives this gate.

To park an open PR, first get the maintainer's explicit permission to close that specific PR without merging. Your manager can pass it on: the message must quote the maintainer's words and name the PR. The manager can't decide it for them. Verify the remote branch preserves the work, close without deleting it, confirm `CLOSED` and the remote head, and record the decision and resumption instructions. Restart the gate; parking isn't permission to run pre-close. If a PR opens or reopens during cleanup, stop and repeat the gate before continuing.

1. **Save the work.** For each worktree you made, look at `git status` and unpushed commits. Commit and push only if you were authorized to; otherwise say exactly where the work is.
2. **Settle unmerged work.** Name every unmerged branch, commit, uncommitted change (including untracked files) and closed but unmerged PR. Keep the session open unless each is merged under the normal approval rules or explicitly parked by the maintainer. The manager can pass on that decision the same way, quoting the maintainer's words and naming the work. Silence, a request to exit and a manager's request to run pre-close aren't parking decisions.
3. **Write down what's left** where the next session will look: the closed PR, an SKK issue, or the docs for a lesson. A chat, or one harness's memory, isn't a record. Never put internal detail in a public PR.
4. **Repeat the GitHub gate** before resource cleanup. Keep your claims until step 6.
5. **Stop what you started,** by process ID after checking what it is. Remove your temporary files and clean, merged worktrees. Leave everything else.
6. **Report** what's merged, what's live, what's parked, and where each remaining item is written down. Repeat the GitHub gate, release your SKK claims by setting each issue to its true state, then repeat the full gate immediately before declaring success. Only after every step succeeds, record `session closed, safe to exit` with the session identity on each ticket (in the handoff if unticketed). Otherwise report `session still open:` with the gap. On any late failure, supersede earlier success on every ticket, reconcile released claims without displacing another owner, and record cleanup already done and what needs restarting. Pre-close never closes the tab.

**Fleet tickets only:** after successful project pre-close and the final handoff to the manager, only the worker runs `python3 "$fleet" --fleet "$name" pre-closed` with the trusted Fleet path and assigned name (requires Rex Fleet #32). Later mail invalidates it: reassess and repeat pre-close before marking again. On a verified older version rely on current project evidence, never skip pre-close. A failed command on a supported version blocks closure: follow the late failure procedure above and notify the manager.
