#!/usr/bin/env node
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { loadConfig, get } = require('./lib/runtime-config');

const { config } = loadConfig();

const APPID = get(config, 'wechatMiniProgram.appid', '');
const PRIVATE_KEY_PATH = get(config, 'wechatMiniProgram.privateKeyPath', '');
const ROBOT = String(get(config, 'wechatMiniProgram.robot', '1'));
const DESC = get(config, 'wechatMiniProgram.previewDesc', `preview-${new Date().toISOString()}`);
const VERSION = String(get(config, 'wechatMiniProgram.version', '0.1.0'));
const PROJECT_PATH = get(config, 'wechatMiniProgram.projectPath', process.cwd());
const configuredTimeout = Number(get(config, 'network.timeoutSeconds', 10));
const TIMEOUT_SECONDS = Math.min(10, Math.max(1, configuredTimeout || 10));
const PROXY_URL = get(config, 'network.proxyUrl', '');

if (!APPID || !PRIVATE_KEY_PATH) {
  console.error('❌ 请先在 config/local.config.json 填写 wechatMiniProgram.appid 和 wechatMiniProgram.privateKeyPath');
  process.exit(1);
}

const keyPath = path.resolve(PRIVATE_KEY_PATH);
if (!fs.existsSync(keyPath)) {
  console.error(`❌ 私钥不存在: ${keyPath}`);
  process.exit(1);
}

fs.mkdirSync(path.join(PROJECT_PATH, 'artifacts'), { recursive: true });

const cmd = [
  'timeout', `${TIMEOUT_SECONDS}s`,
  'miniprogram-ci', 'preview',
  '--appid', APPID,
  '--pp', PROJECT_PATH,
  '--pkp', keyPath,
  '--r', ROBOT,
  '--uv', VERSION,
  '--ud', DESC,
  '--qrcode-format', 'image',
  '--qrcode-output-dest', path.join(PROJECT_PATH, 'artifacts', 'preview-qrcode.jpg'),
  '--use-project-config',
  '--verbose', 'false',
];

if (PROXY_URL) {
  cmd.push('--proxy', PROXY_URL);
}

console.log(`== preview (timeout ${TIMEOUT_SECONDS}s, no retry) ==`);
const ret = spawnSync('bash', ['-lc', cmd.join(' ')], { stdio: 'inherit' });
process.exit(ret.status ?? 1);
