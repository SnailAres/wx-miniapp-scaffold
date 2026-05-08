#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { loadConfig, get } = require('./lib/runtime-config');

const cwd = process.cwd();
const args = process.argv.slice(2);

function getArg(name, fallback) {
  const i = args.indexOf(name);
  if (i >= 0 && args[i + 1]) return args[i + 1];
  return fallback;
}

function nowIso() {
  return new Date().toISOString();
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function fail(msg) {
  const err = new Error(msg);
  err.isAssertion = true;
  throw err;
}

function parseSelector(selector) {
  const m = selector.match(/^\[data-testid="(.+)"\]$/);
  return m ? m[1] : null;
}

async function runSimulated(scenario, ctx) {
  const mock = scenario.mock || {};
  const routes = mock.routes || {};
  let currentRoute = scenario.startRoute || '/pages/index/index';
  let inputs = {};

  function currentElements() {
    return routes[currentRoute] || {};
  }

  function getElBySelector(selector) {
    const tid = parseSelector(selector);
    if (!tid) return null;
    return currentElements()[tid] || null;
  }

  for (let idx = 0; idx < scenario.steps.length; idx += 1) {
    const step = scenario.steps[idx];
    const startedAt = Date.now();

    if (step.action === 'goto') {
      if (!routes[step.route]) fail(`route not found in mock: ${step.route}`);
      currentRoute = step.route;
      ctx.log('info', `goto ${currentRoute}`);
    } else if (step.action === 'tap') {
      const el = getElBySelector(step.selector);
      if (!el) fail(`tap selector not found: ${step.selector}`);
      ctx.log('info', `tap ${step.selector}`);
      if (el.nextRoute) {
        if (!routes[el.nextRoute]) fail(`nextRoute not found in mock: ${el.nextRoute}`);
        currentRoute = el.nextRoute;
      }
    } else if (step.action === 'input') {
      const el = getElBySelector(step.selector);
      if (!el) fail(`input selector not found: ${step.selector}`);
      inputs[step.selector] = step.value || '';
      ctx.log('info', `input ${step.selector}=${step.value || ''}`);
    } else if (step.action === 'assertExists') {
      const el = getElBySelector(step.selector);
      if (!el) fail(`assertExists failed: ${step.selector}`);
      ctx.log('info', `assertExists ok ${step.selector}`);
    } else if (step.action === 'assertText') {
      const el = getElBySelector(step.selector);
      if (!el) fail(`assertText selector not found: ${step.selector}`);
      const actual = el.text || '';
      if (actual !== step.text) {
        fail(`assertText failed ${step.selector}, expected="${step.text}", actual="${actual}"`);
      }
      ctx.log('info', `assertText ok ${step.selector}`);
    } else if (step.action === 'assertInput') {
      const actual = inputs[step.selector] || '';
      if (actual !== (step.value || '')) {
        fail(`assertInput failed ${step.selector}, expected="${step.value || ''}", actual="${actual}"`);
      }
      ctx.log('info', `assertInput ok ${step.selector}`);
    } else if (step.action === 'wait') {
      const ms = Number(step.ms || 0);
      await sleep(ms);
      ctx.log('info', `wait ${ms}ms`);
    } else {
      fail(`unsupported action: ${step.action}`);
    }

    ctx.stepResults.push({
      index: idx,
      action: step.action,
      ok: true,
      costMs: Date.now() - startedAt,
    });
  }
}

async function runAutomator(scenario, ctx, config) {
  let automator;
  try {
    automator = require('miniprogram-automator');
  } catch {
    fail('miniprogram-automator not installed. fallback to driver=simulated or install dependency first.');
  }

  const projectPath = get(config, 'wechatMiniProgram.projectPath', cwd);
  const launchOpts = { projectPath };

  const miniProgram = await automator.launch(launchOpts);
  let page = await miniProgram.currentPage();

  try {
    for (let idx = 0; idx < scenario.steps.length; idx += 1) {
      const step = scenario.steps[idx];
      const startedAt = Date.now();

      if (step.action === 'goto') {
        await miniProgram.reLaunch(step.route);
        page = await miniProgram.currentPage();
        ctx.log('info', `goto ${step.route}`);
      } else if (step.action === 'tap') {
        const el = await page.$(step.selector);
        if (!el) fail(`tap selector not found: ${step.selector}`);
        await el.tap();
        ctx.log('info', `tap ${step.selector}`);
      } else if (step.action === 'input') {
        const el = await page.$(step.selector);
        if (!el) fail(`input selector not found: ${step.selector}`);
        await el.input(step.value || '');
        ctx.log('info', `input ${step.selector}`);
      } else if (step.action === 'assertExists') {
        const el = await page.$(step.selector);
        if (!el) fail(`assertExists failed: ${step.selector}`);
        ctx.log('info', `assertExists ok ${step.selector}`);
      } else if (step.action === 'assertText') {
        const el = await page.$(step.selector);
        if (!el) fail(`assertText selector not found: ${step.selector}`);
        const text = await el.text();
        if (text !== step.text) {
          fail(`assertText failed ${step.selector}, expected="${step.text}", actual="${text}"`);
        }
        ctx.log('info', `assertText ok ${step.selector}`);
      } else if (step.action === 'wait') {
        await sleep(Number(step.ms || 0));
        ctx.log('info', `wait ${step.ms || 0}ms`);
      } else {
        fail(`unsupported action for automator: ${step.action}`);
      }

      ctx.stepResults.push({
        index: idx,
        action: step.action,
        ok: true,
        costMs: Date.now() - startedAt,
      });
    }
  } finally {
    try {
      await miniProgram.close();
    } catch {
      // ignore
    }
  }
}

async function main() {
  const { config } = loadConfig();
  const defaultScenario = get(config, 'e2e.defaultScenario', path.join('scenarios', 'smoke.home.json'));
  const scenarioFile = getArg('--scenario', defaultScenario);
  const driver = getArg('--driver', get(config, 'e2e.driver', 'simulated'));
  const timeoutMs = Number(get(config, 'e2e.timeoutMs', 10000));
  const safeTimeoutMs = Math.min(10000, Math.max(1000, timeoutMs || 10000));
  const scenarioPath = path.resolve(cwd, scenarioFile);

  if (!fs.existsSync(scenarioPath)) {
    console.error(`❌ scenario not found: ${scenarioPath}`);
    process.exit(1);
  }

  const scenario = readJson(scenarioPath);
  const artifactsDir = path.resolve(cwd, 'artifacts', 'e2e');
  ensureDir(artifactsDir);

  const ctx = {
    logs: [],
    stepResults: [],
    log(level, message) {
      const item = { ts: nowIso(), level, message };
      this.logs.push(item);
      console.log(`[${level}] ${message}`);
    },
  };

  const startedAt = Date.now();
  ctx.log('info', `scenario=${scenario.name || path.basename(scenarioPath)}`);
  ctx.log('info', `driver=${driver}`);
  ctx.log('info', `timeoutMs=${safeTimeoutMs}`);

  let ok = true;
  let error = null;

  const runner = async () => {
    if (!Array.isArray(scenario.steps)) fail('scenario.steps must be an array');
    if (driver === 'simulated') return runSimulated(scenario, ctx);
    if (driver === 'automator') return runAutomator(scenario, ctx, config);
    fail(`unknown driver: ${driver}`);
  };

  try {
    await Promise.race([
      runner(),
      (async () => {
        await sleep(safeTimeoutMs);
        fail(`e2e timeout after ${safeTimeoutMs}ms`);
      })(),
    ]);
  } catch (e) {
    ok = false;
    error = e && e.message ? e.message : String(e);
    ctx.log('error', error);
  }

  const endedAt = Date.now();
  const result = {
    ok,
    scenario: scenario.name || path.basename(scenarioPath),
    scenarioFile: path.relative(cwd, scenarioPath),
    driver,
    timeoutMs: safeTimeoutMs,
    startedAt: new Date(startedAt).toISOString(),
    endedAt: new Date(endedAt).toISOString(),
    costMs: endedAt - startedAt,
    error,
    steps: ctx.stepResults,
    summary: {
      total: ctx.stepResults.length,
      passed: ctx.stepResults.filter((s) => s.ok).length,
      failed: ok ? 0 : 1,
    },
  };

  writeJson(path.join(artifactsDir, 'result.json'), result);
  writeJson(path.join(artifactsDir, 'logs.json'), ctx.logs);

  if (!ok) {
    fs.writeFileSync(path.join(artifactsDir, 'last-error.txt'), `${nowIso()} ${error || 'unknown error'}\n`);
  }

  console.log('\n== E2E Result ==');
  console.log(JSON.stringify(result, null, 2));
  process.exit(ok ? 0 : 1);
}

main();
