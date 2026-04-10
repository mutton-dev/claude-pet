import type { PetState, PixelGrid } from "./types.ts"
import { getSprite } from "./sprites/index.ts"
import { getEmotionFrames, detectEmotion } from "./sprites/emotions.ts"
import { getSpecies } from "./species.ts"

const RESET = "\x1b[0m"
const SPARKLE = "\x1b[93m"  // perfect用スパークル

export function pixelToHalfBlock(grid: PixelGrid): string[] {
  const h = grid.length
  const w = Math.max(...grid.map(r => r.length))
  const p = grid.map(r => r.padEnd(w, "."))
  const lines: string[] = []
  for (let y = 0; y < h; y += 2) {
    let line = ""
    for (let x = 0; x < w; x++) {
      const top = p[y]?.[x] === "#"
      const bot = y + 1 < h && p[y + 1]?.[x] === "#"
      if (top && bot) line += "█"
      else if (top) line += "▀"
      else if (bot) line += "▄"
      else line += " "
    }
    lines.push(line)
  }
  return lines
}

function heartBar(happiness: number): string {
  const filled = Math.round(happiness / 20)   // 0-5
  return "♥".repeat(filled) + "♡".repeat(5 - filled)
}

function hungerIcon(hunger: number): string {
  if (hunger >= 70) return "🍖空腹!"
  if (hunger >= 40) return "🍖OK"
  return "🍖満"
}

function happinessIcon(happiness: number): string {
  if (happiness >= 70) return "🎮Happy"
  if (happiness >= 40) return "🎮OK"
  return "🎮悲"
}

function evolutionBar(state: PetState): string {
  const stages = ["egg", "baby", "child", "teen", "adult", "perfect"]
  const idx = stages.indexOf(state.stage)
  const filled = Math.max(0, idx)
  const total = stages.length - 1  // perfect が最終
  const barLen = 10
  const f = Math.round((filled / total) * barLen)
  const next = stages[idx + 1] ?? "MAX"
  return "[" + "█".repeat(f) + "░".repeat(barLen - f) + `] →${next}`
}

function statusIcon(state: PetState): string {
  if (state.isDead) return "💀"
  if (state.isSick) return "💊病気!"
  if (state.isLightsOff) return "🌙zzZ"
  return ""
}

export function render(state: PetState): string {
  const species = getSpecies(state.speciesId)
  const color = species.color
  const isPerfect = state.stage === "perfect"

  // 死亡時は共通墓石
  if (state.isDead) {
    const sprites = getSprite(state.speciesId, "dead")
    const grid = sprites.idle[state.animFrame as 0 | 1]
    const hb = pixelToHalfBlock(grid)
    return [
      `${color}${hb[0]}${RESET}  ${state.name} 💀`,
      `${color}${hb[1]}${RESET}  /pet:restart で新しい卵へ`,
      `${color}${hb[2] ?? ""}${RESET}`,
    ].join("\n")
  }

  const emotion = detectEmotion(state)
  // evolutionId ("fairy_child_A") からランクを抽出して渡す
  const rankMatch = state.evolutionId.match(/_([ABC])$/)
  const rank = rankMatch ? (rankMatch[1] as "A" | "B" | "C") : undefined
  const sprites = getSprite(state.speciesId, state.stage, rank)
  const grid = getEmotionFrames(sprites, emotion, state.animFrame as 0 | 1)
  const hb = pixelToHalfBlock(grid)

  // perfect は外周スパークル
  const spriteColor = isPerfect ? SPARKLE : color

  const lv = Math.floor(state.totalInteractions / 10) + 1
  const line1 = `${spriteColor}${hb[0]}${RESET}  ${state.name} Lv.${lv} ${heartBar(state.happiness)}`
  const line2 = `${spriteColor}${hb[1]}${RESET}  ${hungerIcon(state.hunger)} ${happinessIcon(state.happiness)} ${statusIcon(state)}`
  const line3 = `${spriteColor}${hb[2] ?? ""}${RESET}  ${evolutionBar(state)}`

  return [line1, line2, line3].join("\n")
}
