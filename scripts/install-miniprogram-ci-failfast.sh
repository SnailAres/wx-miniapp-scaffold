#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG_FILE="$ROOT_DIR/config/local.config.json"

# fail-fast: <=10秒，无重试
bash "$(dirname "$0")/setup-network-failfast.sh"

REGISTRY="$(node -e "const c=require('$CONFIG_FILE'); console.log((c.network&&c.network.npmRegistry)||'https://registry.npmmirror.com')")"
RETRIES="$(node -e "const c=require('$CONFIG_FILE'); console.log((c.network&&c.network.retries)!=null?c.network.retries:0)")"
TIMEOUT_SECONDS="$(node -e "const c=require('$CONFIG_FILE'); const t=(c.network&&c.network.timeoutSeconds)!=null?Number(c.network.timeoutSeconds):10; console.log(Math.min(10, Math.max(1, t)));" )"
TIMEOUT_MS="$((TIMEOUT_SECONDS * 1000))"

timeout "${TIMEOUT_SECONDS}s" npm i -g miniprogram-ci \
  --registry="$REGISTRY" \
  --fetch-retries="$RETRIES" \
  --fetch-timeout="$TIMEOUT_MS" \
  --fetch-retry-mintimeout="$TIMEOUT_MS" \
  --fetch-retry-maxtimeout="$TIMEOUT_MS"

echo "[ok] install command finished"
