#!/usr/bin/env bun
/**
 * /pet:status — 詳細ステータスを表示
 */
import {
  loadOrCreateState,
  stageLabel,
  hungerLabel,
  happinessLabel,
  healthLabel,
} from "./_shared.ts"
import { getSpecies } from "../species.ts"

const state = loadOrCreateState()
const species = getSpecies(state.speciesId)

const lv = Math.floor(state.totalInteractions / 10) + 1
const age = Math.floor((Date.now() - state.birthDate) / (1000 * 60 * 60))  // 時間単位

function bar(value: number, len = 10): string {
  const f = Math.round((value / 100) * len)
  return "[" + "█".repeat(f) + "░".repeat(len - f) + `] ${Math.round(value)}/100`
}

function disciplineStars(v: number): string {
  const filled = Math.round(v / 12.5)
  return "★".repeat(filled) + "☆".repeat(8 - filled)
}

const lines = [
  `╔════════════════════════════╗`,
  `║  ${state.name.padEnd(10)} ${species.name} ${species.element}  世代${state.generation}  ║`,
  `╠════════════════════════════╣`,
  `║  段階: ${stageLabel(state.stage).padEnd(20)}║`,
  `║  年齢: ${String(age + "時間").padEnd(20)}║`,
  `║  Lv. : ${String(lv).padEnd(20)}║`,
  `╠════════════════════════════╣`,
  `║  空腹   ${bar(state.hunger)}  ║`,
  `║  楽しさ ${bar(state.happiness)}  ║`,
  `║  体力   ${bar(state.health)}  ║`,
  `║  しつけ ${disciplineStars(state.discipline)}  ║`,
  `╠════════════════════════════╣`,
  `║  Care Miss: 合計 ${state.careMisses.total}回         ║`,
  `║    空腹放置:${state.careMisses.hunger} 孤独放置:${state.careMisses.happiness}    ║`,
  `║    睡眠放置:${state.careMisses.sleep} 病気放置:${state.careMisses.sick}    ║`,
  `╠════════════════════════════╣`,
  state.isSick  ? `║  💊 病気中: ${state.sickType ?? "不明"}               ║` : `║  💚 健康                     ║`,
  state.isDead  ? `║  💀 死亡                       ║` : null,
  `╚════════════════════════════╝`,
].filter(Boolean).join("\n")

console.log(lines)
