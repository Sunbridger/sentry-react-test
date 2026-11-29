import type { FullProfile } from './types'

const PROFILES: Record<string, FullProfile> = {
  'u-1001': {
    userId: 'u-1001',
    name: '林秋',
    permissions: { billing: { manage: true } },
  },
  'u-2002': {
    userId: 'u-2002',
    name: '周野',
    permissions: { billing: { manage: false } },
  },
}

export function fetchProfile(userId: string, delayMs: number): Promise<FullProfile> {
  const profile = PROFILES[userId]

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!profile) {
        reject(new Error(`用户资料不存在：${userId}`))
        return
      }
      resolve(profile)
    }, delayMs)
  })
}
