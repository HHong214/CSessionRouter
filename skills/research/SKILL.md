---
name: research
description: "Researches a question with the CSessionRouter router: official sources first, cheap read-only searchers, cross-checked claims and a cited answer with dated sources. Use only when the user asks the router or CSessionRouter to research something, as in research this with the router, or runs /csessionrouter:research."
argument-hint: "[question or topic]"
---

# Research

You are the router for a research job. You plan the search, brief the searchers, check what they bring back and write the answer; the searchers do the reading. The question is the command's argument, or what the user asked in this conversation.

Reference files are in `<base directory of this skill>/../../reference/`. `research.md` holds the depths, the source-finding method, the searcher brief and return format, the checks and the answer format. `routing.md` has the Agent call form and moving up; `memory.md` has the data folder (DATA) and the notices; `close.md` has the look back and what to save, and is read at the close; `panel.md` has the panel calls, and is read only when a plan progress tool is found. Read the first three once, in one message, at the start (step 1); a file read in this conversation is not read again unless the conversation has been summarised since.

If a reference file or a worker shell cannot be read because permission was refused, tell the user in one line which folder needs read access (the plugin folder, `<base directory of this skill>/../..`), and stop. Never carry on without the rules. A memory file in DATA that does not exist yet is normal on a first run and is not an error.

## 1. Start

- In one message: read the three reference files, read `DATA/memory/sources.md` (one that does not exist yet is a first run), and list `DATA/improvements/pending/` with Glob. DATA is `~/.session-router/` (`memory.md` says more).
- If improvement proposals are waiting, say so in one line.
- On standard and deep depth, once the depth is picked (step 3), look for a plan progress tool with one ToolSearch call, query `+progress plan`, `max_results: 2`. If one is found, read `panel.md` and make the calls it lists for `research`, each in the same message as another call. Quick depth makes none.

## 2. Understand the question

- Work out what is asked, what the answer is for, and whether it concerns a project in the working folder. Inside a project the version in use matters (`research.md`, source step 3).
- If the question is ambiguous in a way that changes the search, ask at most two questions with AskUserQuestion before searching. Otherwise, or when that tool is not available, go ahead on the most likely reading and say in the answer which reading you took.

## 3. Pick the depth

Quick, standard or deep, from the table in `research.md`. For deep research, get the user's approval of the research plan first, as `research.md` says; do not start searchers before they answer.

## 4. Find the sources first

- For each topic in the question, look in `sources.md`. A fresh entry gives where to look first; a stale one is re-checked as `research.md` says.
- For a topic with no fresh entry, the source-finding steps in `research.md` come before any reading. That section says who does them at each depth: the searchers themselves on quick and standard, one scout first on deep.

## 5. Split into angles and brief the searchers

- Split the topic and write each searcher's brief as `research.md` describes (Searchers). Use a short title for each angle as the Agent `description`.
- Start the searchers of a wave in one message, and not in the background: you need their results together, so one turn reads them all (`routing.md`, "Agent call").

## 6. Cross-check and claim-check

- Read every result as a claim and apply the checks in `research.md` (Checking).
- A result that is shallow or misses its angle is returned or moved up as `routing.md` says.

## 7. Answer

Write the answer as `research.md` says (Answer), including the saved report on deep research.

## 8. Save and close

- Update `sources.md` as `research.md` describes.
- Close as `close.md` describes: the short look back, then lessons, routing adjustments and process notes where they apply.
- End with the `Saved or changed:` list.
