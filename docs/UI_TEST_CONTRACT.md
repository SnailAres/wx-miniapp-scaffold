# UI_TEST_CONTRACT.md

## 目的

让 AI 与自动化脚本稳定识别小程序界面，不依赖截图/OCR 猜测。

## 选择器规范

统一使用 `data-testid`：

- 页面容器：`*-screen`
- 关键按钮：`*-btn`
- 输入框：`*-input`
- 关键展示文本：`*-title` / `*-label`

示例：

```xml
<button data-testid="login-btn">登录</button>
<input data-testid="search-input" />
```

## 命名规则

- 小写+短横线（kebab-case）
- 保持稳定，不因文案变化而变化
- 不在同一页面重复同名 `data-testid`

## 变更原则

如果页面重构导致 `data-testid` 改动：

1. 同步更新 `scenarios/*.json`
2. 在 PR/提交说明中标明映射关系（旧 -> 新）
3. 先确保 `npm run e2e` 通过再合并

## 场景步骤动作（当前支持）

- `goto`
- `tap`
- `input`
- `assertExists`
- `assertText`
- `assertInput`
- `wait`
