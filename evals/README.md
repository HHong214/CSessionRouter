# Evals

A small benchmark for comparing two versions of the router on the same jobs. It is not part of the plugin: the plugin copy each run loads leaves this folder out.

## Jobs

Each folder in `jobs/` holds `job.json` (the command and the task), `project/` (the starting code, made a git repository with one commit), and either `hidden/` (tests the router never sees, copied in only for scoring) and `reference/` (a solution that passes them), or `change/` (a second commit to review) with `answers` in `job.json`.

| Job | Command | What it tests |
|---|---|---|
| `bugfix-paginate` | `route-auto` | A bug fix against five rules in a README: an off-by-one and an out-of-range page |
| `feature-duration` | `route-auto` | A parser and formatter built from a spec, with a units table already in the project |
| `state-combobox` | `route-auto` | A reducer for a combobox with state that changes: open, close, filter, highlight, select, reopen |
| `review-planted` | `review` | A commit with three planted bugs (path traversal, an off-by-one page, a missing `await`) and one harmless rename |

## Running

```
node evals/run.mjs --plugin <plugin folder> --job <job> --label <label> [--model claude-fable-5-2] [--effort <level>] [--budget 60] [--root ~/code-evals/runs]
```

- The plugin folder is a copy of the repository without `.git` and `evals/` (for example `git archive main | tar -x -C <folder>` for the released version).
- Each run gets its own folder under the root: the project, a `home/` with a copy of `~/.session-router`, `command.json`, `result.json`, `stderr.txt`, `report.txt` and `metrics.json`.
- It runs `claude -p` headless with `--plugin-dir`, `--output-format json` and `--permission-mode bypassPermissions`, so run it only on these throwaway projects. The prompt names the run's own data folder; the real `~/.session-router` is snapshotted before and restored if a run touched it (`touchedRealData` in the metrics).
- Run at most two at a time on a small machine.

`node evals/score.mjs <run folder>` scores a finished run again.

## Metrics

From the run's JSON result and the session transcripts, counting each API response once by its message id:

- `costUsd`, `minutes`;
- `routerCalls`, `routerCacheReadM`, `routerOutputK`, `routerMaxContextK`: the router's own conversation, where the session model's usage goes;
- `agentRuns`, `agentModels` (model/effort per Agent call), `workerCacheReadM`, `workerFirstContextMedianK` (how big a worker starts);
- `ownTests` (the project's tests at the end), `hidden` (the hidden tests only), `hiddenFailed`;
- `review`: which planted bugs the report names (a rough regex match; read `report.txt` to check, and for false positives).

One run per job and version is a small sample: models vary from run to run, so read a difference of a few percent as noise.
