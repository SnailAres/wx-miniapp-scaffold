# AGENT_PLAYBOOK.md

> 目标：让后续任何 AI Agent 进入该目录后，可在现有基础上继续开发、调试、测试、预览、上传。

## 0) 先看配置

统一配置文件：`config/local.config.json`

- 必须先读取该文件再执行任务。
- 禁止把账号/密码/appid/apikey 硬编码进脚本。
- `config/local.config.json` 不提交 git。

## 1) 项目定位

这是一个面向微信小程序的 **AI 自回归开发骨架**，核心强调：

- 本地改码后快速回归（lint/test/e2e/ci）
- 预览/上传可脚本化
- 网络步骤采用 fail-fast 策略（超时短、无重试）
- 调试结果结构化沉淀（`artifacts/e2e/result.json`）

## 2) 目录结构

- `config/local.config.json`：唯一运行时配置入口
- `config/local.config.example.json`：配置模板
- `scripts/doctor.js`：环境检查
- `scripts/config-check.js`：配置检查
- `scripts/e2e.js`：场景化界面回归执行器
- `scripts/preview.js` / `scripts/upload.js`：微信 CI 操作
- `scripts/github-create-repo.js`：按配置创建 GitHub 仓库
- `scripts/cloud-verify.mjs`：云函数主流程校验
- `miniprogram/`：前端小程序代码（已从旧框架导入）
- `cloudfunctions/`：云函数代码（已导入）
- `cloudhosting/`：云托管 API（已导入）
- `docs/UI_TEST_CONTRACT.md`：`data-testid` 规范
- `docs/DEBUG_RESULT_SCHEMA.md`：调试结果结构

## 3) 标准工作流（给 Agent）

```bash
npm run doctor
npm run config:check
npm run lint
npm run test
npm run e2e
npm run ci
```

预览/上传：

```bash
npm run preview
npm run upload
```

## 4) 网络策略（重要）

- 单次执行
- 不重试
- 超时不超过 10 秒

并由 `config/local.config.json` 的 `network` 段统一控制。

## 5) 交接规则

1. 每次改动后运行 `npm run ci`
2. 更新文档（README/PLAYBOOK/STATE）
3. 提交 git（不包含 `config/local.config.json`）
