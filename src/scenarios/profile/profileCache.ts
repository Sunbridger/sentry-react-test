import type { CachedProfile, FullProfile } from './types'

let cached: CachedProfile | null = null

export function writeFullProfile(profile: FullProfile): void {
  cached = profile
}

/** 缺陷 2：心跳只带少量字段，却整体覆盖了完整资料 */
export function touchPresence(userId: string, name: string): void {
  cached = { userId, name, lastSeen: Date.now() }
}

export function readCachedProfile(): CachedProfile | null {
  return cached
}

/** 修复方案之一：登出时调用，当前演示故意不调用 */
export function clearProfileCache(): void {
  cached = null
}
