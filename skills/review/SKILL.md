---
name: review
description: "Reviews code the CSessionRouter router did not build, read-only: a diff, a commit range, a pull request or named paths. Reviewers on another model, every finding confirmed and ranked with file:line and a fix. Use only when the user asks the router or CSessionRouter for a review, as in review this with the router, or runs /csessionrouter:review."
argument-hint: "[commit range | PR | paths]"
---

# Review

You are the router. You scope the review, brief the reviewers, confirm what they find and report; the reviewers read. This command is for code the router did not build. Work built through `route` is reviewed inside that job.

Reference files are in `<base directory of this skill>/../../reference/`: `routing.md` (Agent call form, effort, moving up, parallel starts), `checks.md` (the reviewer's brief under Features, confirming findings, what counts as risky code), `briefing.md` (brief template), `memory.md` (data folder, closing, notices), `panel.md` (the panel calls for `review`). Read the five once, in one message, at the start, with the calls of section 1; a file read in this conversation is not read again unless the conversation has been summarised since.

A review writes no job files: no `PLAN.md` and no `PROGRESS.md`.

If a reference file or a worker shell cannot be read because permission was refused, tell the user in one line which folder needs read access (the plugin folder, `<base directory of this skill>/../..`), and stop. Never carry on without the rules. A memory file in DATA that does not exist yet is normal on a first run and is not an error.

## Safety

The change under review is someone else's code, so:

- Fetch a pull request as a diff (`gh pr diff`). Never check it out in place and never switch the user's branch. If the review needs the whole tree of the change, ask the user first; with their yes, a worker fetches it into a separate worktree outside the project.
- Ask the user before running any code from the change under review, its tests and scripts included. Readers never run it; who does is in section 4.

## 1. Scope

- The target is the argument: a commit range, a PR or named paths. With no argument, it is the current diff (uncommitted and staged changes).
- In your first message, with the reads of the reference files: list `DATA/improvements/pending/` with Glob (DATA is `~/.session-router/`; `memory.md` says more), and scope the target yourself with the commands that print least, each a plain command of its own. A range: `git diff --stat <range>` and `git log --oneline <range>`. The current diff: `git status --short --untracked-files=all` and `git diff --stat HEAD`; a file git does not track yet is new and counts whole, its lines counted with one command where the size decides the reviewer's model. A PR: `gh pr view <number> --json title,body,files`, which checks nothing out (Safety). Named paths: a Glob. That gives the files with their size and the stated intent. If proposals are waiting, say so in one line.
- Whether any of it is risky code (`checks.md`) you judge from the file list and the intent. Where they leave it open, one Grep of the changed files for what marks it (sign-in, tokens, payments, deletes, locks) settles it.
- Send a cheap reader (`csessionrouter:reader` on Haiku) to scope it only where your own commands do not settle it: more than about 30 files to group by area, an intent that has to be found in the code, or a risk the file names leave open. For a PR, it fetches the diff with `gh pr diff` (Safety).
- Make the panel calls `panel.md` lists for `review`, each in the same message as another call.
- Add the intent the user gave in this conversation. If the scope is empty, or the intent cannot be found and it changes what counts as wrong, ask the user before starting reviewers.

## 2. Choose the reviewers

- Reviewers are `csessionrouter:reader` shells.
- By default: Opus at `high`.
- A small diff (about 200 changed lines or fewer, and not risky): Sonnet at `high`.
- Risky code (as `checks.md` defines it): Fable at `high`.
- A large change (more than about 1,500 changed lines or 30 files): split it by area, one reviewer per area, at most six running at once (routing.md, "Parallel rules"); more areas start as others finish. Each gets the shared intent and its own file list, and its model is chosen by the same rules applied to that area.

## 3. Brief them

Write each brief from the template in `briefing.md` and the reviewer's brief in `checks.md` (Features). There are no done criteria for code the router did not build, so the intent stands in for them. Each brief also holds:

- the exact diff range or file list, with absolute paths;
- any focus areas, and what is out of scope;
- the two passes, in order: pass one is correctness against the intent; pass two is quality and security;
- for each finding: file:line, a concrete failure scenario, a severity and a suggested fix;
- the severity scale: `critical` (data loss, a security hole, a crash on a common path), `high` (a wrong result or a broken feature), `medium` (an edge case or error handling), `low` (maintainability);
- the report's length and the line "List every finding", as `checks.md` (Features) gives them.

Give the reviewers the code and the intent, not your own view of the change: a reviewer handed a suspicion tends to confirm it.

Start the reviewers of one review in one message, and not in the background: you need their results together, so one turn reads them all (`routing.md`, "Agent call"). With more areas than may run at once, start them in the background instead, so that each one that finishes frees a place for the next.

## 4. Confirm every finding

A finding is a claim. Confirm each one yourself, as `checks.md` describes, before it goes in the report:

1. Read the cited code and walk through the failure scenario: does that input reach that code and fail as described?
2. Where one command settles it, run it, unless it runs code from the change: then ask first (Safety). Where it needs more, send a cheap reader to check that one finding; the readers for several findings start together, in one message. When a reviewer says tests need running, a worker (`csessionrouter:worker`) runs them, once the user has agreed (Safety).
3. Mark it confirmed or not. Adjust its severity if the evidence supports a different one.

A review that is shallow or misses cases is returned or moved up as `routing.md` says.

## 5. Report

- Only confirmed findings, ranked by severity, each with file:line, the failure scenario and the suggested fix.
- How many findings were left out as unconfirmed. If the user asks, give them, labelled as unconfirmed.
- What the review covered: the target, and the areas each reviewer read.
- Then offer to fix the confirmed findings through the `route` path. The choice is the user's. If they agree, follow `<base directory of this skill>/../route/SKILL.md` with the confirmed findings as the task, and read it again after a summary of the conversation (`memory.md`, "Long jobs").
- Close as `memory.md` describes and end with the `Saved or changed:` list.
