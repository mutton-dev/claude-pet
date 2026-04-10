import { getNextEvolution } from "./evolution/registry.ts"
import { SPECIES_SPRITE_PREFIX } from "./species.ts"
import type { PetState } from "./types.ts"

const MIN_PER_MS = 1 / 60000

export function simulate(state: PetState): PetState {
  if (state.isDead) return state

  const now = Date.now()
  const elapsedMs = now - state.lastUpdated
  const elapsedMin = elapsedMs * MIN_PER_MS

  if (elapsedMin < 0.1) return { ...state, lastUpdated: now }

  let s = { ...state }

  // --- ステータス変動 ---
  // hunger: +5 / 30min
  s.hunger = Math.min(100, s.hunger + (elapsedMin / 30) * 5)
  // happiness: -3 / 30min
  s.happiness = Math.max(0, s.happiness - (elapsedMin / 30) * 3)
  // 病気中: health -2 / 10min
  if (s.isSick) {
    s.health = Math.max(0, s.health - (elapsedMin / 10) * 2)
  }
  // 完全放置 (12h以上): 即死
  if (elapsedMs > 12 * 60 * 60 * 1000) {
    s.isDead = true
    s.diedAt = now
    s.stage = "dead"
    s.lastUpdated = now
    return s
  }
  // health <= 0: 死亡
  if (s.health <= 0) {
    s.isDead = true
    s.diedAt = now
    s.stage = "dead"
    s.lastUpdated = now
    return s
  }

  // --- 病気発生チェック ---
  if (!s.isSick) {
    // hunger >= 80 が 2時間以上
    if (s.hunger >= 80 && s.sickSince !== null) {
      if (now - s.sickSince > 2 * 60 * 60 * 1000) {
        s.isSick = true
        s.sickType = "hunger"
      }
    } else if (s.hunger >= 80 && s.sickSince === null) {
      s.sickSince = now
    } else if (s.hunger < 80) {
      s.sickSince = null
    }
    // health < 30: 放置病
    if (s.health < 30) {
      s.isSick = true
      s.sickType = "neglect"
    }
  }

  // --- わがまま発動チェック ---
  // 条件: child以上 + hunger < 40 + happiness > 50 + 15%確率 + クールダウン10プロンプト以上
  if (
    !s.tantrumActive &&
    s.alertPending === null &&
    s.stage !== "egg" && s.stage !== "baby" && s.stage !== "dead" &&
    s.hunger < 40 && s.happiness > 50 &&
    s.totalInteractions - s.lastTantrumPrompt >= 10 &&
    Math.random() < 0.15
  ) {
    s.tantrumActive = true
    s.tantrumType = Math.random() < 0.5 ? "fake_hunger" : "attention"
    s.lastTantrumPrompt = s.totalInteractions
  }

  // --- アニメーションフレーム更新 ---
  s.animFrame = (s.animFrame + 1) % 2

  // --- 進化チェック ---
  const nextId = getNextEvolution(s)
  if (nextId !== null) {
    const prefix = SPECIES_SPRITE_PREFIX[s.speciesId] ?? "dragon"
    // evolutionId から stage を推定
    const stagePart = nextId.replace(`${prefix}_`, "").split("_")[0]
    const stageMap: Record<string, PetState["stage"]> = {
      egg: "egg", baby: "baby", child: "child",
      teen: "teen", adult: "adult", perfect: "perfect",
    }
    s.stage = stageMap[stagePart] ?? s.stage
    s.evolutionId = nextId
    s.lastStageChange = now
    // 初進化時に名前を種族名デフォルトに変更
    if (s.stage === "baby" && s.name === "たまご") {
      s.name = "ペット"
    }
  }

  s.lastUpdated = now
  return s
}
