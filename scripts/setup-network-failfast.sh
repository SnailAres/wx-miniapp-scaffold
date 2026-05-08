#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CONFIG_FILE="$ROOT_DIR/config/local.config.json"

if [ ! -f "$CONFIG_FILE" ]; then
  echo "[error] missing config: $CONFIG_FILE"
  echo "copy config/local.config.example.json -> config/local.config.json first"
  exit 1
fi

REGISTRY="$(node -e "const c=require('$CONFIG_FILE'); console.log((c.network&&c.network.npmRegistry)||'https://registry.npmmirror.com')")"
RETRIES="$(node -e "const c=require('$CONFIG_FILE'); console.log((c.network&&c.network.retries)!=null?c.network.retries:0)")"
TIMEOUT_SECONDS="$(node -e "const c=require('$CONFIG_FILE'); const t=(c.network&&c.network.timeoutSeconds)!=null?Number(c.network.timeoutSeconds):10; console.log(Math.min(10, Math.max(1, t)));" )"
TIMEOUT_MS="$((TIMEOUT_SECONDS * 1000))"

npm config set registry "$REGISTRY"
npm config set fetch-retries "$RETRIES"
npm config set fetch-timeout "$TIMEOUT_MS"
npm config set fetch-retry-mintimeout "$TIMEOUT_MS"
npm config set fetch-retry-maxtimeout "$TIMEOUT_MS"

echo "registry=$(npm config get registry)"
echo "fetch-retries=$(npm config get fetch-retries)"
echo "fetch-timeout=$(npm config get fetch-timeout)"
