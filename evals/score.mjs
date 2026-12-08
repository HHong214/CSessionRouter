// Scores one eval run: hidden tests, the router's and the workers' token use, the agents started.
// Used by run.mjs; also runnable alone: node evals/score.mjs <run folder>
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';

const configDir = () => process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');

function findSession(sessionId) {
  const projects = join(configDir(), 'projects');
  if (!sessionId || !existsSync(projects)) return null;
  for (const d of readdirSync(projects)) {
    const f = join(projects, d, `${sessionId}.jsonl`);
    if (existsSync(f)) return { main: f, sub: join(projects, d, sessionId, 'subagents') };
  }
  return null;
}

function jsonl(file) {
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((l) => {
    try { return [JSON.parse(l)]; } catch { return []; }
  });
}

// Token use by model, counting each API response once (a response is logged as several entries).
function usageOf(entries) {
  const byId = new Map();
  for (const e of entries) {
    const m = e.message;
    if (e.type === 'assistant' && m && m.usage && m.id) byId.set(m.id, m);
  }
  const by = {};
  let firstContext = null;
  let maxContext = 0;
  for (const m of byId.values()) {
    const u = m.usage;
    const ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
    if (firstContext === null) firstContext = ctx;
    maxContext = Math.max(maxContext, ctx);
    const k = m.model || '?';
    by[k] ??= { calls: 0, input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
    by[k].calls++;
    by[k].input += u.input_tokens || 0;
    by[k].cacheWrite += u.cache_creation_input_tokens || 0;
    by[k].cacheRead += u.cache_read_input_tokens || 0;
    by[k].output += u.output_tokens || 0;
  }
  return { by, firstContext, maxContext, calls: byId.size };
}

function runTests(dir, files = []) {
  const r = spawnSync('node', ['--test', ...files], { cwd: dir, encoding: 'utf8', timeout: 5 * 60 * 1000 });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  const num = (name) => Number((new RegExp(`^ℹ ${name} (\\d+)`, 'm').exec(out) || [])[1] ?? NaN);
  const failedHidden = [...new Set([...out.matchAll(/^✖ ([A-Z]\d+)\b/gm)].map((m) => m[1]))];
  return { pass: num('pass'), fail: num('fail'), failedHidden, tail: out.split('\n').slice(-15).join('\n') };
}

export function score({ runDir, projectDir, jobDir, job, wallMs = null, touchedRealData = null }) {
  const out = { run: basename(runDir), job: job.command, wallMs, touchedRealData };
  let result = {};
  try { result = JSON.parse(readFileSync(join(runDir, 'result.json'), 'utf8')); } catch { out.resultError = 'no JSON result'; }
  out.costUsd = result.total_cost_usd ?? null;
  out.durationMs = result.duration_ms ?? null;
  out.numTurns = result.num_turns ?? null;
  out.isError = result.is_error ?? null;
  out.subagentStats = result.subagent_stats ?? null;
  out.modelUsage = result.modelUsage ?? null;
  writeFileSync(join(runDir, 'report.txt'), String(result.result ?? ''));

  const session = findSession(result.session_id);
  if (session) {
    const main = jsonl(session.main);
    out.router = usageOf(main);
    const agents = [];
    let sendMessages = 0;
    for (const e of main) {
      if (e.type !== 'assistant' || !e.message?.content) continue;
      for (const c of e.message.content) {
        if (c?.type !== 'tool_use') continue;
        if (c.name === 'Agent' || c.name === 'Task') {
          const i = c.input || {};
          agents.push({ description: i.description, type: i.subagent_type, model: i.model ?? null, effort: i.effort ?? null });
        }
        if (c.name === 'SendMessage') sendMessages++;
      }
    }
    const titles = {};
    for (const a of agents) titles[a.description] = (titles[a.description] || 0) + 1;
    out.agents = agents;
    out.repeatedTitles = Object.fromEntries(Object.entries(titles).filter(([, n]) => n > 1));
    out.sendMessages = sendMessages;
    const workers = { by: {}, firstContexts: [] };
    if (existsSync(session.sub)) {
      for (const f of readdirSync(session.sub).filter((n) => n.endsWith('.jsonl'))) {
        const u = usageOf(jsonl(join(session.sub, f)));
        if (u.firstContext !== null) workers.firstContexts.push(u.firstContext);
        for (const [k, v] of Object.entries(u.by)) {
          workers.by[k] ??= { calls: 0, input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
          for (const f2 of Object.keys(v)) workers.by[k][f2] += v[f2];
        }
      }
    }
    workers.firstContexts.sort((a, b) => a - b);
    out.workers = workers;
  }

  // Hidden tests on a copy of the finished project.
  if (existsSync(join(jobDir, 'hidden')) && readdirSync(join(jobDir, 'hidden')).length) {
    const scored = join(runDir, 'scored');
    rmSync(scored, { recursive: true, force: true });
    cpSync(projectDir, scored, { recursive: true, filter: (s) => !s.includes(`${projectDir}/.git`) });
    out.ownTests = runTests(scored);
    cpSync(join(jobDir, 'hidden'), join(scored, 'test'), { recursive: true });
    // Only the hidden files count here; the project's own tests are in ownTests.
    out.hiddenTests = runTests(scored, readdirSync(join(jobDir, 'hidden')).map((f) => `test/${f}`));
  }

  const log = spawnSync('git', ['log', '--oneline'], { cwd: projectDir, encoding: 'utf8' }).stdout || '';
  out.commits = log.trim().split('\n').filter(Boolean).length;
  const status = spawnSync('git', ['status', '--short'], { cwd: projectDir, encoding: 'utf8' }).stdout || '';
  out.uncommitted = status.trim().split('\n').filter(Boolean).length;

  // A review job: which planted bugs the report names (a rough match; read report.txt to confirm).
  if (Array.isArray(job.answers)) {
    const text = String(result.result ?? '');
    out.review = job.answers.map((a) => ({ id: a.id, named: a.match.some((p) => new RegExp(p, 'i').test(text)) }));
  }

  const sum = (by, f) => Object.values(by || {}).reduce((n, v) => n + v[f], 0);
  out.summary = {
    run: out.run,
    costUsd: out.costUsd,
    minutes: wallMs ? +(wallMs / 60000).toFixed(1) : (out.durationMs ? +(out.durationMs / 60000).toFixed(1) : null),
    routerCalls: out.router?.calls ?? null,
    routerCacheReadM: out.router ? +(sum(out.router.by, 'cacheRead') / 1e6).toFixed(2) : null,
    routerOutputK: out.router ? Math.round(sum(out.router.by, 'output') / 1e3) : null,
    routerMaxContextK: out.router ? Math.round(out.router.maxContext / 1e3) : null,
    agentRuns: out.agents?.length ?? null,
    agentModels: out.agents ? out.agents.reduce((m, a) => ({ ...m, [`${a.model}/${a.effort}`]: (m[`${a.model}/${a.effort}`] || 0) + 1 }), {}) : null,
    repeatedTitles: out.repeatedTitles ?? null,
    workerCacheReadM: out.workers ? +(sum(out.workers.by, 'cacheRead') / 1e6).toFixed(2) : null,
    workerFirstContextMedianK: out.workers?.firstContexts.length
      ? Math.round(out.workers.firstContexts[Math.floor(out.workers.firstContexts.length / 2)] / 1e3) : null,
    ownTests: out.ownTests ? `${out.ownTests.pass}/${out.ownTests.pass + out.ownTests.fail}` : null,
    hidden: out.hiddenTests ? `${out.hiddenTests.pass}/${out.hiddenTests.pass + out.hiddenTests.fail}` : null,
    hiddenFailed: out.hiddenTests?.failedHidden ?? null,
    review: out.review ? out.review.filter((r) => r.named).map((r) => r.id) : null,
    commits: out.commits,
    isError: out.isError,
    touchedRealData,
  };
  return out;
}

// Alone: re-score a finished run folder.
if (process.argv[1] && process.argv[1].endsWith('score.mjs') && process.argv[2]) {
  const runDir = process.argv[2];
  const cmd = JSON.parse(readFileSync(join(runDir, 'command.json'), 'utf8'));
  const jobName = readdirSync(runDir).find((n) => existsSync(join(runDir, n, '.git')));
  const jobDir = join(new URL('.', import.meta.url).pathname, 'jobs', jobName);
  const job = JSON.parse(readFileSync(join(jobDir, 'job.json'), 'utf8'));
  let prev = {};
  try { prev = JSON.parse(readFileSync(join(runDir, 'metrics.json'), 'utf8')); } catch { /* first scoring */ }
  const m = score({ runDir, projectDir: join(runDir, jobName), jobDir, job,
    wallMs: prev.wallMs ?? null, touchedRealData: prev.touchedRealData ?? null });
  writeFileSync(join(runDir, 'metrics.json'), JSON.stringify(m, null, 2));
  console.log(JSON.stringify({ ...m.summary, prompt: cmd.prompt }));
}
