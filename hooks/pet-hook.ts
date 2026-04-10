#!/usr/bin/env bun
/**
 * UserPromptSubmit hook — ペットからの呼びかけ
 *
 * 呼びかけ優先度:
 *   1. 死亡
 *   2. 病気 (sickSince から 1h以上)
 *   3. 空腹 (hunger >= 70)
 *   4. 寂しさ (happiness < 30)
 *   5. 就寝時間帯 && !isLightsOff
 *
 * 3プロンプト無視 → Care Miss +1
 */
import { loadOrCreateState, saveState } from "../src/state.ts"
import { getSpecies } from "../src/species.ts"
import { simulate } from "../src/simulation.ts"
// 進化パスを登録
import "../src/evolution/index.ts"

const state = loadOrCreateState()
const simulated = simulate(state)
let s = { ...simulated }
s.totalInteractions++

const now = Date.now()
const species = getSpecies(s.speciesId)
let message: string | null = null

// --- Care Miss カウント処理 ---
if (s.alertPending !== null) {
  s.alertPromptCount++
  if (s.alertPromptCount >= 3) {
    // Care Miss 発生
    const type = s.alertPending.type
    if (type === "hunger") s.careMisses.hunger++
    else if (type === "happiness") s.careMisses.happiness++
    else if (type === "sick") s.careMisses.sick++
    else if (type === "sleep") s.careMisses.sleep++
    s.careMisses.total++
    s.alertPending = null
    s.alertPromptCount = 0
  }
}

// --- 呼びかけ判定 ---
if (s.isDead) {
  message = `💀 ${s.name} は天国へ旅立ちました... /pet:restart で新しい卵を`

} else if (s.isSick && s.sickSince !== null && now - s.sickSince > 60 * 60 * 1000) {
  // 病気から1時間以上
  if (s.alertPending?.type !== "sick") {
    s.alertPending = { type: "sick", triggeredAt: now }
    s.alertPromptCount = 0
  }
  message = `🤒 ${s.name} が苦しそうです！ /pet:cure で薬をあげて！`

} else if (s.hunger >= 70) {
  if (s.alertPending?.type !== "hunger") {
    s.alertPending = { type: "hunger", triggeredAt: now }
    s.alertPromptCount = 0
  }
  // わがまま中は区別不可能（意図的）
  message = `🍽️ ${s.name} がお腹を空かせています... /pet:feed でごはんを`

} else if (s.happiness < 30) {
  if (s.alertPending?.type !== "happiness") {
    s.alertPending = { type: "happiness", triggeredAt: now }
    s.alertPromptCount = 0
  }
  message = `😢 ${s.name} が寂しがっています... /pet:play で遊んであげて`

} else if (
  species.sleepHour !== null &&
  species.wakeHour !== null &&
  !s.isLightsOff &&
  s.stage !== "egg"
) {
  // 就寝時間帯チェック
  const hour = new Date().getHours()
  const inSleepTime = species.sleepHour > species.wakeHour
    ? hour >= species.sleepHour || hour < species.wakeHour   // 夜型: 例 22〜8
    : hour >= species.sleepHour && hour < species.wakeHour   // 通常はないが念のため

  if (inSleepTime) {
    if (s.sleepCheckStart === null) s.sleepCheckStart = now
    // 就寝時間に入って30分以上電気を消していない
    if (now - s.sleepCheckStart > 30 * 60 * 1000) {
      if (s.alertPending?.type !== "sleep") {
        s.alertPending = { type: "sleep", triggeredAt: now }
        s.alertPromptCount = 0
      }
      message = `🌙 ${s.name} が眠そう... /pet:lights で電気を消して`
    }
  } else {
    s.sleepCheckStart = null
  }
}

saveState(s)

// メッセージを stdout に出力（Claude Code の hook が表示する）
if (message) {
  process.stdout.write(message + "\n")
}
