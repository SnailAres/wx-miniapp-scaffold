#!/usr/bin/env node

console.log(`
AI 自回归开发建议流程：

0) 先编辑 config/local.config.json（账号、密码、appid、apikey 等）
1) npm run config:check
2) 修改代码
3) npm run lint
4) npm run test
5) npm run e2e
6) npm run ci
7) 通过后再执行上传/预览（需 miniprogram-ci）

调试结果查看：
- artifacts/e2e/result.json
- artifacts/e2e/logs.json

网络受限时（<=10秒、无重试）：
- npm run setup:network
- npm run setup:ci
`);
