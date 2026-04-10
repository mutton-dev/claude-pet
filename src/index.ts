#!/usr/bin/env bun
/**
 * claude-pet statusLine エントリポイント
 *
 * Claude Code の statusLine プロトコル:
 *   stdin: JSON (コンテキスト情報、通常は空オブジェクト)
 *   stdout: 表示する文字列（複数行可）
 *   終了コード: 0
 */

// 進化パスを登録
import "./evolution/index.ts"

import { loadOrCreateState, saveState } from "./state.ts"
import { simulate } from "./simulation.ts"
import { render } from "./renderer.ts"

async function main() {
  try {
    // stdin を読み込む（タイムアウト付き）
    // Claude Code が JSON を送ってくる場合があるが無視してOK
    let state = loadOrCreateState()
    state = simulate(state)
    saveState(state)
    const output = render(state)
    process.stdout.write(output + "\n")
  } catch (err) {
    // エラー時はシンプルなフォールバック表示
    process.stdout.write("🥚 ...\n")
    process.stderr.write(String(err) + "\n")
  }
}

main()
