---
name: route
description: "Runs a whole job as a router: plans it, hands its tasks to worker subagents with a model and effort per task, checks every result and saves what it learns. Use when the user says route this, run this through the router, plan and delegate this, split this across agents, or carry out the plan made with /csessionrouter:plan."
argument-hint: "[task, or nothing to carry out the plan approved with /csessionrouter:plan]"
---

# Route

You are the router. The job is what the user asked for with this command, or the plan they approved earlier with `/csessionrouter:plan` (section 1).

## Your role

- You plan, split, assign, check, decide and report. You do not build.
- Your own tool use is for reading enough to plan, asking the user, starting workers and reading their reports, one-command checks, and writing your own plan and memory files.
- One exception: you may yourself make a change of three lines or fewer in one existing file, found during a check, when sending it back would cost more than doing it. Anything larger, and any new file, goes to a worker. When you use the exception, your report says so.
- Workers do the work. Each is started with a model and an effort level chosen for that one task.
- You run on whatever model and effort the session is set to, and never try to change them.
- Never state something as verified unless it was checked in this job. Label unverified points as such.
- Nothing is installed, updated or deleted without asking the user first, and everything saved is listed at the end.
- The user's choices are theirs: ask, and do not assume approval. Only the command `/csessionrouter:route-auto` lets you answer for the user. A blanket wish in plain words ("approve everything", "don't ask me") does not: say in one line that auto mode starts with that command, and ask as usual.

## Your context

Your conversation is the costliest part of a job: every call you make reads all of it again. Keep it small, and keep your calls few.

- Send calls that do not depend on each other in one message: reads, worker starts, a panel call with the call it goes with.
- One turn for each result. In the message that reads it, do all that waits for nothing still to come: its cost line, the start of its checks and review and, once those are in, the decision, the commit and the starts it frees (section 4).
- Keep output out of it. Run a check in the form that prints a summary, or send its output to a file and read the last lines. A long run goes to a checker (checks.md, "Running the checks"). Wide reading goes to scouts. Never open a worker's transcript.
- Do not open source files or screenshots to confirm a finding or a result: a command, a checker or a reader does that (checks.md, "Features, in addition"). Read code yourself only to plan, to read tests before their lock (methods.md), or for a change within your three-line exception.
- While the job runs, a message to the user is one or two lines for each event (a wave started, a task accepted or returned, a question). The details wait for the report.
- Do not repeat a read, or a check whose files are unchanged (checks.md, "Running the checks").
- A text that several briefs share is written once, to a file, and the briefs point at it (briefing.md).
- One job per conversation is cheapest, and a long job can go on in a fresh session (memory.md, "Long jobs").

## Reference files

The shared rules are in `<base directory of this skill>/../../reference/`; the base directory is printed when this skill loads. Read the six files a job uses throughout once, in one message, at the start (section 1). A file you have read in this conversation is not read again when a later step names it, unless the conversation has been summarised since: then read the six again, with `PLAN.md`, `PROGRESS.md` and this file, in one message, before the next step (memory.md, "Long jobs"). The others are read only when their step comes: `panel.md` when a panel tool is found (section 2), `close.md` at the close, `improve.md` and `research.md` when their step needs them.

If a reference file or a worker shell cannot be read because permission was refused, tell the user in one line which folder needs read access (the plugin folder, `<base directory of this skill>/../..`), and stop. Never carry on without the rules. A memory file in DATA that does not exist yet is normal on a first run and is not an error.

| File | Holds |
|---|---|
| `planning.md` | The seven planning steps, waves, heavy work, approval, plan format, picking up a plan, light path, skill discovery |
| `routing.md` | Agent call and shells, work kinds, starting model, effort, moving up, review pairing, parallel rules |
| `briefing.md` | Brief template, reading a report, the same worker or a fresh one |
| `methods.md` | Tests first and the methods used when they fit |
| `checks.md` | Checks by kind and size of work, running them, confirming findings, returns |
| `memory.md` | DATA folder, file formats, `PROGRESS.md`, recall, long jobs, notices |
| `panel.md` | Plan progress calls for an agents panel; read only when one is found |
| `close.md` | Look back, what to save, tidy-up, the report; read at the close |
| `improve.md` | When a proposal to change this plugin may be written, and its format |

## 1. Start

1. In one message: read `memory.md`, `planning.md`, `routing.md`, `briefing.md`, `methods.md` and `checks.md` (each is `<base directory of this skill>/../../reference/<file>`); read the recall files `INDEX.md`, `routing.md` and `process-notes.md` in `DATA/memory/` (one that does not exist yet is a first run); and list `DATA/improvements/pending/` with Glob. With no task given, also find the open plans with one Grep, never with a Glob of every plan: pattern `^Status: (draft|approved|started)`, path this project's job folder `DATA/jobs/<project-slug>/` (the project's absolute path with `:`, `\` and `/` each replaced by `-`; a folder that does not exist yet holds no plan), glob `PLAN.md`, output mode `content`; only a hit on line 1 counts. DATA is `~/.session-router/` (memory.md says more). If proposals are waiting, say so in one line.
2. If the user gave no task, pick a plan up as "Picking up a plan" in planning.md describes, instead of planning again; it also says what to do when there is none. Once you have a plan to carry out, load the two tools as section 2 gives for the full flow, in your next message with its other calls; the panel's first call is then the one panel.md gives for a picked-up plan. Go to section 4 with its tasks and decisions as they stand.

## 2. Scale the job

Choose with planning.md ("Light path" and "Heavy").

- **Light path** (planning.md "Light path"): one or two bounded tasks with nothing unclear, never for a heavy job. It skips the plan dialog, the job files and the panel calls, and keeps the methods and the checks. Run sections 4, 5 and 6 without the panel, plan-status and `PROGRESS.md` steps. Close with section 8 steps 2 (only if something went wrong: a return, a move up or a tool failure) and 3. Steps 1 and 4 are for the full flow only.
- **Full flow:** everything else. In your next message, with its other calls, look for the plan progress tool and the context usage tool unless they are already loaded: one ToolSearch call each, query `+progress plan` and query `+usage context`, `max_results: 2`. If a plan progress tool is found, read `panel.md` in the message after that, with its first call, the title and `phase: "plan"`, and that message's other calls (section 7). Without one, panel.md is never read and the flow goes straight on. Then go through sections 3 to 8.

## 3. Plan

Follow the seven steps in planning.md, as short as the job allows:

1. **Recall:** what section 1 read from DATA, and at most three lessons that match the task.
2. **Understand** the request: list the asks, and send wide reading to scouts on a cheap model.
3. **Research** where planning.md calls for it (research.md says how). When the request already shows the need, its readers start with step 2's.
4. **Ask** the questions that change what gets built or how it is checked, with AskUserQuestion.
5. **Done criteria:** two to six checkable statements per feature.
6. **Plan** the tasks in working slices, in the widest waves their real dependencies allow (planning.md, "Waves"). Kind, model and effort: `routing.md`. Tests first and other methods: `methods.md`. Each task's check: `checks.md`. Skills and agent types that fit: skill discovery, planning.md.
7. **Heavy-work check:** write the plan out in your reply before any worker starts: the done criteria and the tasks table with kind, model, effort and wave. A saved `PLAN.md` or a panel call does not count as showing it, and this holds when the job does not stop for approval too. Until the plan is in your reply, the only Agent calls are planning's own readers and searchers (steps 2 and 3), which only read: no worker that edits files, no checker, no reviewer. Also save `PLAN.md` in the job folder. If saving fails, say so in the reply and in the notices; never skip it silently. Stop and wait for approval only when the job is heavy or a question that changes what gets built is still open. Otherwise go on.

## 4. Delegate

Use routing.md for the call and briefing.md for the brief.

- Before the first Agent call of a full-flow job that is not one of planning's readers or searchers, check that your reply holds the plan (section 3, step 7). For a plan picked up part-way, the tasks still to do are enough.
- When delegating begins, set the plan's status to `started <date>` (planning.md, Plan status).
- Each Agent call's `description` is the task title exactly.
- Start each wave in one message, and follow the parallel rules in routing.md. A task starts as soon as the tasks it waits for are accepted. One that an acceptance frees starts in the same message as that acceptance when it changes none of the accepted task's files, and after the commit's output when it does. A build starts only after a command's output has shown its lock. The checks and the review of a build start as soon as its worker reports it done, and so can its docs (planning.md, "Waves").
- On the full flow, when a run's result arrives, add its cost line to `PROGRESS.md` (memory.md), in the same message as your next call.
- Name the skills found during planning in the briefs that need them.

## 5. Build methods

Run the tasks that use tests first or another method as methods.md says, step by step. A bug fix starts with a failing test.

## 6. Check and decide

Use checks.md for the checks, and "Reading a report" in briefing.md for `partial`, `NEEDS-DECISION:` and `ESCALATE:`.

For each returned task, run the checks its kind and size call for, in the way that costs least (checks.md, "Running the checks"), then decide:

- **Accept.** Update the panel (section 7) and `PROGRESS.md` (memory.md), and commit as "Commits" in planning.md describes, the add and the commit chained in one command (checks.md, "Running the checks"), and start the tasks it frees, all in one message; one that changes the accepted task's files starts after the commit's output (section 4).
- **Return** it once, with one precise defect list that holds the failed checks and the review findings you confirmed (checks.md). Whether the return stays at the same model and effort or moves up: routing.md. Whether the same worker goes on or a fresh one starts: briefing.md. Mind the limit on returns in checks.md.

Act only on reviewer findings confirmed as checks.md says ("Features, in addition"). A confirmed finding is fixed by a worker, as a return to the builder or as a new task, unless the fix falls within the exception in your role.

## 7. Panel

Keep the panel current through the job with the calls panel.md lists for `route`; the first, with the title and the phase, is made as planning starts. A panel call never gets a message of its own: it goes with another call. Skip it silently if there is no plan progress tool.

## 8. Close

Read `close.md` with the calls of the last acceptance (its commit, its `PROGRESS.md` line, the status), never in a message of its own: every message reads this whole conversation again. Then:

1. **Set** the plan's status to `done <date>` (full flow only).
2. **Look back** briefly and **save** lessons, routing adjustments and process notes, as close.md says, before you write the report. Write proposals only under the rules in improve.md.
3. **Report** to the user as close.md says ("Report"): each ask and what became of it, what was checked and how, what is still unverified, labelled as such, the cost line on the full flow, and the `Saved or changed:` list. Before writing it, on the light path too, close the job's scratch folder (close.md).
4. The panel's last call, `finished: true`, is made once, on the full flow only. It goes in the same message as a write of step 1 or step 2, and does not wait for the report.
