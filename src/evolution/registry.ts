import type { EvolutionPath, PetState } from "../types.ts"

const evolutionRegistry: EvolutionPath[] = []

export function registerEvolution(path: EvolutionPath): void {
  evolutionRegistry.push(path)
}

/**
 * 現在の state から次の evolutionId を決定する
 * 条件を満たすパスのうち最も priority が高いものを返す
 * 対象パスがない場合は null を返す
 */
export function getNextEvolution(state: PetState): string | null {
  const candidates = evolutionRegistry
    .filter(p => p.from === state.evolutionId && p.condition(state))
    .sort((a, b) => b.priority - a.priority)

  return candidates[0]?.to ?? null
}

export function getAllPaths(): EvolutionPath[] {
  return [...evolutionRegistry]
}
