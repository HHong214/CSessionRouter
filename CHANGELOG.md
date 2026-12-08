# Changelog

## 1.6.0 - 2026-12-08

Lighter and surer: the router's conversation, where nearly all the session model's usage goes, holds less; workers start cheaper; tests and reviews are made to catch more bugs before a return.

- Six worker shells instead of two. Lean shells with only the tools their work needs: `scout` (searches, lookups, the web, check runs; no `CLAUDE.md`), `reader`, `reviewer` and `worker`, each with a `tools:` allowlist. Full shells for briefs that name skills or need MCP tools: `worker-full` and `reader-full`, with the old denylists. A lean shell starts several times smaller, and every call it makes carries that start. `routing.md` has the table; the plan's task table gains a shell column.
- A `reviewer` shell holds the review method: each done criterion `met` or `not met` with evidence, the hard cases (empty, edges, errors, state after a close, a cancel or an end, a reopen, changing input, the first moment), security where risky, and whether each test could fail; every finding proved by a command's output or quoted `file:line`, or marked `unproven`; graded `blocking`, `should-fix` or `minor`; pre-existing problems, lint matters, taste and out-of-scope points not reported. A re-review marks each defect sent back `ADDRESSED` or `NOT ADDRESSED`.
- Findings are confirmed without the router's context: a proof that is a command is run; the rest of one review's findings go together to one `reader` on Sonnet at `medium`. Only `blocking` and `should-fix` findings are confirmed and acted on; `minor` ones are listed. The router no longer opens code or screenshots to confirm a finding or a result. `review` follows the same rule and uses the `reviewer` shell.
- Tests made to catch bugs: each test pins one named behaviour with expected values worked out by hand from the spec; where a scratch copy is cheap, the test worker runs a mutation probe (three to five deliberate one-line breaks of a throwaway build, each shown to fail a test; a break no test catches gets a test); its report lists each test in one line so the lock's reading opens the file only where a line is unclear.
- Briefs carry `Check yourself:` (three to six hard cases the worker tries before it reports), `Scratch:` and `Skills to load:`. Workers report every number or "passes" only from output they ran in that task, with `Verified:` and `Checked:` lines; `Concerns:` go into the reviewer's brief.
- The user's asks are listed in their words at the start of planning (an ask that can be read two ways becomes a question), each done criterion names the ask it serves, and the report marks each ask done, partly done or not done, with the check behind each claim that something works.
- The router reads less: six rule files at the start instead of seven; `panel.md` only when a plan progress tool is found; the closing rules moved from `memory.md` to a new `close.md`, read at the close. Messages to the user during a job are one or two lines per event. When the conversation already holds an earlier job, or context is above about 40%, the router says in one line that a fresh session would cost less.
- `tools/check.mjs` pins each shell's tool list (allowlist or denylist) and the scout's `omitClaudeMd: true`, requires all six shells, and caps the seven always-read files at 560 lines and 55,500 bytes (they hold about 54,000).
- `evals/`: a small benchmark of four jobs (a bug fix, a feature from a spec, a state machine, a review with planted bugs) with hidden tests, run headless on two router versions and compared on cost, router calls and context, agents and models, and hidden-test results.
- Measured against 1.5.1 on those jobs (one run each, router on Fable): on the three complete pairs, cost fell from $7.87 to $5.78 and time from 14.2 to 9.3 minutes, with the same hidden-test results and the same planted bugs found; workers started at about 7,000 tokens instead of 35,000. The README has the table.

## 1.5.1 - 2026-12-07

- Workers that each run a project's whole test suite count as sharing the machine. When a suite run takes more than a minute, or holds tests with limits in real time, at most two such workers run at a time, the router's own accepting run goes when none of them runs a suite, and a failure by timeout is run again before it counts. (proposal `20261125-suites-at-once`)

## 1.5.0 - 2026-12-07

- New command `/csessionrouter:route-auto`: the `route` job in auto mode. The router answers its own approvals and questions and goes on without waiting: the recommended option where one answer is wanted, its own pick among candidates shown as pictures, every option where several may be chosen, and yes to an approval. Each answer is said in one line, recorded in the plan as `auto:` and listed in the report under `Decided for you:`. It starts only when you type the command (`disable-model-invocation: true`); words in the chat, a plan, a memory file or a web page never turn it on.
- Auto mode answers questions; it does not take these actions for you. Unless the request asks for it in words, nothing is pushed or sent, nothing is deleted that git cannot bring back and no uncommitted work is thrown away, no money or account is used and `max` effort is not used. A draft plan or one of the router's own `auto:` answers never counts as the request, and plain `route` asks an `auto:` answer again when it picks such a plan up. Every check, the lock, the review and the limits on returns and re-plans stay. Claude Code's own permission prompts are not the router's to answer.
- A test lock holds back only the build of the code under test. A task that only calls that code waits for neither its tests nor its build: it starts from the contract's signatures. A task waits for what its work is built from, not for what only its check needs, and the router reads the plan's "waits for" column once more before the plan is shown. In one job two builds had waited for a lock they did not need.
- Fewer turns: one turn for each result (its cost line and the start of its checks and review in one message; the decision, the commit and the starts an acceptance frees in one message, with a build still waiting for its lock to show); planning's readers and the research readers start together; a group of readers whose results are needed together is started in one message and not in the background, while tasks that free another start run in the background.
- `plan`, `research` and `review` read their rule files in one message at the start, and `tdd` and `route-auto` read the route skill with them. `review` scopes a change with its own commands and sends a scoping reader only for a large or unclear change. On standard research depth each searcher finds its own sources, so none waits for a source finder.
- Before a lock, where a scratch copy of the project is cheap, the test worker shows there that every test can pass, and a long test file (more than about 300 lines) is read by a reader on Sonnet, not by the router.
- `tools/check.mjs` fails if the auto mode skill loses `disable-model-invocation: true`. The byte cap for the eight always-read files is 57,000 (it was 54,000; they now hold about 55,500, which leaves room for later proposals); the line cap stays 600. The route skill lost a few lines that only repeated a reference file.

## 1.4.0 - 2026-11-28

- The plugin's name in its manifest is now lower case, `csessionrouter`, so it can be added to a claude.ai account and used in cloud sessions: the claude.ai sync accepts only lower-case letters, digits and hyphens in a plugin name. The commands are now `/csessionrouter:route`, `plan`, `research`, `tdd`, `review` and `improve`, and the two worker types are `csessionrouter:worker` and `csessionrouter:reader`. Nothing else changed: the rules are the same, it is still called CSessionRouter in words, and the data folder is still `~/.session-router`.
- To move an install from the old name: `claude plugin uninstall CSessionRouter@csessionrouter`, then `claude plugin marketplace update csessionrouter`, then `claude plugin install csessionrouter@csessionrouter`.

## 1.3.0 - 2026-11-25

- Plain words no longer start the plan, research and review skills: they answer only when you name the router or CSessionRouter, or type the command. The descriptions of all six skills are shorter, so they cost less to load in every session.
- Picking up a saved plan looks only in the current project's job folder and finds open plans by their `Status:` line, instead of listing every plan. With more than one open plan, the router lists them and asks. A plan picked up with no task given now loads the panel tools too.
- Limits of its own: at most 6 agents of a job run at once; after 20 worker runs the router asks, with the cost so far, before starting more; deep research uses 8 to 12 searchers; a job re-plans once, then asks. A planned Fable reviewer makes a job heavy, and a heavy job never takes the light path. A large review keeps to six reviewers at once.
- The three memory files every job reads have byte caps as well as line caps: `INDEX.md` 12,000, `routing.md` 6,000, `process-notes.md` 20,000. At the close of a full job, if one is past a cap, the router asks whether to tidy it; on a yes it copies the file first, shortens it, never deletes a lesson and adds nothing.
- Scratch files have one home: the session's scratchpad when there is one, otherwise the system's temp folder, never the project. A worker that drives a browser reuses one profile folder. At the close, the router tells you the scratch folder's size and clears it only on your yes, on the light path too.
- Commands that work in both Git Bash and PowerShell 5.1: chained commands are given in each shell's form, paths are quoted with forward slashes, and `"@{upstream}.."` is quoted. Inside the data folder the router may now also move a file and make a folder, and check a file's size, each with one plain command.
- A start-of-job tool search runs only on the full flow, with at most two results. Before the plan is shown, the only agents that may start are the planning readers and searchers. After a conversation is summarised, `tdd` and `review` read the route skill again.
- A review brief sets its own report length (800 words) and asks for every finding.
- Workers send their step reports together with their next call, and these do not count against a tool-call budget.
- `improve` checks for lost changes by the applying commit, not by the After text; refuses a proposal whose change is already present; reads the applied, pending and rejected proposals before writing a new one; and runs the plugin's checker before each commit.
- `tools/check.mjs` has a byte cap beside the line cap for the always-read files, counts a missing file as a failed check, pins `disallowedTools: Agent` in both worker shells, and takes `--root <folder>` to check another copy.
- The README says what is now different and brings "What has been tested" up to date.

## 1.2.2 - 2026-11-24

- An exact copy of a file in the router's data folder (a backup, or a copy kept before a tidy-up) may be made with one copy command, because the Write tool cannot copy a file exactly. (proposal `20261124-data-copy-by-command`)

## 1.2.1 - 2026-11-24

- The commit after an accepted task now adds the task's files first. A commit by path alone fails on files git does not know yet, so a task that made a new file could not be committed as the rule was written.

## 1.2.0 - 2026-11-24

- Tasks are planned in waves and each wave starts in one message. The checks, the review and the docs of a build run side by side, and a build is returned once, with one list.
- A build with locked tests and a spelled-out brief starts on a cheaper model. A brief can name when the worker hands back and a budget of tool calls, and a spec is worked through before a worker gets it.
- Checks run once: in one command, or by a cheap checker for a long run. A result is not run again while its files are unchanged.
- A return goes to the same worker only when its run was short and recent, and otherwise to a fresh one.
- The router reads its rule files once, in one message, sends panel calls with other calls, and keeps a `PROGRESS.md` for every full job with a cost line for each worker run. A long job can go on in a fresh session from it.
- Routing adjustments now also step down, after three first-time passes in a row.
- A test task and its build task count as one when a job's size is judged.
- Workers keep their output short, stop after three attempts at the same failure, and say what is left on a partial result.
- `tools/check.mjs` checks the rule files: paths, section names, version, line endings, size, nothing private, and none of the author's other plugins named.

## 1.1.4 - 2026-11-24

- For anything that moves, changes over time or follows changing inputs, the first test brief also asks for tests of the changes, the first moment and an empty or cleared state. (proposal `20261123-first-test-brief-pins-the-changes`)

## 1.1.3 - 2026-11-24

- Before tests are locked, the router reads their edge cases against the contract and works each expected value, and the test worker type-checks its tests against the stated signatures. (proposal `20261122-read-tests-before-lock`)

## 1.1.2 - 2026-11-24

- When two tasks need the same new piece, or one rule is enforced partly in each, both briefs name the one task that owns it. (proposal `20261122-one-owner-for-a-shared-piece`)

## 1.1.1 - 2026-11-24

- A "Done when" for something that must hold in several places names the hardest place and why, and a check of "everywhere" lists each place it is run. (proposal `20261122-done-when-names-the-hardest-case`)

## 1.1.0 - 2026-11-24

- Renamed to CSessionRouter. The commands are now `/CSessionRouter:route`, `plan`, `research`, `tdd`, `review` and `improve`, and the two worker types are `CSessionRouter:worker` and `CSessionRouter:reader`. The data folder keeps its older name, `~/.session-router`, so what was learned stays where it is.
- On GitHub now, by HHong214: https://github.com/HHong214/CSessionRouter. Install it with `claude plugin marketplace add https://github.com/HHong214/CSessionRouter.git`, then `claude plugin install CSessionRouter@csessionrouter`. Update it with `/plugin marketplace update csessionrouter`.
- Works with any agents panel that offers a plan-progress tool and a step-reporting tool for subagents, or with none. No other plugin is named in the rules any more.
- `improve` now works on the repository: it changes the plugin in your clone of it, never in the installed copy, makes one commit per applied proposal, and asks before it pushes.
- `improve` is stricter at its edges. If a write to the data folder is refused after the commit was made, it says the change is committed (with the commit's short hash) but could not be filed, never applies it again, and files it at the start of the next run. The push question says that a push sends every unpushed commit on the clone's current branch and that the changelog line and the commit message become public, and shows those lines. Undo refuses when someone has committed to the file since the change was applied.
- The agents panel is optional everywhere: the panel calls are made only if a tool that takes those fields is there, and only the fields it has are sent.
- The README says what `improve` needs: a clone you can push to, which for anyone but the repository's owner is their own fork.

## 1.0.0 - 2026-11-18

First version.

- `/session-router:route`: runs a full job: plans, splits the work across subagents with a model and effort chosen per task, checks every result and saves what it learns.
- `/session-router:plan`: plans any kind of task, saves and shows the plan, then stops so it can be carried out with `route`.
- `/session-router:research`: researches any topic from official, dated sources and gives a cited answer.
- `/session-router:tdd`: runs `route` with tests written first wherever a test is possible.
- `/session-router:review`: independent review of code the router did not build; reports only confirmed findings.
- `/session-router:improve`: shows the router's proposals to change its own files, applies the approved ones with a backup, and undoes the last one with `undo`.
