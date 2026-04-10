#!/usr/bin/env bun
/**
 * /pet:cure — 薬をあげる
 * isSick → false, health +20
 */
import { loadOrCreateState, saveState, clamp, healthLabel } from "./_shared.ts"

const state = loadOrCreateState()

if (state.isDead) {
  console.log("💀 ペットは亡くなっています。/pet:restart で新しい卵を始められます。")
  process.exit(0)
}

if (!state.isSick) {
  console.log(`💚 ${state.name} は病気ではありません。`)
  process.exit(0)
}

const beforeHealth = Math.round(state.health)
state.isSick = false
state.sickSince = null
state.sickType = null
state.health = clamp(state.health + 20)
state.totalInteractions++

// 病気アラートをリセット
if (state.alertPending?.type === "sick") {
  state.alertPending = null
  state.alertPromptCount = 0
}

saveState(state)
console.log([
  `💊 ${state.name} に薬をあげました！`,
  `体力: ${beforeHealth} → ${Math.round(state.health)} ${healthLabel(state.health)}`,
  `回復しました 🎉`,
].join("\n"))
