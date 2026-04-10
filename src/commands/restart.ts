#!/usr/bin/env bun
/**
 * /pet:restart — 死亡後に新しい卵から始める
 * 前世代を history に記録し、generation++ して全ステータス初期化
 */
import { loadOrCreateState, saveState } from "./_shared.ts"
import { getUserIdentity } from "../identity.ts"
import { SPECIES_SPRITE_PREFIX } from "../species.ts"
import { getSpecies } from "../species.ts"

const state = loadOrCreateState()

if (!state.isDead) {
  console.log(`${state.name} はまだ生きています！`)
  console.log("※ /pet:restart は死亡後にのみ使えます。")
  process.exit(0)
}

// 前世代を記録
state.history.push({
  generation: state.generation,
  name: state.name,
  evolutionId: state.evolutionId,
  diedAt: state.diedAt ?? Date.now(),
})

// 新しい identity（種族は変えない: 同じユーザーIDなので同じ種族）
const { speciesId, colorId, personalityId, userId } = getUserIdentity()
const prefix = SPECIES_SPRITE_PREFIX[speciesId] ?? "dragon"
const species = getSpecies(speciesId)
const now = Date.now()

// 初期化（世代 +1、履歴保持）
const oldGen = state.generation
Object.assign(state, {
  name: "たまご",
  speciesId,
  colorId,
  personalityId,
  stage: "egg" as const,
  evolutionId: `${prefix}_egg`,
  generation: oldGen + 1,
  hunger: 0,
  happiness: 80,
  health: 100,
  discipline: 50,
  careMisses: { hunger: 0, happiness: 0, sleep: 0, sick: 0, total: 0 },
  totalInteractions: 0,
  isSick: false,
  sickSince: null,
  sickType: null,
  isDead: false,
  diedAt: null,
  alertPending: null,
  alertPromptCount: 0,
  tantrumActive: false,
  tantrumType: null,
  lastTantrumPrompt: 0,
  isLightsOff: false,
  sleepCheckStart: null,
  lastFed: now,
  lastPlayed: now,
  lastUpdated: now,
  lastStageChange: now,
  birthDate: now,
  animFrame: 0,
  userId,
})

saveState(state)
console.log([
  `🥚 第${oldGen + 1}世代の新しい卵が生まれました！`,
  `種族: ${species.name} ${species.element}`,
  `前世代の記録: ${state.history.length}世代分保存済み`,
  ``,
  `1時間後に孵化します 🐣`,
].join("\n"))
