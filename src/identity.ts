import { createHash } from "crypto"

export interface UserIdentity {
  speciesId: number     // 0-7
  colorId: number       // 0-5
  personalityId: number // 0-3
  userId: string
}

export function getUserIdentity(): UserIdentity {
  const userId = process.env.USER || process.env.USERNAME || "unknown"
  const hash = createHash("sha256").update(userId).digest("hex")

  // ハッシュの各部分から各IDを決定
  const speciesId = parseInt(hash.slice(0, 2), 16) % 8
  const colorId = parseInt(hash.slice(2, 4), 16) % 6
  const personalityId = parseInt(hash.slice(4, 6), 16) % 4

  return { speciesId, colorId, personalityId, userId }
}
