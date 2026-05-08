# wx-miniapp-scaffold

AI-friendly scaffold for WeChat Mini Program development workflow.

## Includes
- Unified local config template (`config/local.config.example.json`)
- Fail-fast CI scripts (`scripts/preview.js`, `scripts/upload.js`, `scripts/e2e.js`)
- Environment checks (`doctor`, `config:check`)
- Agent handoff docs and conventions

## Usage
1. Copy this scaffold into your mini program project root.
2. Create `config/local.config.json` from example (local-only, never commit).
3. Adapt `scenarios/` and `docs/UI_TEST_CONTRACT.md` to your pages.
4. Run `npm run doctor && npm run ci`.

## Security
- `config/local.config.json` is git-ignored and must stay local.
- Do not commit passwords, tokens, private keys.
