import type { SpeciesDefinition } from "./types.ts"

export const SPECIES: SpeciesDefinition[] = [
  { id: 0, name: "ドラゴン",     element: "火", wakeHour: 7,    sleepHour: 22,  color: "\x1b[91m" },
  { id: 1, name: "スライム",     element: "水", wakeHour: 9,    sleepHour: 23,  color: "\x1b[94m" },
  { id: 2, name: "ゴーレム",     element: "地", wakeHour: 6,    sleepHour: 21,  color: "\x1b[93m" },
  { id: 3, name: "フェニックス", element: "光", wakeHour: 5,    sleepHour: 20,  color: "\x1b[97m" },
  { id: 4, name: "フェアリー",   element: "風", wakeHour: 8,    sleepHour: 22,  color: "\x1b[92m" },
  { id: 5, name: "メカ",         element: "雷", wakeHour: null, sleepHour: null, color: "\x1b[96m" },
  { id: 6, name: "ゴースト",     element: "闇", wakeHour: 22,   sleepHour: 8,   color: "\x1b[95m" },
  { id: 7, name: "ネコ",         element: "自然", wakeHour: 10,  sleepHour: 1,   color: "\x1b[33m" },
]

export function getSpecies(id: number): SpeciesDefinition {
  return SPECIES[id] ?? SPECIES[0]
}

// 種族名からスプライトIDのプレフィックスを取得
export const SPECIES_SPRITE_PREFIX: Record<number, string> = {
  0: "dragon",
  1: "slime",
  2: "golem",
  3: "phoenix",
  4: "fairy",
  5: "mecha",
  6: "ghost",
  7: "cat",
}
