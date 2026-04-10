/**
 * コマンド共通ユーティリティ
 */
import { loadOrCreateState, saveState } from "../state.ts"
import type { PetState } from "../types.ts"

export { loadOrCreateState, saveState }
export type { PetState }

export function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v))
}

export function stageLabel(stage: PetState["stage"]): string {
  const labels: Record<string, string> = {
    egg: "🥚 たまご",
    baby: "👶 baby",
    child: "🐣 child",
    teen: "🌱 teen",
    adult: "💪 adult",
    perfect: "✨ perfect",
    dead: "💀 dead",
  }
  return labels[stage] ?? stage
}

export function hungerLabel(hunger: number): string {
  if (hunger >= 80) return "🍖🍖🍖 超空腹!"
  if (hunger >= 60) return "🍖🍖  空腹"
  if (hunger >= 40) return "🍖   まあまあ"
  return "    満腹"
}

export function happinessLabel(happiness: number): string {
  if (happiness >= 80) return "🎮🎮🎮 超ハッピー!"
  if (happiness >= 60) return "🎮🎮  楽しい"
  if (happiness >= 40) return "🎮   普通"
  return "    寂しい..."
}

export function healthLabel(health: number): string {
  if (health >= 80) return "💚 元気"
  if (health >= 50) return "💛 まあまあ"
  if (health >= 30) return "🧡 弱い"
  return "❤️ 危険!"
}
