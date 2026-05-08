#!/usr/bin/env node
const { execSync } = require('child_process');
const { loadConfig, get } = require('./lib/runtime-config');

function hasCmd(cmd) {
  try {
    execSync(`command -v ${cmd}`, { stdio: 'ignore', shell: '/bin/bash' });
    return true;
  } catch {
    return false;
  }
}

function npmGlobalHas(pkg) {
  try {
    const out = execSync('npm ls -g --depth=0 --json', { encoding: 'utf8' });
    const json = JSON.parse(out || '{}');
    return Boolean(json.dependencies && json.dependencies[pkg]);
  } catch {
    return false;
  }
}

let configOk = true;
let config = null;
let configPath = '';
try {
  const loaded = loadConfig();
  config = loaded.config;
  configPath = loaded.configPath;
} catch (e) {
  configOk = false;
  console.log('❌ config/local.config.json');
  console.log(String(e.message || e));
}

const checks = [
  ['node', hasCmd('node')],
  ['npm', hasCmd('npm')],
  ['git', hasCmd('git')],
  ['miniprogram-ci (command)', hasCmd('miniprogram-ci')],
  ['miniprogram-ci (global)', npmGlobalHas('miniprogram-ci')],
  ['runtime config file', configOk],
];

let failed = false;
console.log('== Environment Doctor ==');
for (const [name, ok] of checks) {
  if (!ok) failed = true;
  console.log(`${ok ? '✅' : '❌'} ${name}`);
}

if (configOk) {
  const appid = get(config, 'wechatMiniProgram.appid', '');
  const key = get(config, 'wechatMiniProgram.privateKeyPath', '');
  const account = get(config, 'credentials.account', '');
  const password = get(config, 'credentials.password', '');

  console.log(`\n配置文件: ${configPath}`);
  console.log(`${appid ? '✅' : '⚠️'} wechatMiniProgram.appid`);
  console.log(`${key ? '✅' : '⚠️'} wechatMiniProgram.privateKeyPath`);
  console.log(`${account ? '✅' : '⚠️'} credentials.account`);
  console.log(`${password ? '✅' : '⚠️'} credentials.password`);
}

if (failed) {
  console.log('\n部分依赖缺失。网络受限时建议先用国内源重试安装。');
  console.log('示例：npm i -g miniprogram-ci --registry=https://registry.npmmirror.com');
  process.exit(1);
}

console.log('\n环境检查通过。');
