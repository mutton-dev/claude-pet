#!/usr/bin/env bun
/**
 * /pet:name <新しい名前> — 名前を変更
 * 使用例: bun run src/commands/name.ts ルーク
 */
import { loadOrCreateState, saveState } from "./_shared.ts"

const newName = process.argv[2]?.trim()

if (!newName) {
  console.log("使い方: /pet:name <名前>")
  console.log("例: /pet:name ルーク")
  process.exit(0)
}

if (newName.length > 12) {
  console.log("名前は12文字以内にしてください。")
  process.exit(1)
}

const state = loadOrCreateState()
const oldName = state.name
state.name = newName
saveState(state)

console.log(`✏️  名前を「${oldName}」→「${newName}」に変更しました！`)
