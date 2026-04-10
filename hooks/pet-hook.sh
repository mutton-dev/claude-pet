#!/usr/bin/env bash
# claude-pet UserPromptSubmit hook
#
# 処理フロー:
#   1. state.json 読み込み
#   2. 呼びかけ判定（優先度順）
#   3. alertPending があれば alertPromptCount++
#   4. alertPromptCount >= 3 → Care Miss +1
#   5. totalInteractions++
#   6. state.json 書き戻し
#   7. メッセージがあれば stdout に出力

set -euo pipefail

STATE="$HOME/.claude/pet/state.json"

# state.json が存在しない場合はスキップ
if [ ! -f "$STATE" ]; then
  exit 0
fi

# bun で TypeScript フックを実行（jq依存を避けるためTS化）
bun run /Users/ronkovic/workspace/sandbox/claude-pet/hooks/pet-hook.ts 2>/dev/null || true
