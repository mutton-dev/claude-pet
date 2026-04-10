/**
 * 進化パス定義
 *
 * priority: S=4, A=3, B=2, C=1
 *
 * 【追加方法】
 * 新形態を追加する場合:
 *   1. src/sprites/<species>.ts に registerSprite("dragon_child_A", {...}) を追加
 *   2. このファイルに registerEvolution({ from: "dragon_baby", to: "dragon_child_A", ... }) を追加
 *   コアロジック変更不要。
 */
import { registerEvolution } from "./registry.ts"
import { SPECIES_SPRITE_PREFIX } from "../species.ts"
import { analyzeLog, getDominantTrait, getEvolutionRank } from "../log-analyzer.ts"
import type { PetState } from "../types.ts"

const HOUR_MS = 60 * 60 * 1000

// ──────────────────────────────────────────
// egg → baby: 全8種族、1時間経過
// ──────────────────────────────────────────
for (const prefix of Object.values(SPECIES_SPRITE_PREFIX)) {
  registerEvolution({
    from: `${prefix}_egg`,
    to: `${prefix}_baby`,
    condition: (state) => Date.now() - state.lastStageChange >= HOUR_MS,
    priority: 1,
  })
}

// ──────────────────────────────────────────
// baby → child: 6時間 + interactions >= 10
// Care Miss 0-2 → A, 3-5 → B, 6+ → C
// ──────────────────────────────────────────
function babyToChildConditionBase(state: PetState): boolean {
  return (
    Date.now() - state.lastStageChange >= 6 * HOUR_MS &&
    state.totalInteractions >= 10
  )
}

for (const prefix of Object.values(SPECIES_SPRITE_PREFIX)) {
  // A ランク (Care Miss 0-2)
  registerEvolution({
    from: `${prefix}_baby`,
    to: `${prefix}_child_A`,
    condition: (s) => babyToChildConditionBase(s) && s.careMisses.total <= 2,
    priority: 3,
  })
  // B ランク (Care Miss 3-5)
  registerEvolution({
    from: `${prefix}_baby`,
    to: `${prefix}_child_B`,
    condition: (s) => babyToChildConditionBase(s) && s.careMisses.total >= 3 && s.careMisses.total <= 5,
    priority: 2,
  })
  // C ランク (Care Miss 6+)
  registerEvolution({
    from: `${prefix}_baby`,
    to: `${prefix}_child_C`,
    condition: (s) => babyToChildConditionBase(s) && s.careMisses.total >= 6,
    priority: 1,
  })
}

// ──────────────────────────────────────────
// child → teen: 24時間 + interactions >= 30
// しつけ度 >= 75 → A, >= 50 → B, < 50 → C
// ──────────────────────────────────────────
function childToTeenConditionBase(state: PetState): boolean {
  return (
    Date.now() - state.lastStageChange >= 24 * HOUR_MS &&
    state.totalInteractions >= 30
  )
}

for (const prefix of Object.values(SPECIES_SPRITE_PREFIX)) {
  registerEvolution({
    from: `${prefix}_child_A`,
    to: `${prefix}_teen_A`,
    condition: (s) => childToTeenConditionBase(s) && s.discipline >= 75,
    priority: 3,
  })
  registerEvolution({
    from: `${prefix}_child_A`,
    to: `${prefix}_teen_B`,
    condition: (s) => childToTeenConditionBase(s) && s.discipline >= 50,
    priority: 2,
  })
  registerEvolution({
    from: `${prefix}_child_A`,
    to: `${prefix}_teen_C`,
    condition: (s) => childToTeenConditionBase(s),
    priority: 1,
  })
  // B/C ランクから来た場合は1ランク落とし
  registerEvolution({
    from: `${prefix}_child_B`,
    to: `${prefix}_teen_B`,
    condition: (s) => childToTeenConditionBase(s) && s.discipline >= 50,
    priority: 2,
  })
  registerEvolution({
    from: `${prefix}_child_B`,
    to: `${prefix}_teen_C`,
    condition: (s) => childToTeenConditionBase(s),
    priority: 1,
  })
  registerEvolution({
    from: `${prefix}_child_C`,
    to: `${prefix}_teen_C`,
    condition: (s) => childToTeenConditionBase(s),
    priority: 1,
  })
}

// ──────────────────────────────────────────
// teen → adult: 72時間 + interactions >= 60
// ログ指標（許可あり）または Care Miss + しつけ度 で分岐
// ──────────────────────────────────────────
function teenToAdultConditionBase(state: PetState): boolean {
  return (
    Date.now() - state.lastStageChange >= 72 * HOUR_MS &&
    state.totalInteractions >= 60
  )
}

function getAdultRank(state: PetState): "A" | "B" | "C" {
  if (state.logAccessGranted && state.logMetrics) {
    return getEvolutionRank(state.logMetrics) === "S" ? "A" : getEvolutionRank(state.logMetrics)
  }
  // ログなし: しつけ度とCare Miss
  if (state.discipline >= 75 && state.careMisses.total <= 3) return "A"
  if (state.discipline >= 50) return "B"
  return "C"
}

for (const prefix of Object.values(SPECIES_SPRITE_PREFIX)) {
  for (const fromRank of ["A", "B", "C"] as const) {
    registerEvolution({
      from: `${prefix}_teen_${fromRank}`,
      to: `${prefix}_adult_A`,
      condition: (s) => teenToAdultConditionBase(s) && getAdultRank(s) === "A",
      priority: 3,
    })
    registerEvolution({
      from: `${prefix}_teen_${fromRank}`,
      to: `${prefix}_adult_B`,
      condition: (s) => teenToAdultConditionBase(s) && getAdultRank(s) === "B",
      priority: 2,
    })
    registerEvolution({
      from: `${prefix}_teen_${fromRank}`,
      to: `${prefix}_adult_C`,
      condition: (s) => teenToAdultConditionBase(s) && getAdultRank(s) === "C",
      priority: 1,
    })
  }
}

// ──────────────────────────────────────────
// adult → perfect: 全指標上位 + careMisses.total === 0（隠し）
// ログアクセス許可必須
// ──────────────────────────────────────────
function adultToPerfectCondition(state: PetState): boolean {
  if (!teenToAdultConditionBase(state)) return false  // time gate再利用
  if (!state.logAccessGranted || !state.logMetrics) return false
  if (state.careMisses.total !== 0) return false
  const m = state.logMetrics
  return m.frequency >= 80 && m.diversity >= 80 && m.projects >= 80 && m.sessionLen >= 80
}

for (const prefix of Object.values(SPECIES_SPRITE_PREFIX)) {
  for (const fromRank of ["A", "B", "C"] as const) {
    registerEvolution({
      from: `${prefix}_adult_${fromRank}`,
      to: `${prefix}_perfect`,
      condition: adultToPerfectCondition,
      priority: 4,  // S ランク相当
    })
  }
}
