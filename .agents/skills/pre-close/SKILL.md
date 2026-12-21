---
name: pre-close
description: Tidy up when the user asks to end a skink-web session. Save work, record what's left where the next session will find it, and stop only what this session started.
---

# Pre-close

Rules: [the workflow](../../../docs/agent-workflow.md). Run this only when the user asks to end the session.

1. **Save the work.** For each worktree you made, look at `git status` and unpushed commits. Commit and push only if you were authorized to; otherwise say exactly where the work is.
2. **Settle unmerged work.** Name each open PR and unmerged branch, and ask whether to merge it, keep going or park it. Silence isn't an answer.
3. **Write down what's left** where the next session will look: the open PR, an SKK issue, or the docs for a lesson. A chat, or one harness's memory, isn't a record. Never put internal detail in a public PR.
4. **Release your claims** on SKK issues by setting each to its true state.
5. **Stop what you started,** by process ID after checking what it is. Remove your temporary files and clean, merged worktrees. Leave everything else.
6. **Report** what's merged, what's live, what's parked, and where each remaining item is written down.
