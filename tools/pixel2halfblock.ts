#!/usr/bin/env bun
/**
 * ピクセルグリッド → ハーフブロック文字変換ツール
 * '#' = 塗り, '.' = 空き
 * 2行ずつ処理して 1行の ▀▄█  文字列に変換
 */

export function pixelToHalfBlock(grid: string[]): string[] {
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

function show(name: string, grid: string[], color = "") {
  const reset = color ? "\x1b[0m" : ""
  const hb = pixelToHalfBlock(grid)
  console.log(`\n【${name}】`)
  for (const line of hb) {
    console.log("  " + color + line + reset)
  }
  console.log("  grid:")
  for (const row of grid) {
    console.log("    " + row.replace(/#/g, "██").replace(/\./g, "  "))
  }
}

// ============================================================
// プレビュー用サンプル
// ============================================================

const egg: string[] = [
  "...######...",
  "..########..",
  "..########..",
  "..###.####..",
  "..####.###..",
  "..########..",
  "...######...",
  "............",
]

const grave: string[] = [
  "...######...",
  "..########..",
  "..##.##.##..",
  "..########..",
  "..########..",
  "############",
  "............",
  "............",
]

const dragon_baby: string[] = [
  "#.....#.",
  ".######.",
  "########",
  "##.##.##",
  "########",
  ".######.",
  "..####..",
  "..#..#..",
]

const ghost_baby: string[] = [
  "..####..",
  ".######.",
  "########",
  "#..##..#",
  "########",
  "########",
  ".#.##.#.",
  "........",
]

show("卵", egg)
show("墓石", grave)
show("ドラゴン baby", dragon_baby, "\x1b[91m")
show("ゴースト baby", ghost_baby, "\x1b[95m")

// statusLine プレビュー
console.log("\n--- statusLine プレビュー ---")
const hb = pixelToHalfBlock(dragon_baby)
const c = "\x1b[91m", r = "\x1b[0m"
console.log(`${c}${hb[0]}${r}  リュウ Lv.1 ♥♥♥♡♡`)
console.log(`${c}${hb[1]}${r}  🍖OK 🎮Happy ✨`)
console.log(`${c}${hb[2]}${r}  [████░░░░░░] →baby`)
