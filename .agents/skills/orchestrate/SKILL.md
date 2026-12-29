---
name: orchestrate
description: Build a started change to Skink's site and look at it in a browser. Covers checking claims against the released app, building the smallest version, and when to split work between agents.
---

# Orchestrate

Rules: [the workflow](../../../docs/agent-workflow.md) and [`AGENTS.md`](../../../AGENTS.md). Needs a branch from **start**.

1. **Check the facts first.** For copy about Skink, find what makes it true in `samuelcole/skink-gecko` at the newest release's tag, and note the file. If the release doesn't do it yet, the site doesn't say it yet.
2. **For a bug, capture it** before changing anything: a screenshot, the console, or the failing command.
3. **Build the smallest whole version.** The owner follows [early drafts](../../../docs/agent-workflow.md#early-drafts) immediately at the first coherent safe commit. Read the Next.js guide for the part you're changing, and follow the code already there. Fix a small flaw you pass on the way and list it separately; report a larger one instead.
4. **Look at it** as the workflow's [Evidence](../../../docs/agent-workflow.md#evidence) section says, while you build and not only at the end.
5. **Split only independent work.** One agent is right for most changes here. If you do split, give each writer its own worktree, files and port, and tell it the outcome, the decisions already made and the checks to run. Workers don't merge, deploy or decide scope. Read every diff you take back.
6. **Commit** in steps that make sense alone, then go on to **finalize**.
