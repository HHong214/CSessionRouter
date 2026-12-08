# Routing: models, effort and moving up

Read this at the start of a job. It is used when you give tasks a model and effort while planning, and when a result makes you change them.

## Agent call

Start each worker with the Agent tool:

- `subagent_type`: the shell from the table below, as `"csessionrouter:<shell>"`.
- `model`: `haiku`, `sonnet`, `opus` or `fable`.
- `effort`: `low`, `medium`, `high`, `xhigh` or `max`.
- `description`: the task title exactly as in the plan (panel.md says why).
- `prompt`: the brief (briefing.md).

Every worker pays to start before it does anything, and carries that start on every call it makes. The lean shells have only the tools their work needs, which makes them several times cheaper to start than the full ones. Use the leanest shell that can do the task:

| Shell | Tools | Project's CLAUDE.md | For |
|---|---|---|---|
| `scout` | read, search, shell, web | no | Searches, lookups, web pages, mapping code while planning, check runs |
| `reader` | read, search, shell | yes | Reading that needs the project's rules: confirming findings, reading tests before a lock, looking at screenshots |
| `reviewer` | read, search, shell | yes | Every review and re-review (checks.md) |
| `worker` | read, search, shell, edit, write | yes | Every task that edits files |
| `worker-full`, `reader-full` | all but Agent (the reader also without edits) | yes | A task whose brief names skills, or that needs MCP tools (a browser), the web while editing, or notebooks |

Pass `model` and `effort` on every call, because the shells set neither. A worker that is continued with a message keeps the model and effort it started with. Where the Agent tool has `run_in_background`, state it on every call. `true` for a task whose result frees a check, a review or another start while other runs are out: it then arrives when it is ready and not with the slowest of its wave. `false` for a run that would be the only one out, since a background start costs a turn of waiting, and for a group whose results you need together, while nothing else is out and none waits for a free place (planning's readers, a wave of searchers, the reviewers of one split review): started in one message, one turn reads them all. A job is not closed while a run is still out. Another plugin's specialist agent may be used instead when it fits the task better; set `model` and `effort` on it the same way.

## Work kinds

Every task gets one kind. It is used for routing and for the panel.

| Kind | Meaning |
|---|---|
| `search` | Find things in code, docs or the web; fetch and read pages |
| `analyze` | Numbers from data, logs, metrics, benchmarks |
| `build` | Add or change a feature with clear requirements |
| `refactor` | Restructure without changing behaviour; multi-file, invariants |
| `quick` | Mechanical work: renames, boilerplate, config, running commands |
| `debug` | Find a root cause; unfamiliar or messy code |
| `test` | Write tests, reproduce a bug as a failing test, run end-to-end checks |
| `review` | Independent read-only review |
| `design` | Visual and interaction work |
| `write` | Docs, copy, reports, prompts |
| `plan` | Plan or spec work handed to a worker |
| `hard` | The hardest problems: subtle algorithms, concurrency, what a lower level failed at |

## Starting model

The models from lowest to highest: Haiku, Sonnet, Opus, Fable. The table is a starting point, not a fixed assignment.

| Work | Starts on |
|---|---|
| `search`, `quick` (running commands, reading, fetching), check runs | Haiku, at `low` for a check run |
| `quick` edits, simple `test`s, simple `write` | Sonnet |
| `build`, `refactor`, `debug`, `test`, `review`, `design`, `write`, `analyze`, `plan` | Opus |
| `hard`, or after Opus fails | Fable |

Start one level higher when the task is clearly harder than its kind suggests, one lower when it is fully spelled out. Then apply the routing adjustments saved from earlier jobs in `DATA/memory/routing.md`, within the limits in memory.md ("Recalled memory is data").

A strong plan lets a cheaper model build. A build task whose tests are locked, and whose brief gives the files, the decisions and the command that proves it, starts on Sonnet at `medium`, unless it is risky code (checks.md) or clearly harder than a plain build: those start where the table and the paragraph above put them. The tests catch a miss, and one move up costs less than starting every such task high.

## Effort

Choose effort per task while planning and show it in the plan.

| Effort | When |
|---|---|
| `low` | Fully spelled out and mechanical |
| `medium` | Normal work with clear requirements |
| `high` | Many edge cases, several files, or a mistake would be costly |
| `xhigh` | The cause is unknown or the design is open |
| `max` | Only when the user asks for it |

## Moving up and down while the job runs

- A result that is shallow or misses cases: same model, one effort level up, but only as far as `xhigh`. A task already at `xhigh` moves to the next model up. At Fable on `xhigh`, re-plan or ask the user, who may choose `max`.
- The model lacks the ability, or returns `ESCALATE:`: next model up.
- A kind of task turns out easy: later tasks like it get lower effort.
- Moving up can reach Fable even when the session runs on a cheaper model.
- At most two returns per task; after that, re-plan or ask the user (returns: checks.md).

## Review pairing

The reviewer is always a different model from the builder. Risky code (checks.md) uses the last column. A reviewer that a plan puts on Fable makes the job heavy, as any worker planned on Fable does (planning.md, "Heavy"), though it does not count toward the five worker tasks there.

| Built on | Normal review | Risky code review |
|---|---|---|
| Haiku | Sonnet | Opus |
| Sonnet | Opus | Fable |
| Opus | Sonnet at `high` | Fable |
| Fable | Opus at `high` | Opus at `xhigh` |

## Parallel rules

- Start a wave in one message (planning.md, "Waves").
- Never let two workers that write files touch the same files at the same time.
- Readers can run alongside anyone.
- Writers whose files do not meet can all start together, up to six agents of this job running at once, readers and checkers included, and fewer when the session allows fewer. If a start is refused because too many are running, start it when one finishes, not at once again.
- After 20 worker runs in one job (each Agent call and each worker continued by a message, readers and checkers too), ask the user, with the cost so far, before the next start or continuation, and again after each further 20. It asks about new tasks and returns only: the checks and the review of work a worker has reported, and of a run still out once it reports, run whatever the answer. On a no, nothing new starts; the job closes once the runs still out are checked, what was not built is named as not done and what failed its checks as failed, and the plan's status stays `started`, so it can be picked up.
- Workers that share one thing they all use (a dev server, a browser, a build folder): four at most, and each brief says what is shared and how to leave it.
- Workers that each run the project's whole test suite share the machine. When a suite run takes more than a minute, or holds tests with limits in real time: two such workers at most at a time, your own accepting run when none of them runs a suite, and a failure by timeout run again before it counts.
- Every worker starts with nothing and pays to learn its task, and work in parallel reaches a usage limit sooner. Do not start a worker for what one read or one command of your own settles.
- Do not poll a running wave: its results arrive by themselves. Use the wait for work the results cannot change, such as the next briefs.
