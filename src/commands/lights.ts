#!/usr/bin/env bun
/**
 * /pet:lights — 電気をオン/オフ
 * 就寝時間帯に電気を消す（sleep Care Miss 防止）
 */
import { loadOrCreateState, saveState } from "./_shared.ts"
import { getSpecies } from "../species.ts"

const state = loadOrCreateState()

if (state.isDead) {
  console.log("💀 ペットは亡くなっています。")
  process.exit(0)
}

const species = getSpecies(state.speciesId)
const hour = new Date().getHours()
const now = Date.now()

if (state.isLightsOff) {
  // 電気をつける
  state.isLightsOff = false
  state.sleepCheckStart = null
  if (state.alertPending?.type === "sleep") {
    state.alertPending = null
    state.alertPromptCount = 0
  }
  saveState(state)
  console.log(`💡 電気をつけました。${state.name} が目を覚ましました！`)
} else {
  // 電気を消す
  const wakeHour = species.wakeHour
  const sleepHour = species.sleepHour

  if (wakeHour === null) {
    // メカ: 不眠なので不要
    console.log(`⚡ ${state.name} は寝る必要がありません（メカ種族）`)
    process.exit(0)
  }

  state.isLightsOff = true
  state.sleepCheckStart = now
  if (state.alertPending?.type === "sleep") {
    state.alertPending = null
    state.alertPromptCount = 0
  }
  saveState(state)
  console.log([
    `🌙 電気を消しました。${state.name} がぐっすり眠ります...`,
    `起床時間: ${wakeHour}:00 頃`,
    `おやすみなさい 💤`,
  ].join("\n"))
}
