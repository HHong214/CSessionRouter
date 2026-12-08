#!/usr/bin/env node
// Runs one eval job with one copy of the plugin, headless, then scores it.
// Node 18 or later, no dependencies.
//
//   node evals/run.mjs --plugin <plugin folder> --job <job name> --label <name>
//                      [--model <id>] [--effort <level>] [--budget <usd>] [--root <folder>]
//
// --plugin  a copy of the plugin (a clone or an export of a commit); its evals/ folder is left out
// --root    where run folders go; default ~/code-evals/runs (inside the home folder, so the
//           project's CLAUDE.md loads as in a real project)
// The run gets its own HOME, seeded with a copy of ~/.session-router, so the router's memory and
// job files from the run never reach the real ones. Claude Code's own config (CLAUDE_CONFIG_DIR)
// is the user's, so the run uses the user's login, plugins and settings, as a real job would.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { score } from './score.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, all) => {
  if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]);
  return acc;
}, []));
for (const need of ['plugin', 'job', 'label']) {
  if (!args[need] || args[need] === true) { console.error(`run: --${need} is required`); process.exit(2); }
}
const jobDir = join(HERE, 'jobs', args.job);
if (!existsSync(join(jobDir, 'job.json'))) { console.error(`run: no job ${args.job}`); process.exit(2); }
const job = JSON.parse(readFileSync(join(jobDir, 'job.json'), 'utf8'));
const model = args.model && args.model !== true ? args.model : 'claude-fable-5-2';
const budget = args.budget && args.budget !== true ? args.budget : '60';
const root = resolve(args.root && args.root !== true ? args.root : join(homedir(), 'code-evals', 'runs'));
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const runDir = join(root, `${args.job}-${args.label}-${stamp}`);
const projectDir = join(runDir, args.job);
const home = join(runDir, 'home');
mkdirSync(runDir, { recursive: true });

// The plugin, without its evals (the hidden tests and the answers stay out of the run's reach).
const pluginCopy = join(runDir, 'plugin');
cpSync(resolve(args.plugin), pluginCopy, {
  recursive: true,
  filter: (src) => !/[\\/](\.git|evals)([\\/]|$)/.test(src.slice(resolve(args.plugin).length)),
});

// The project, as a git repository with one commit (two for a review job).
cpSync(join(jobDir, 'project'), projectDir, { recursive: true });
const git = (...a) => spawnSync('git', a, { cwd: projectDir, encoding: 'utf8' });
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Eval');
git('config', 'user.email', 'eval@users.noreply.github.com');
git('add', '-A');
git('commit', '-q', '-m', 'Start');
if (existsSync(join(jobDir, 'change'))) {
  cpSync(join(jobDir, 'change'), projectDir, { recursive: true });
  git('add', '-A');
  git('commit', '-q', '-m', job.commitMessage || 'Change');
}

// A HOME of its own, seeded with the user's router memory.
mkdirSync(home, { recursive: true });
const realData = join(homedir(), '.session-router');
if (existsSync(realData)) cpSync(realData, join(home, '.session-router'), { recursive: true });
const listing = (dir) => (existsSync(dir) ? JSON.stringify(walk(dir)) : '');
function walk(dir) {
  const out = [];
  for (const n of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, n.name);
    if (n.isDirectory()) out.push(...walk(p)); else out.push([p, readFileSync(p).length]);
  }
  return out.sort();
}
const realBefore = listing(realData);

// The rules put the router's memory at ~/.session-router; a run names its own copy instead, and the
// real folder is put back from a snapshot if a run writes to it anyway.
const runData = join(home, '.session-router');
const prompt = `/csessionrouter:${job.command} ${job.task}\n\n(Eval run: the router's DATA folder for this run is ${runData}/ instead of ~/.session-router/; read and write memory, jobs and proposals there only.)`;
const snapshot = join(runDir, 'real-data-snapshot');
if (existsSync(realData)) cpSync(realData, snapshot, { recursive: true });
const claudeArgs = ['-p', prompt, '--model', model, '--plugin-dir', pluginCopy, '--output-format', 'json',
  '--permission-mode', 'bypassPermissions', '--max-budget-usd', String(budget)];
if (args.effort && args.effort !== true) claudeArgs.push('--effort', args.effort);
writeFileSync(join(runDir, 'command.json'), JSON.stringify({ prompt, model, effort: args.effort ?? null, budget, plugin: resolve(args.plugin) }, null, 2));

const started = Date.now();
const res = spawnSync('claude', claudeArgs, {
  cwd: projectDir,
  env: { ...process.env, HOME: home },
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
  timeout: 2 * 60 * 60 * 1000,
});
writeFileSync(join(runDir, 'result.json'), res.stdout || '');
writeFileSync(join(runDir, 'stderr.txt'), (res.stderr || '') + (res.error ? `\n${res.error}` : ''));

const realAfter = listing(realData);
const touchedRealData = realBefore !== realAfter;
if (touchedRealData && existsSync(snapshot)) {
  // Keep what the run wrote as evidence, then put the real folder back as it was.
  cpSync(realData, join(runDir, 'real-data-touched'), { recursive: true });
  rmSync(realData, { recursive: true, force: true });
  cpSync(snapshot, realData, { recursive: true });
}

const metrics = score({ runDir, projectDir, jobDir, job, wallMs: Date.now() - started, touchedRealData });
writeFileSync(join(runDir, 'metrics.json'), JSON.stringify(metrics, null, 2));
console.log(JSON.stringify({ runDir, ...metrics.summary }));
