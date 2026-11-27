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
    initialScope: {
      tags: {
        app: 'sentry-react-test',
      },
    },
  })
}
