#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "== handoff checklist =="
npm run doctor
npm run config:check
npm run lint
npm run test
npm run e2e

echo "[ok] baseline is healthy"
