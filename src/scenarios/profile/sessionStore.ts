export interface Session {
  userId: string
  role: 'admin' | 'viewer'
  generation: number
}

let generation = 0
let current: Session | null = null

export function loginAs(userId: string, role: Session['role']): Session {
  generation += 1
  current = { userId, role, generation }
  return current
}

/** 缺陷 1：登出只清空会话，没有同时清理 profile 缓存 */
export function logout(): void {
  current = null
}

export function currentSession(): Session | null {
  return current
}
