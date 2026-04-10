import type { SpriteSet, PixelGrid, Emotion } from "../types.ts"

/**
 * 感情に対応したスプライトフレームを取得
 * 専用の emotion スプライトがなければ idle にフォールバック
 */
export function getEmotionFrames(
  sprites: SpriteSet,
  emotion: Emotion,
  frame: 0 | 1
): PixelGrid {
  switch (emotion) {
    case "happy":
      return (sprites.happy ?? sprites.idle)[frame]
    case "hungry":
      return (sprites.hungry ?? sprites.idle)[frame]
    case "sleeping":
      return (sprites.sleeping ?? sprites.idle)[frame]
    case "sick":
      return (sprites.sick ?? sprites.idle)[frame]
    default:
      return sprites.idle[frame]
  }
}

export function detectEmotion(state: {
  isSick: boolean
  isLightsOff: boolean
  hunger: number
  happiness: number
}): Emotion {
  if (state.isSick) return "sick"
  if (state.isLightsOff) return "sleeping"
  if (state.hunger >= 70) return "hungry"
  if (state.happiness >= 70) return "happy"
  return "idle"
}
