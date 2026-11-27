import * as Sentry from '@sentry/react'

/**
 * Sentry DSN 属于公开信息（会出现在前端产物里），无需放进 Secrets。
 * 如需更换项目，在 Sentry「Project Settings → Client Keys (DSN)」复制即可。
 */
export const SENTRY_DSN =
  'https://75c25f1943ff8825a9410f48bf269c41@o4512503620435968.ingest.de.sentry.io/4512503672864848'

export const SENTRY_ENVIRONMENT = import.meta.env.PROD ? 'github-pages' : 'local'
export const SENTRY_RELEASE = import.meta.env.VITE_RELEASE ?? 'local'

let initialized = false

export function initSentry(): void {
  if (initialized) return
  initialized = true

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: SENTRY_ENVIRONMENT,
    release: SENTRY_RELEASE,
    /**
     * 测试站专用：关闭客户端去重。Dedupe 在 beforeSend 之前执行，
     * 会丢弃消息与堆栈相同的事件，导致连续点击只上报第一次。
     */
    integrations: (defaults) =>
      defaults.filter((integration) => integration.name !== 'Dedupe'),
    /**
     * 测试站专用：给每个事件追加唯一指纹，使每次点击都生成独立 issue。
     * 生产环境通常不应这样配置，否则同类错误无法聚合。
     */
    beforeSend(event) {
      const exceptionValue = event.exception?.values?.[0]?.value
      const eventKey = exceptionValue ?? event.message ?? 'unknown'
      const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

      event.fingerprint = ['sentry-react-test', eventKey, uniqueSuffix]
      return event
    },
    initialScope: {
      tags: {
        app: 'sentry-react-test',
      },
    },
  })
}
