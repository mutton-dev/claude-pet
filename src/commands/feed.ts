#!/usr/bin/env bun
/**
 * /pet:feed — ごはんをあげる
 *
 * わがまま判定:
 *   tantrumActive = true かつ hunger < 40 の場合は偽の空腹
 *   → discipline -12.5（甘やかし）
 *   本当に空腹の場合
 *   → hunger -30, health +5, totalInteractions++
 */
import { loadOrCreateState, saveState, clamp, hungerLabel } from "./_shared.ts"

const state = loadOrCreateState()

if (state.isDead) {
  console.log("💀 ペットは亡くなっています。/pet:restart で新しい卵を始められます。")
  process.exit(0)
}

const now = Date.now()
let message = ""

if (state.tantrumActive && state.hunger < 40) {
  // わがままだった → 甘やかし
  state.discipline = clamp(state.discipline - 12.5)
  state.tantrumActive = false
  state.tantrumType = null
  message = [
    `😅 ${state.name} のわがままでした！`,
    `おなかは空いてなかったのに食べさせてしまいました...`,
    `しつけ度が下がりました (${Math.round(state.discipline)}/100)`,
  ].join("\n")
} else {
  // 本当に空腹 or 念のため食事
  const before = Math.round(state.hunger)
  state.hunger = clamp(state.hunger - 30)
  state.health = clamp(state.health + 5)
  state.totalInteractions++
  state.lastFed = now
  state.tantrumActive = false
  // アラートをリセット
  if (state.alertPending?.type === "hunger") {
    state.alertPending = null
    state.alertPromptCount = 0
  }
  message = [
    `🍖 ${state.name} にごはんをあげました！`,
    `空腹: ${before} → ${Math.round(state.hunger)} ${hungerLabel(state.hunger)}`,
    state.isSick ? "💊 まだ病気中です。/pet:cure で薬をあげて！" : "",
  ].filter(Boolean).join("\n")
}

saveState(state)
console.log(message)
