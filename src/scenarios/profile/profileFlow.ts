import * as Sentry from '@sentry/react'
import { fetchProfile } from './profileClient'
import {
  readCachedProfile,
  touchPresence,
  writeFullProfile,
} from './profileCache'
import { canManageBilling } from './permissionsGate'
import { currentSession, loginAs, logout } from './sessionStore'

const demoTag = {
  demo: 'sentry-react-test',
  scenario: 'profile-cache-pollution',
}

/**
 * 隐蔽点：心跳把完整资料覆盖成精简资料，登出又不清理缓存；
 * 切换到另一个账号后，权限校验在资料请求返回前读到了上一用户的残缺缓存。
 */
export async function runProfileCacheScenario(): Promise<string> {
  const sessionA = loginAs('u-1001', 'admin')
  const profileA = await fetchProfile('u-1001', 0)
  writeFullProfile(profileA)

  Sentry.addBreadcrumb({
    category: 'profile',
    message: '用户 A 完整资料写入缓存',
    data: {
      userId: profileA.userId,
      generation: sessionA.generation,
      permissions: profileA.permissions,
    },
  })

  touchPresence('u-1001', profileA.name)
  Sentry.addBreadcrumb({
    category: 'profile',
    level: 'warning',
    message: '在线心跳整体覆盖缓存（仅写入 userId / name / lastSeen）',
    data: { cache: readCachedProfile() },
  })

  logout()
  Sentry.addBreadcrumb({
    category: 'profile',
    level: 'warning',
    message: '用户 A 登出，profile 缓存未清理',
    data: { cache: readCachedProfile() },
  })

  const sessionB = loginAs('u-2002', 'viewer')
  // 用户 B 的资料请求还没返回，但页面已经开始做权限校验
  const pendingProfile = fetchProfile('u-2002', 400)
  void pendingProfile

  const cacheAtGate = readCachedProfile()

  try {
    void canManageBilling()
    return ''
  } catch (error) {
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'profile' },
      extra: {
        session: {
          previous: sessionA,
          current: sessionB,
          currentAfterLogin: currentSession(),
        },
        inFlightUserId: 'u-2002',
        cacheAtGate,
        cacheShape: cacheAtGate ? Object.keys(cacheAtGate) : [],
        generationJump: sessionB.generation - sessionA.generation,
        mismatch: {
          cacheOwner: cacheAtGate?.userId,
          sessionUser: sessionB.userId,
        },
      },
    })
  }
}
