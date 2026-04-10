export type Stage = "egg" | "baby" | "child" | "teen" | "adult" | "perfect" | "dead"
export type Rank = "S" | "A" | "B" | "C"
export type Emotion = "idle" | "happy" | "hungry" | "sleeping" | "sick"

// 6行のピクセルグリッド ('#'=塗り, '.'=空き)
export type PixelGrid = string[]

export interface SpriteSet {
  idle: [PixelGrid, PixelGrid]   // 2フレームアニメ
  happy?: [PixelGrid, PixelGrid]
  hungry?: [PixelGrid, PixelGrid]
  sleeping?: [PixelGrid, PixelGrid]
  sick?: [PixelGrid, PixelGrid]
}

export interface SpeciesDefinition {
  id: number
  name: string
  element: string
  wakeHour: number | null   // null = 不眠 (メカ)
  sleepHour: number | null
  color: string             // ANSIエスケープ (例: '\x1b[91m')
}

export interface EvolutionPath {
  from: string              // スプライトID (例: "dragon_baby")
  to: string                // スプライトID (例: "dragon_child_A")
  condition: (state: PetState) => boolean
  priority: number          // 高い方が優先 (S=4, A=3, B=2, C=1)
}

export interface CareMisses {
  hunger: number
  happiness: number
  sleep: number
  sick: number
  total: number
}

export interface LogMetrics {
  frequency: number       // コーディング頻度 (0-100)
  diversity: number       // ツール多様性 (0-100)
  projects: number        // プロジェクト数 (0-100)
  sessionLen: number      // セッション長 (0-100)
  lastCalculated: number  // ms timestamp
}

export interface AlertPending {
  type: "hunger" | "happiness" | "sick" | "sleep"
  triggeredAt: number
}

export interface PetState {
  // 基本情報
  name: string
  speciesId: number           // 0-7
  colorId: number             // 0-5
  personalityId: number       // 0-3
  stage: Stage
  evolutionId: string         // 現在のスプライトID (例: "dragon_baby")
  generation: number

  // ステータス (0-100)
  hunger: number              // 高い = 空腹
  happiness: number           // 高い = 幸せ
  health: number              // 高い = 健康
  discipline: number          // 0-100, 12.5刻み

  // Care Miss
  careMisses: CareMisses
  totalInteractions: number

  // 病気
  isSick: boolean
  sickSince: number | null    // ms timestamp
  sickType: "hunger" | "neglect" | null

  // 死亡
  isDead: boolean
  diedAt: number | null

  // 呼びかけ
  alertPending: AlertPending | null
  alertPromptCount: number

  // わがまま
  tantrumActive: boolean
  tantrumType: "fake_hunger" | "attention" | null
  lastTantrumPrompt: number

  // 時間帯
  isLightsOff: boolean
  sleepCheckStart: number | null

  // ログアクセス許可
  logAccessGranted: boolean
  logMetrics: LogMetrics | null

  // タイムスタンプ
  lastFed: number
  lastPlayed: number
  lastUpdated: number
  lastStageChange: number
  birthDate: number
  animFrame: number           // 0 or 1
  userId: string

  // 世代履歴
  history: { generation: number; name: string; evolutionId: string; diedAt: number }[]
}
