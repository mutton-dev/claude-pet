#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# claude-pet インストーラー
# ============================================================
# 処理:
#   0. 前提チェック (Bun, jq, Claude Code)
#   1. ファイル配置 (~/.claude/pet/)
#   2. ~/.claude/settings.json に statusLine + hooks を非破壊追記
#   3. スラッシュコマンドを ~/.claude/commands/pet/ にコピー
#   4. 実行権限設定
#   5. 完了メッセージ

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALL_DIR="$HOME/.claude/pet"
SETTINGS="$HOME/.claude/settings.json"
COMMANDS_DIR="$HOME/.claude/commands/pet"

# ============================================================
# カラー出力
# ============================================================
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
info()    { echo -e "${GREEN}[claude-pet]${NC} $*"; }
warn()    { echo -e "${YELLOW}[warning]${NC} $*"; }
error()   { echo -e "${RED}[error]${NC} $*"; exit 1; }

# ============================================================
# Step 0: 前提チェック
# ============================================================
info "前提チェック中..."

if ! command -v bun &>/dev/null; then
  warn "Bun が見つかりません。インストールしますか？ [Y/n]"
  read -r -n 1 ans; echo
  if [[ "${ans:-Y}" =~ ^[Yy]$ ]]; then
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
  else
    error "Bun が必要です。https://bun.sh からインストールしてください。"
  fi
fi

if ! command -v jq &>/dev/null; then
  warn "jq が見つかりません。"
  if command -v brew &>/dev/null; then
    warn "brew install jq を実行しますか？ [Y/n]"
    read -r -n 1 ans; echo
    if [[ "${ans:-Y}" =~ ^[Yy]$ ]]; then
      brew install jq
    else
      error "jq が必要です。brew install jq または apt install jq でインストールしてください。"
    fi
  else
    error "jq が必要です。apt install jq / apk add jq でインストールしてください。"
  fi
fi

if [ ! -d "$HOME/.claude" ]; then
  error "~/.claude/ が見つかりません。Claude Code が先にインストールされている必要があります。"
fi

info "✓ Bun $(bun --version)"
info "✓ jq $(jq --version)"
info "✓ ~/.claude/ 確認済み"

# ============================================================
# Step 1: ファイル配置
# ============================================================
info "ファイルを配置中..."

mkdir -p "$INSTALL_DIR/src/commands"
mkdir -p "$INSTALL_DIR/src/sprites"
mkdir -p "$INSTALL_DIR/src/evolution"
mkdir -p "$INSTALL_DIR/hooks"

# src/ をコピー
cp -r "$REPO_DIR/src/"* "$INSTALL_DIR/src/"
cp -r "$REPO_DIR/hooks/"* "$INSTALL_DIR/hooks/"
cp "$REPO_DIR/package.json" "$INSTALL_DIR/"
cp "$REPO_DIR/tsconfig.json" "$INSTALL_DIR/"

info "✓ ファイル配置完了: $INSTALL_DIR"

# ============================================================
# Step 2: ~/.claude/settings.json を非破壊マージ
# ============================================================
info "settings.json を更新中..."

# バックアップ作成
if [ -f "$SETTINGS" ]; then
  BACKUP="${SETTINGS}.backup.$(date +%Y%m%d%H%M%S)"
  cp "$SETTINGS" "$BACKUP"
  info "✓ バックアップ作成: $BACKUP"
else
  echo '{}' > "$SETTINGS"
fi

HOOK_CMD="$INSTALL_DIR/hooks/pet-hook.sh"
INDEX_CMD="bun run $INSTALL_DIR/src/index.ts"

# statusLine を追加（既存があれば backup して上書き）
TMP=$(mktemp)
jq --arg cmd "$INDEX_CMD" '
  if .statusLine and (.statusLine | type == "object") then
    .statusLine_backup = .statusLine
  else . end |
  .statusLine = { "type": "command", "command": $cmd }
' "$SETTINGS" > "$TMP" && mv "$TMP" "$SETTINGS"

# UserPromptSubmit hook を追加（重複チェック付き）
# 既存の形式に合わせて { matcher, hooks: [{type, command}] } 形式で追加
TMP=$(mktemp)
jq --arg hook "$HOOK_CMD" '
  .hooks //= {} |
  .hooks.UserPromptSubmit //= [] |
  if (.hooks.UserPromptSubmit | map(
    if type == "object" and has("hooks") then
      .hooks | map(select(.command and (.command | contains("pet-hook")))) | length > 0
    elif type == "object" and has("command") then
      .command | contains("pet-hook")
    else false end
  ) | any) then .
  else
    .hooks.UserPromptSubmit += [{
      "matcher": "",
      "hooks": [{ "type": "command", "command": $hook }]
    }]
  end
' "$SETTINGS" > "$TMP" && mv "$TMP" "$SETTINGS"

info "✓ settings.json 更新完了"

# ============================================================
# Step 3: スラッシュコマンドをコピー
# ============================================================
info "スラッシュコマンドを配置中..."

mkdir -p "$COMMANDS_DIR"

# .md ファイルの中のパスを実際のインストール先に書き換えてコピー
for mdfile in "$REPO_DIR/.claude/commands/pet/"*.md; do
  fname=$(basename "$mdfile")
  sed "s|/Users/ronkovic/workspace/sandbox/claude-pet|$INSTALL_DIR|g" "$mdfile" > "$COMMANDS_DIR/$fname"
done

info "✓ コマンド配置完了: $COMMANDS_DIR"

# ============================================================
# Step 4: 実行権限設定
# ============================================================
chmod +x "$INSTALL_DIR/hooks/pet-hook.sh"
info "✓ 実行権限設定完了"

# ============================================================
# Step 5: 動作確認（初回 state.json 生成を兼ねる）
# ============================================================
info "動作確認中..."
if bun run "$INSTALL_DIR/src/index.ts" > /dev/null 2>&1; then
  info "✓ statusLine コマンド動作確認完了"
else
  warn "statusLine コマンドの実行に失敗しました。手動で確認してください: bun run $INSTALL_DIR/src/index.ts"
fi

# ============================================================
# Step 6: ログアクセス許可
# ============================================================
STATE_JSON="$HOME/.claude/pet/state.json"
echo ""
echo "  📊 ログアクセスについて"
echo ""
echo "  claude-pet は ~/.claude/stats-cache.json（Claude Code の活動ログ）を読むことで"
echo "  あなたの使用頻度・多様性・セッション長などを分析し、ペットの進化に反映できます。"
echo ""
echo "  ・アクセスするのは ~/.claude/stats-cache.json のみです"
echo "  ・会話内容・コード・個人情報は一切読みません"
echo "  ・後から /pet:log-access で変更できます"
echo ""
echo -n "  ログアクセスを許可しますか？ [Y/n]: "
read -r -n 1 log_ans; echo

if [[ "${log_ans:-Y}" =~ ^[Yy]$ ]]; then
  if [ -f "$STATE_JSON" ]; then
    TMP=$(mktemp)
    jq '.logAccessGranted = true' "$STATE_JSON" > "$TMP" && mv "$TMP" "$STATE_JSON"
    info "✓ ログアクセス許可済み（/pet:status で確認できます）"
  else
    warn "state.json が見つかりません。後から /pet:log-access コマンドで許可できます。"
  fi
else
  info "ログアクセスをスキップしました。後から /pet:log-access コマンドで変更できます。"
fi

# ============================================================
# 完了メッセージ
# ============================================================
echo ""
echo "  🥚 claude-pet をインストールしました！"
echo ""
echo "  Claude Code を再起動するとステータスバーにペットが表示されます。"
echo ""
echo "  基本コマンド:"
echo "    /pet:feed       - ごはんをあげる"
echo "    /pet:play       - 遊ぶ"
echo "    /pet:status     - 詳細ステータス"
echo "    /pet:name <名>  - 名前を変更"
echo "    /pet:cure       - 薬をあげる"
echo "    /pet:discipline - しつける"
echo "    /pet:lights     - 電気を消す/つける"
echo "    /pet:restart    - 新しい卵から始める"
echo ""
echo "  アンインストール: $INSTALL_DIR/../.. (claude-pet) の uninstall.sh を実行"
echo ""
echo "  🐣 ペットの卵があなたを待っています！"
echo ""
