#!/usr/bin/env bun
/**
 * /pet:log-access — ログアクセス許可の確認と変更
 */
import { loadOrCreateState, saveState } from "./_shared.ts"

const state = loadOrCreateState()
const current = state.logAccessGranted

if (current) {
  // 許可中 → 取り消すか確認
  console.log("📊 現在ログアクセスは **許可** されています。")
  console.log("")
  console.log("claude-pet は ~/.claude/stats-cache.json を読んで")
  console.log("活動頻度・多様性・セッション長を進化に反映しています。")
  console.log("")
  console.log("取り消す場合は以下を実行してください:")
  console.log("  bun run src/commands/log-access-revoke.ts")
  console.log("または state.json の logAccessGranted を false に変更してください。")
} else {
  // 未許可 → 許可する
  state.logAccessGranted = true
  saveState(state)
  console.log("✅ ログアクセスを許可しました！")
  console.log("")
  console.log("claude-pet が ~/.claude/stats-cache.json を読んで")
  console.log("あなたの活動をペットの進化に反映するようになります。")
  console.log("")
  console.log("取り消す場合は state.json の logAccessGranted を false に変更してください。")
}
