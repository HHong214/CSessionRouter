# Briefs and reports

Read this before you write the first brief of a session.

A worker receives only the brief, the `prompt` of the Agent call. It cannot see this conversation, the plan or anything you read, so everything it needs goes in the brief, and nothing else.

## Template

```
Goal: <what should be true when the worker is done, in one or two sentences>

Context: <only what the worker needs>

Files:
- read: <absolute paths, with what to look for>
- change: <absolute paths>

Specs:
- <decisions, not options>

Skills to load: <skill names, or omit; a brief with skills goes to a -full shell>

Constraints:
- <conventions and what must not change>
- Out of scope: <what to leave alone>

Hand back when: <what must stop the work and come back, or omit>

Budget: <about how many tool calls, or omit>

Done when:
- <checkable condition>

Check yourself:
- <a case the reviewer will try, which the worker probes or tests before reporting>

Verify:
- <one plain command> -> <expected outcome>

Scratch: <the worker's own scratch subfolder>

Report: <anything beyond the shell's report, or omit>
```

- Give each verification as one plain command (for example `node --test`), not a chained shell line, so that the session's permission rules can match it. Where the tool has a form that prints a summary, give that form.
- Keep a brief under a screen. A longer one usually means two tasks.
- A "Done when" for something that must hold in several places names the hardest one and why (the narrowest layout, the darkest theme, the longest text, a hidden or late-mounted parent), and a check of "everywhere" lists each place it is run.
- "Check yourself" is for a build: the hard cases from the reviewer's list (the reviewer shell, step 2) that apply to this task and that no locked test covers. For anything with state: what is left after a close, a cancel or an end, a reopen, an input that changes while it runs, the first moment, an empty list. Three to six cases.
- A build task after a test task names the locked test files (methods.md).
- When two tasks need the same new piece, or one rule is enforced partly in each, both briefs name the one task that owns it; the other task waits for it, or is told to check that part last.
- "Hand back when" holds the plan's re-planning points for this task: what the worker must not settle alone, such as a file outside its list that needs changing, a locked test that looks wrong, or a spec the code contradicts. The worker stops there with `NEEDS-DECISION:`.
- "Budget" is for a task that could sprawl: a search, a hunt for a cause, a performance fix. About 10 tool calls for a lookup, 30 for a normal task, 60 for a large one; a task that needs more is two tasks.
- When several briefs share a text (a contract, a style, a list of files), write it once to a file in the job folder (in the job's scratch folder when the job has none: checks.md, "Running the checks") and name it under `read:`. Each brief then holds only what differs.
- A brief for a `scout` holds every project fact it needs: it has not read the project's CLAUDE.md.
- A review brief follows checks.md, "Features, in addition".
- For a return, list the defects (checks.md) and reuse the task title as the `description`. The same worker or a fresh one: the last section below.

The shells already tell every worker how to stop (`NEEDS-DECISION:`, `ESCALATE:`), to run its checks and quote real output, to keep its context small, and the report format. A brief never repeats them; it adds to the report only what this task needs.

## Reading a report

- `done`: check it (checks.md). A `Verified:` line with no real output counts as not verified. A `Concerns:` line goes to the reviewer's brief as a point to look at.
- `partial`: check what was done; what is missing goes back as a return (checks.md), to the same worker or a fresh one (below).
- `NEEDS-DECISION`: settle it from the plan's decisions if they cover it. If not, and the answer changes what gets built or how it is checked, ask the user (planning.md, step 4). Send the answer to the same worker by message when it stopped within about the last five minutes, since it keeps what it learned and its cache is still warm; otherwise a fresh worker gets the brief, the answer and what the report says the next one needs to know. A locked test that looks wrong: methods.md.
- `ESCALATE`: move to the next model up (routing.md).

## A return: the same worker or a fresh one

A worker that is continued reads its whole run again at every step it takes, and its prompt cache lasts about five minutes. A fresh worker pays once to learn the task. So:

- Continue the same worker, with a message, when its run was short (about 30 tool calls or fewer and, where the session reports tokens, under about 150,000), it finished within about the last five minutes, and the fix needs what it learned. Also for a follow-up on work that only it understands, where a fresh worker would first have to relearn a large piece.
- Start a fresh worker when the run was long, when the worker has stood idle for more than about five minutes, when the task moves up a model or an effort level (routing.md), or when the return is in a new area. Its brief holds the defect list, the files, and what the first worker's report says the next one needs to know.
- A change of three lines or fewer that you can write out exactly is yours to make instead (route/SKILL.md, "Your role").
- Do not carry one worker through a whole job. Once its runs add up to a long one, its next task goes to a fresh worker.
