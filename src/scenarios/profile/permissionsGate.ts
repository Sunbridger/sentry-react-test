import { readCachedProfile } from './profileCache'
import { currentSession } from './sessionStore'
import type { FullProfile } from './types'

export function canManageBilling(): boolean {
  const session = currentSession()
  if (!session) return false

  const cached = readCachedProfile()
  if (!cached) return false

  // 缺陷 3：既没有校验缓存是否属于当前会话，也没有确认缓存是完整资料。
  // 类型断言把「心跳精简资料」伪装成了 FullProfile，掩盖了缺失的 permissions。
  const profile = cached as FullProfile

  return profile.permissions.billing.manage
}
