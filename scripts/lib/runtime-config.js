#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const CONFIG_RELATIVE_PATH = path.join('config', 'local.config.json');

function resolveConfigPath(cwd = process.cwd()) {
  return path.resolve(cwd, CONFIG_RELATIVE_PATH);
}

function loadConfig(cwd = process.cwd()) {
  const configPath = resolveConfigPath(cwd);
  if (!fs.existsSync(configPath)) {
    throw new Error(
      `配置文件不存在: ${configPath}\n请先复制 config/local.config.example.json -> config/local.config.json 并填写。`
    );
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    return { configPath, config: JSON.parse(raw) };
  } catch (e) {
    throw new Error(`配置文件解析失败: ${configPath}\n${e.message}`);
  }
}

function get(obj, keyPath, defaultValue = undefined) {
  if (!keyPath) return obj;
  const keys = String(keyPath).split('.');
  let cur = obj;
  for (const k of keys) {
    if (cur == null || typeof cur !== 'object' || !(k in cur)) return defaultValue;
    cur = cur[k];
  }
  return cur;
}

module.exports = {
  CONFIG_RELATIVE_PATH,
  resolveConfigPath,
  loadConfig,
  get,
};
