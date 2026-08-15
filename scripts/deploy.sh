#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TARGET="${1:-${GAME_HUB_DEPLOY_TARGET:-}}"

if [[ -z "$TARGET" ]]; then
  echo "用法：npm run deploy -- user@server:/var/www/game-hub/"
  echo "也可以设置 GAME_HUB_DEPLOY_TARGET。"
  exit 2
fi

if [[ ! -f "$ROOT/dist/index.html" || ! -f "$ROOT/dist/games.json" ]]; then
  echo "❌ dist 发布包不存在，请先运行 npm run build。"
  exit 1
fi

echo "即将同步到：$TARGET"
# --delete 保证服务器不残留已经下架的旧游戏；目标必须是专用 game-hub 目录。
rsync -avz --delete "$ROOT/dist/" "$TARGET"
echo "✅ 发布完成：$TARGET"
