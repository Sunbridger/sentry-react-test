import * as Sentry from '@sentry/react'

const demoTag = { demo: 'sentry-react-test' }

/** 1. 同步 JS 异常：事件回调里直接 throw，由 window.onerror 自动捕获 */
export function triggerSyncError(): never {
  throw new Error('同步异常：按钮点击回调中抛出')
}

/** 2. 未捕获的 Promise rejection，由 unhandledrejection 自动捕获 */
export function triggerUnhandledRejection(): void {
  void Promise.reject(new Error('未捕获 Promise：没有 catch 的 rejection'))
}

/** 3. 异步回调异常：setTimeout 内 throw，堆栈包含定时器调用链 */
export function triggerTimeoutError(): void {
  setTimeout(() => {
    throw new Error('异步异常：setTimeout 回调中抛出')
  }, 300)
}

/** 4. 手动 captureException，附带 tags 与 extra 上下文 */
export function triggerCaptureException(): string {
  const order = { id: 'ORDER-2026-001', amount: 1299, items: 3 }

  try {
    const discount = order.amount / 0
    if (!Number.isFinite(discount)) {
      throw new RangeError('结算失败：优惠计算得到非有限数值')
    }
  } catch (error) {
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'checkout' },
      extra: { order, step: 'discount-calculation' },
    })
  }

  return ''
}

/** 5. 手动 captureMessage：warning 级别，不带异常 */
export function triggerCaptureMessage(): string {
  return Sentry.captureMessage('业务告警：库存低于阈值', {
    level: 'warning',
    tags: { ...demoTag, alert: 'low-stock' },
    extra: { sku: 'SKU-8891', remaining: 2, threshold: 10 },
  })
}

/** 6. fetch 接口 500：非 2xx 时手动上报 ApiError */
export async function triggerFetch500(): Promise<string> {
  const url = 'https://httpbin.org/status/500'

  try {
    const response = await fetch(url, { cache: 'no-store' })

    if (!response.ok) {
      const error = new Error(`接口请求失败：HTTP ${response.status}`)
      error.name = 'ApiError'
      return Sentry.captureException(error, {
        level: 'error',
        tags: { ...demoTag, flow: 'fetch-500', http_status: String(response.status) },
        extra: { url, status: response.status, statusText: response.statusText },
      })
    }

    return ''
  } catch (cause) {
    const error = new Error('接口请求失败：网络不可达')
    error.name = 'NetworkError'
    return Sentry.captureException(error, {
      tags: { ...demoTag, flow: 'fetch-500', reason: 'network' },
      extra: { url, cause: String(cause) },
    })
  }
}
