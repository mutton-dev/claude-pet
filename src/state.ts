import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs"
import { homedir } from "os"
import { join } from "path"
import { getUserIdentity } from "./identity.ts"
import { SPECIES_SPRITE_PREFIX } from "./species.ts"
import type { PetState } from "./types.ts"

const PET_DIR = join(homedir(), ".claude", "pet")
const STATE_PATH = join(PET_DIR, "state.json")

export function loadState(): PetState | null {
  if (!existsSync(STATE_PATH)) return null
  try {
    const raw = readFileSync(STATE_PATH, "utf-8")
    return JSON.parse(raw) as PetState
  } catch {
    return null
  }
}

export function saveState(state: PetState): void {
  if (!existsSync(PET_DIR)) {
    mkdirSync(PET_DIR, { recursive: true })
  }
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2))
}

export function createInitialState(): PetState {
  const { speciesId, colorId, personalityId, userId } = getUserIdentity()
  const prefix = SPECIES_SPRITE_PREFIX[speciesId] ?? "dragon"
  const now = Date.now()

  return {
    name: "たまご",
    speciesId,
    colorId,
    personalityId,
    stage: "egg",
    evolutionId: `${prefix}_egg`,
    generation: 1,

    hunger: 0,
    happiness: 80,
    health: 100,
    discipline: 50,

    careMisses: { hunger: 0, happiness: 0, sleep: 0, sick: 0, total: 0 },
    totalInteractions: 0,

    isSick: false,
    sickSince: null,
    sickType: null,

    isDead: false,
    diedAt: null,

    alertPending: null,
    alertPromptCount: 0,

    tantrumActive: false,
    tantrumType: null,
    lastTantrumPrompt: 0,

    isLightsOff: false,
    sleepCheckStart: null,

    logAccessGranted: false,
    logMetrics: null,

    lastFed: now,
    lastPlayed: now,
    lastUpdated: now,
    lastStageChange: now,
    birthDate: now,
    animFrame: 0,
    userId,

    history: [],
  }
}

export function loadOrCreateState(): PetState {
  return loadState() ?? createInitialState()
}
