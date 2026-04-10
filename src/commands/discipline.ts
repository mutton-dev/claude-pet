#!/usr/bin/env bun
/**
 * /pet:discipline — しつける
 *
 * わがまま中の場合:
 *   discipline +12.5（正解）
 * 本当に問題ない時にしつけた場合:
 *   happiness -10（誤叱り）
 */
import { loadOrCreateState, saveState, clamp } from "./_shared.ts"

const state = loadOrCreateState()

if (state.isDead) {
  console.log("💀 ペットは亡くなっています。/pet:restart で新しい卵を始められます。")
  process.exit(0)
}

if (state.stage === "egg") {
  console.log("🥚 たまごはしつけられません。孵化するまで待って！")
  process.exit(0)
}

const now = Date.now()
let message = ""

if (state.tantrumActive) {
  // わがままを正しく見抜いた
  const before = Math.round(state.discipline)
  state.discipline = clamp(state.discipline + 12.5)
  state.tantrumActive = false
  state.tantrumType = null
  state.totalInteractions++
  message = [
    `✅ ${state.name} のわがままを見抜きました！`,
    `しつけ度が上がりました: ${before} → ${Math.round(state.discipline)}/100`,
    state.discipline >= 100 ? "🌟 しつけ度MAXです！" : "",
  ].filter(Boolean).join("\n")
} else {
  // わがままでもないのにしつけた（誤叱り）
  const before = Math.round(state.happiness)
  state.happiness = clamp(state.happiness - 10)
  state.totalInteractions++
  message = [
    `😢 ${state.name} は何も悪いことをしていなかったのに...`,
    `楽しさが下がりました: ${before} → ${Math.round(state.happiness)}/100`,
    `次回は空腹か本当に悪いことをした時だけしつけましょう。`,
  ].join("\n")
}

saveState(state)
console.log(message)
