#!/usr/bin/env node
const https = require('https');
const { loadConfig, get } = require('./lib/runtime-config');

function requestJson({ method, path, authHeader, body, timeoutMs = 10000 }) {
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: 'api.github.com',
        port: 443,
        method,
        path,
        headers: {
          'User-Agent': 'wx-miniapp-ai-agent',
          Accept: 'application/vnd.github+json',
          Authorization: authHeader,
          'Content-Type': 'application/json',
        },
        timeout: timeoutMs,
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          let json = {};
          try {
            json = data ? JSON.parse(data) : {};
          } catch {
            json = { raw: data };
          }
          resolve({ status: res.statusCode || 0, json });
        });
      }
    );

    req.on('timeout', () => req.destroy(new Error('request timeout')));
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function main() {
  const { config } = loadConfig();

  const account = get(config, 'github.account', get(config, 'credentials.account', ''));
  const password = get(config, 'github.password', get(config, 'credentials.password', ''));
  const token = get(config, 'github.token', '');
  const repoName = get(config, 'github.repoName', 'yummy');
  const repoPrivate = Boolean(get(config, 'github.repoPrivate', false));
  const timeoutMs = Math.min(10000, Math.max(1000, Number(get(config, 'network.timeoutSeconds', 10)) * 1000));

  if (!token && (!account || !password)) {
    console.error('❌ 请在 config/local.config.json 填写 github.token（推荐）或 github.account + github.password');
    process.exit(1);
  }

  const authHeader = token
    ? `Bearer ${token}`
    : `Basic ${Buffer.from(`${account}:${password}`).toString('base64')}`;

  const me = await requestJson({
    method: 'GET',
    path: '/user',
    authHeader,
    timeoutMs,
  });

  if (me.status !== 200) {
    console.error(`❌ GitHub 认证失败，status=${me.status}`);
    console.error(JSON.stringify(me.json, null, 2));
    if (!token) {
      console.error('提示：GitHub 已基本不支持账号密码调用 API，请改用 PAT（github.token）。');
    }
    process.exit(1);
  }

  const login = me.json.login;
  console.log(`✅ GitHub login: ${login}`);

  const check = await requestJson({
    method: 'GET',
    path: `/repos/${login}/${repoName}`,
    authHeader,
    timeoutMs,
  });

  if (check.status === 200) {
    console.log(`✅ 仓库已存在: https://github.com/${login}/${repoName}`);
    return;
  }

  const create = await requestJson({
    method: 'POST',
    path: '/user/repos',
    authHeader,
    timeoutMs,
    body: {
      name: repoName,
      private: repoPrivate,
      description: 'WeChat mini-program project scaffold managed by AI agent',
      auto_init: true,
    },
  });

  if (create.status !== 201) {
    console.error(`❌ 创建仓库失败，status=${create.status}`);
    console.error(JSON.stringify(create.json, null, 2));
    process.exit(1);
  }

  console.log(`✅ 仓库创建成功: ${create.json.html_url}`);
}

main().catch((e) => {
  console.error(`❌ 创建仓库异常: ${e.message || e}`);
  process.exit(1);
});
