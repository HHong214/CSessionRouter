# Checks and returns

Read this at the start of a job. It is used while planning, to write each task's check, and when a task comes back. A worker's report is a claim until these checks have run.

## Every code task

- The project's own build, type-check and lint, where they exist.
- Tests re-run fresh by someone other than the builder, the output read, more than zero tests ran.
- Every new dependency verified to exist in its official registry, and to be the intended package, before it is installed.
- The diff compared with the brief: no unrelated files.
- Locked test files unchanged (methods.md).

## Running the checks

The checks run once for each result, in the way that costs least and still shows the real outcome.

- One command where it can be one: the build, the type-check, the lint and the tests in a row, stopping at the first failure, with the output sent to a file in the job's scratch folder and its last lines printed. Chain commands as one: `A && B && C` in Git Bash, `A; if ($?) { B }; if ($?) { C }` in PowerShell 5.1. Read the counts and the result, not the whole log.
- **Scratch.** The job's scratch folder is named as the job folder is (date and short title), or for the date and the task when there is none, in the session's scratchpad when the environment names one, otherwise in the system's temp folder, never in the project. Every brief names its own subfolder there for whatever the worker writes that is not its result; one that drives a browser names one profile folder in it, reused for every start. At the close, if the job made a scratch folder and it is not empty, tell the user its size in one line and clear it only on their yes (close.md).
- A run that is long, or that prints a great deal, goes to a checker: a `scout` on Haiku at `low` that did not build the task. Its brief lists the commands, the files the task may change and the locked test files, and says this is a check run.
- Start the checks and the review in one message. Neither waits for the other.
- A slow suite is still run for every code task. Send it to a checker, so that it runs while the review does.
- Do not run again what your own run or a checker's has shown, unless the files it covers have changed since. A worker's own report never stands in for that run.

## Features, in addition

- Tests first (methods.md).
- A review by a different model (pairing in routing.md), in a `reviewer` shell, started with the checks. The shell holds the method and the report format; the brief holds the change (files or diff range), the done criteria, whether the code is risky, the builder's `Concerns:` line, and what is out of scope. Not the builder's report, and not your own view of the change. In a `route` job the brief lets the reviewer run the tests and probes that write nothing.
- **Confirming.** Only `blocking` and `should-fix` findings are confirmed and acted on. A `minor` one is listed in the report as noted, not returned. A finding whose proof is a command is confirmed by running that command, in your own check or the checker's: it fails as the finding says. The rest of one review's findings, quoted lines or `unproven`, go together to one `reader` on Sonnet at `medium`, which tries each failure scenario and returns each as confirmed or not, with its evidence. Do not open the code yourself to confirm a finding, unless the fix falls within your three-line exception. A finding that is not confirmed is not acted on; the report counts it as unconfirmed.
- The failed checks and the findings confirmed go back in one defect list, so that the task is returned once. Wait for both before you return, unless a failed check makes the review pointless.

## Risky code

Sign-in, money, user data, deletion, concurrency, anything security-sensitive, a public API: also a security and secrets pass, and the reviewer comes from the risky column of the pairing table (routing.md).

## Other kinds of work

- **UI:** screenshots or a preview, looked at by a `reader` (a `reader-full` when it must drive a browser tool) against your written list of what each picture must show. It returns each point as pass or fail with the picture's path. Open a picture yourself only for a point that failed, or when the user asked to see the result.
- **Apps:** a real end-to-end run, not only unit tests.
- **Non-code tasks** (writing, research, analysis): checked against the brief, with facts and sources spot-checked.

## By size

| Size | Checks |
|---|---|
| Small change: alters no behaviour (a rename that nothing outside the code sees, a config value, a typo, a comment), or fixes a bug whose cause is one known line | The every-task checks plus one regression test |
| Feature: any change that adds or changes behaviour, however small (a new function, option or rule) | Add tests first where it can be tested, and the review. This holds on the light path too |
| New project | Add slices |

## Returns

A returned task gets a precise defect list, not the task re-explained. Each defect names the `file:line`, what is wrong, and what correct looks like. Whether the return stays at the same model and effort or moves up: routing.md. Whether the same worker goes on or a fresh one starts: briefing.md. After a return, the checks run again, and the review is a re-review (the reviewer shell): each defect sent back is marked addressed or not, and only what the fix changed is looked at anew. Its reviewer is the one the pairing gives for the model that made the fix. At most two returns per task; after that, re-plan or ask the user. A job re-plans for a failing task at most once, under this rule or routing.md, "Moving up and down while the job runs"; after that, where either says to re-plan or ask, ask the user. A re-plan is saved in `PLAN.md`, noted in `PROGRESS.md` where the job keeps one, and shown in the reply as the first plan was; if the job is heavy, or the re-plan makes it so, wait for approval again (planning.md, step 7). A confirmed review finding goes back to a worker the same way (route/SKILL.md, section 6).
