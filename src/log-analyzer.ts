/**
 * Claude Code 利用ログを分析して進化指標を算出
 * データソース: ~/.claude/stats-cache.json
 */
import { existsSync, readFileSync, readdirSync } from "fs"
import { homedir } from "os"
import { join } from "path"

interface DailyActivity {
  date: string
  messageCount: number
  sessionCount: number
  toolCallCount: number
}

interface StatsCache {
  version: number
  dailyActivity: DailyActivity[]
}

export interface LogMetrics {
  frequency: number   // コーディング頻度 (0-100): 過去30日のアクティブ日数/30
  diversity: number   // ツール多様性 (0-100): toolCall/message比率
  projects: number    // プロジェクト数 (0-100): ~/.claude/projects/ のディレクトリ数
  sessionLen: number  // セッション長 (0-100): message/session 平均
  lastCalculated: number
}

// 中央値ベースの正規化基準（暫定）
const BASELINES = {
  frequency: 0.5,    // 30日中15日アクティブ
  diversity: 0.3,    // toolCall/message 比率30%
  projects: 10,      // 10プロジェクト
  sessionLen: 30,    // 1セッション30メッセージ
}

function normalize(value: number, baseline: number): number {
  // baseline を50点として線形スケーリング、上限100
  return Math.min(100, Math.round((value / baseline) * 50))
}

export function analyzeLog(): LogMetrics | null {
  const cachePath = join(homedir(), ".claude", "stats-cache.json")
  if (!existsSync(cachePath)) return null

  let cache: StatsCache
  try {
    cache = JSON.parse(readFileSync(cachePath, "utf-8"))
  } catch {
    return null
  }

  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const recent = cache.dailyActivity.filter(d => new Date(d.date) >= thirtyDaysAgo)

  if (recent.length === 0) return null

  const activeDays = recent.length
  const totalMessages = recent.reduce((s, d) => s + d.messageCount, 0)
  const totalToolCalls = recent.reduce((s, d) => s + d.toolCallCount, 0)
  const totalSessions = recent.reduce((s, d) => s + d.sessionCount, 0)

  // コーディング頻度: アクティブ日数/30
  const frequencyRaw = activeDays / 30

  // ツール多様性: toolCall/message 比率
  const diversityRaw = totalMessages > 0 ? totalToolCalls / totalMessages : 0

  // プロジェクト数: ~/.claude/projects/ のディレクトリ数
  const projectsDir = join(homedir(), ".claude", "projects")
  let projectCount = 0
  try {
    projectCount = readdirSync(projectsDir, { withFileTypes: true })
      .filter(d => d.isDirectory()).length
  } catch {
    projectCount = 0
  }

  // セッション長: message/session 平均
  const sessionLenRaw = totalSessions > 0 ? totalMessages / totalSessions : 0

  return {
    frequency: normalize(frequencyRaw, BASELINES.frequency),
    diversity: normalize(diversityRaw, BASELINES.diversity),
    projects: normalize(projectCount, BASELINES.projects),
    sessionLen: normalize(sessionLenRaw, BASELINES.sessionLen),
    lastCalculated: Date.now(),
  }
}

/** 4指標の中で最も高いものを返す */
export function getDominantTrait(metrics: LogMetrics): "frequency" | "diversity" | "projects" | "sessionLen" {
  const entries = [
    ["frequency", metrics.frequency],
    ["diversity", metrics.diversity],
    ["projects", metrics.projects],
    ["sessionLen", metrics.sessionLen],
  ] as const
  return entries.reduce((a, b) => (b[1] > a[1] ? b : a))[0]
}

/** 指標スコアからランクを判定 */
export function getEvolutionRank(metrics: LogMetrics): "S" | "A" | "B" | "C" {
  const dominant = Math.max(metrics.frequency, metrics.diversity, metrics.projects, metrics.sessionLen)
  const allTop = Object.values(metrics).every((v, i) => i === 4 || (v as number) >= 80)
  if (allTop) return "S"
  if (dominant >= 80) return "A"
  if (dominant >= 50) return "B"
  return "C"
}
