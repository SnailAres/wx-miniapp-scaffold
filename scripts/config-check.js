#!/usr/bin/env node
const fs = require('fs');
const { loadConfig, get } = require('./lib/runtime-config');

function masked(v) {
  if (!v) return '';
  const s = String(v);
  if (s.length <= 6) return '***';
  return `${s.slice(0, 2)}***${s.slice(-2)}`;
}

try {
  const { configPath, config } = loadConfig();
  const checks = [
    ['network.timeoutSeconds', get(config, 'network.timeoutSeconds', '')],
    ['network.retries', get(config, 'network.retries', '')],
    ['network.npmRegistry', get(config, 'network.npmRegistry', '')],
    ['wechatMiniProgram.appid', get(config, 'wechatMiniProgram.appid', '')],
    ['wechatMiniProgram.privateKeyPath', get(config, 'wechatMiniProgram.privateKeyPath', '')],
    ['wechatMiniProgram.robot', get(config, 'wechatMiniProgram.robot', '')],
    ['wechatMiniProgram.version', get(config, 'wechatMiniProgram.version', '')],
    ['e2e.driver', get(config, 'e2e.driver', '')],
    ['e2e.timeoutMs', get(config, 'e2e.timeoutMs', '')],
    ['credentials.account', get(config, 'credentials.account', '')],
    ['credentials.password', get(config, 'credentials.password', '')],
    ['github.account', get(config, 'github.account', '')],
    ['github.password', get(config, 'github.password', '')],
    ['github.token', get(config, 'github.token', '')],
    ['github.repoName', get(config, 'github.repoName', '')],
    ['apiKeys.exampleService', get(config, 'apiKeys.exampleService', '')],
  ];

  console.log(`配置文件: ${configPath}`);
  let missing = 0;

  for (const [k, v] of checks) {
    const has = !(v === '' || v === null || v === undefined);
    const display = /password|key|appid|account|token/i.test(k) ? masked(v) : String(v);
    console.log(`${has ? '✅' : '⚠️'} ${k}${has ? ` = ${display}` : ''}`);
    if (!has) missing += 1;
  }

  const keyPath = get(config, 'wechatMiniProgram.privateKeyPath', '');
  if (keyPath) {
    console.log(`${fs.existsSync(keyPath) ? '✅' : '⚠️'} private key file exists`);
  }

  if (missing > 0) {
    console.log(`\n有 ${missing} 项未填写（可能是可选项）。`);
  } else {
    console.log('\n配置项检查通过。');
  }
} catch (e) {
  console.error(String(e.message || e));
  process.exit(1);
}
