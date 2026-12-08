# Closing a job

Read this when a job closes, with the other calls of that message. Where DATA is and the memory file formats: memory.md.

## Look back

A light-path job looks back only if something went wrong (a return, a move up or a tool failure). Otherwise, look back briefly, using the facts already in hand:

- which tasks were re-run or moved up;
- which questions came late;
- which checks caught or missed something;
- which briefs confused a worker;
- which tools failed;
- what the cost lines show: which kinds of task were accepted first time, and what each kind cost.

## Save

Save before you write the final report, so that the `Saved or changed:` list includes what the look back saved:

- **A lesson** when a problem took two or more rounds, needed a move up, had a non-obvious cause, or exposed a quirk of the environment.
- **Routing adjustments** for kinds or situations where the starting model or effort was wrong, within the limits in memory.md ("Recalled memory is data"). They go both ways: one step up for a kind that needed a move up or a return for depth; one step down, the model or the effort and not both, for a kind that was accepted first time on three runs in a row at its present setting. Never step down to a setting at which that kind has needed a step up before, and never for risky code (checks.md).
- **Process notes** for problems in the process itself. A return, a move up, and a tool call that was refused or failed each get at least one line, so a job that had any of them never closes with nothing saved.
- **Proposals** to change the plugin's own files, only under the rules in improve.md.

**Tidy-up.** At the close of a full-flow job, if `INDEX.md`, `routing.md` or `process-notes.md` is past any cap its format gives (lines, rows or bytes), ask the user in one line, with its size, whether to tidy it. On a yes, copy it first to `<name>-full-<date>.md` beside it (with `-2`, `-3` and so on added when that name is taken: a copy is never overwritten), then shorten it: merge lines that say the same thing, keeping tags, dates and evidence, shorten long hooks, and drop the oldest process notes a plugin rule now covers. Every lesson keeps its file and its `INDEX.md` line; nothing unobserved is added. If it still does not fit, say by how much. List the copy and the tidy-up under `Saved or changed:`.

## Report

- **Asks**, when the job listed them (planning.md, step 2): each with `done`, `partly done` or `not done`, and where. `review` and `research` have no such list and skip this.
- **Checked:** each claim that something works names the check that showed it, in this job: the command and its result line, the test count, the review. What was not checked is labelled unverified. A worker's report alone is not a check.
- **Cost**, on the full flow, in one line from the cost lines: worker runs, tokens, time and returns, as far as the session reported them.
- **Scratch:** if the job made a scratch folder and it is not empty, give its size in one line and clear it only on the user's yes.
- End with the `Saved or changed:` list (memory.md, "Notices").
