# PROJECT_STATE.md

## 当前状态（基线）

- 项目目录：`wx-miniapp-ai/`
- 已完成：
  - 本地自回归链路（doctor/lint/test/e2e/ci）
  - 微信 CLI 链路脚本（preview/upload）
  - fail-fast 网络策略（<=10s, no retry）
  - 界面契约与调试结果协议文档化（docs/）
  - 单一配置入口（`config/local.config.json`）
  - 已导入旧框架：`/mnt/hgfs/VMubuntu24/miniprogram-1`（含 `miniprogram/`、`cloudfunctions/`、`cloudhosting/`）

## 关键命令

```bash
npm run doctor
npm run config:check
npm run lint
npm run test
npm run e2e
npm run ci
npm run preview
npm run upload
```

## 配置要求

统一在 `config/local.config.json` 填写：
- 账号密码
- appid / 私钥路径
- api key
- 网络参数（超时、重试、镜像）

## 约束

- 网络相关操作：超时不超过 10 秒
- 网络相关操作：不允许重试
