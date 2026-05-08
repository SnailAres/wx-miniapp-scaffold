# DEBUG_RESULT_SCHEMA.md

每次 `npm run e2e` 后，产出目录：`artifacts/e2e/`

## 文件

- `result.json`：结构化测试结论
- `logs.json`：步骤执行日志
- `last-error.txt`：失败时写入最后错误

## result.json 结构

```json
{
  "ok": true,
  "scenario": "smoke.home",
  "scenarioFile": "scenarios/smoke.home.json",
  "driver": "simulated",
  "timeoutMs": 10000,
  "startedAt": "2026-05-08T08:00:00.000Z",
  "endedAt": "2026-05-08T08:00:01.000Z",
  "costMs": 1000,
  "error": null,
  "steps": [
    { "index": 0, "action": "goto", "ok": true, "costMs": 5 }
  ],
  "summary": { "total": 1, "passed": 1, "failed": 0 }
}
```

## Agent 决策建议

- `ok=true`：继续下一任务（如预览/上传）
- `ok=false`：读取 `error` 与 `logs.json`，修复后重跑
