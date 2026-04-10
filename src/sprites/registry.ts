import type { SpriteSet, Stage, Rank } from "../types.ts"
import { SPECIES_SPRITE_PREFIX } from "../species.ts"

const spriteRegistry = new Map<string, SpriteSet>()

export function registerSprite(id: string, sprites: SpriteSet): void {
  spriteRegistry.set(id, sprites)
}

// スプライトIDの構築: "dragon_baby", "dragon_child_A" 等
export function spriteId(speciesId: number, stage: Stage, rank?: Rank): string {
  const prefix = SPECIES_SPRITE_PREFIX[speciesId] ?? "dragon"
  return rank ? `${prefix}_${stage}_${rank}` : `${prefix}_${stage}`
}

// フォールバック順: 指定ID → baby → egg → 共通egg
const STAGE_FALLBACK: Partial<Record<Stage, Stage>> = {
  perfect: "adult",
  adult: "teen",
  teen: "child",
  child: "baby",
  baby: "egg",
}

export function getSprite(speciesId: number, stage: Stage, rank?: Rank): SpriteSet {
  const prefix = SPECIES_SPRITE_PREFIX[speciesId] ?? "dragon"

  // ランクつきIDを試す
  if (rank) {
    const id = `${prefix}_${stage}_${rank}`
    if (spriteRegistry.has(id)) return spriteRegistry.get(id)!
  }
  // ランクなしIDを試す
  const id = `${prefix}_${stage}`
  if (spriteRegistry.has(id)) return spriteRegistry.get(id)!

  // フォールバック: 1段階前のステージ
  const fallbackStage = STAGE_FALLBACK[stage]
  if (fallbackStage) return getSprite(speciesId, fallbackStage, rank)

  // 最終フォールバック: 共通卵
  return spriteRegistry.get("common_egg") ?? PLACEHOLDER_SPRITE
}

const PLACEHOLDER_SPRITE: SpriteSet = {
  idle: [
    ["........", "..####..", ".######.", ".######.", "..####..", "........"],
    ["........", "..####..", ".######.", ".######.", "..####..", "........"],
  ],
}
