#!/usr/bin/env bun
/**
 * /pet:play — 遊ぶ
 * happiness +20, health +3, totalInteractions++
 * 就寝中・死亡中は不可
 */
import { loadOrCreateState, saveState, clamp, happinessLabel } from "./_shared.ts"

const state = loadOrCreateState()

if (state.isDead) {
  console.log("💀 ペットは亡くなっています。/pet:restart で新しい卵を始められます。")
  process.exit(0)
}

if (state.isLightsOff) {
  console.log(`🌙 ${state.name} は寝ています。起きるまで待ってあげて！`)
  process.exit(0)
}

const before = Math.round(state.happiness)
state.happiness = clamp(state.happiness + 20)
state.health = clamp(state.health + 3)
state.totalInteractions++
state.lastPlayed = Date.now()

// 寂しさアラートをリセット
if (state.alertPending?.type === "happiness") {
  state.alertPending = null
  state.alertPromptCount = 0
}

saveState(state)
console.log([
  `🎮 ${state.name} と遊びました！`,
  `楽しさ: ${before} → ${Math.round(state.happiness)} ${happinessLabel(state.happiness)}`,
  state.isSick ? "💊 でも病気中です。/pet:cure で薬をあげて！" : "",
].filter(Boolean).join("\n"))
