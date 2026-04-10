#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# claude-pet アンインストーラー
# ============================================================

INSTALL_DIR="$HOME/.claude/pet"
SETTINGS="$HOME/.claude/settings.json"
COMMANDS_DIR="$HOME/.claude/commands/pet"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()  { echo -e "${GREEN}[claude-pet]${NC} $*"; }
warn()  { echo -e "${YELLOW}[warning]${NC} $*"; }

if ! command -v jq &>/dev/null; then
  echo "jq が必要です。settings.json を手動で編集してください。"
  exit 1
fi

# ============================================================
# Step 1: settings.json から statusLine を除去
# ============================================================
if [ -f "$SETTINGS" ]; then
  TMP=$(mktemp)

  # statusLine を除去（backup があれば復元）
  jq '
    if .statusLine_backup then
      .statusLine = .statusLine_backup | del(.statusLine_backup)
    else del(.statusLine) end
  ' "$SETTINGS" > "$TMP"

  # UserPromptSubmit から pet-hook を除去
  jq '
    if .hooks.UserPromptSubmit then
      .hooks.UserPromptSubmit |= map(
        if type == "object" and has("hooks") then
          .hooks |= map(select(.command and (.command | contains("pet-hook")) | not)) |
          select(.hooks | length > 0)
        elif type == "object" and has("command") then
          select(.command | contains("pet-hook") | not)
        else . end
      ) |
      if .hooks.UserPromptSubmit == [] then del(.hooks.UserPromptSubmit) else . end |
      if .hooks == {} then del(.hooks) else . end
    else . end
  ' "$TMP" > "${TMP}.2" && mv "${TMP}.2" "$SETTINGS"

  rm -f "$TMP"
  info "✓ settings.json から pet 設定を除去しました"
fi

# ============================================================
# Step 2: スラッシュコマンドを除去
# ============================================================
if [ -d "$COMMANDS_DIR" ]; then
  rm -rf "$COMMANDS_DIR"
  info "✓ スラッシュコマンドを除去しました"
fi

# ============================================================
# Step 3: ペットデータの削除確認
# ============================================================
echo ""
if [ -f "$INSTALL_DIR/state.json" ]; then
  printf "ペットのセーブデータも削除しますか？ [y/N] "
  read -r -n 1 ans; echo
  if [[ "${ans:-N}" =~ ^[Yy]$ ]]; then
    rm -rf "$INSTALL_DIR"
    info "🪦 ペットデータを削除しました"
  else
    # src/ と hooks/ のみ削除、state.json は残す
    rm -rf "$INSTALL_DIR/src" "$INSTALL_DIR/hooks" "$INSTALL_DIR/package.json" "$INSTALL_DIR/tsconfig.json"
    info "💾 ペットデータは $INSTALL_DIR/state.json に残しました"
  fi
else
  rm -rf "$INSTALL_DIR"
fi

echo ""
echo "  👋 claude-pet をアンインストールしました"
echo "  Claude Code を再起動してください。"
echo ""
