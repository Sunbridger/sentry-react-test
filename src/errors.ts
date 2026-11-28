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

class ApiError extends Error {
  status: number
  url: string

  constructor(message: string, status: number, url: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.url = url
  }
}

/** 6. fetch 接口 500：非 2xx 时手动上报 ApiError */
export async function triggerFetch500(): Promise<string> {
  const url = 'https://httpbin.org/status/500'

  try {
    const response = await fetch(url, { cache: 'no-store' })

    if (!response.ok) {
      const error = new ApiError(`接口请求失败：HTTP ${response.status}`, response.status, url)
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

/** 8. 资源加载失败：资源错误不会自动上报，需监听 error 后手动上报 */
export function triggerResourceError(): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    const assetPath = './missing-asset.png'
    // 查询串只用于绕过 404 缓存，资源身份由 assetPath 保持稳定
    const url = `${assetPath}?t=${Date.now()}`
    const startedAt = Date.now()

    const settle = (eventId: string, timer: ReturnType<typeof setTimeout>) => {
      clearTimeout(timer)
      img.onload = null
      img.onerror = null
      img.onabort = null
      resolve(eventId)
    }

    const timer = setTimeout(() => {
      // 请求被阻塞或无响应：不上报，避免无依据的异常
      settle('', timer)
    }, 8000)

    img.onerror = () => {
      // img.src 由浏览器解析为绝对地址，是本次失败请求的唯一可靠证据
      const absoluteUrl = img.src
      const error = new Error(`资源加载失败：图片未能加载（${absoluteUrl}）`)
      error.name = 'ResourceLoadError'
      settle(
        Sentry.captureException(error, {
          level: 'error',
          tags: {
            ...demoTag,
            flow: 'resource-load',
            resource_type: 'image',
            resource_url: absoluteUrl,
          },
          extra: { url, resourcePath: assetPath, elapsedMs: Date.now() - startedAt },
        }),
        timer,
      )
    }

    img.onabort = () => settle('', timer)
    img.onload = () => settle('', timer)

    img.src = url
  })
}

/** 9. JSON 解析失败：非法字符串触发 SyntaxError，手动上报 */
export function triggerJsonParseError(): string {
  const payload = '{"orderId":"ORDER-2026-004","amount":1299,}'

  try {
    JSON.parse(payload)
  } catch (error) {
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'json-parse', expected: 'true' },
      extra: { payload },
    })
  }

  return ''
}

class PaymentError extends Error {
  code: string

  constructor(message: string, code: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'PaymentError'
    this.code = code
  }
}

/** 10. 自定义业务错误：带 cause 与业务字段，手动上报 */
export function triggerBusinessError(): string {
  try {
    throw new PaymentError('支付失败：渠道返回签名错误', 'PAYMENT_SIGNATURE_INVALID', {
      cause: new Error('HMAC mismatch'),
    })
  } catch (error) {
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'payment', payment_code: 'PAYMENT_SIGNATURE_INVALID' },
      extra: { orderId: 'ORDER-2026-002', channel: 'wechat' },
    })
  }
}

/** 11. Promise 拒绝非 Error 值：拒绝普通对象后捕获，转成 PaymentError 上报 */
export async function triggerNonErrorRejection(): Promise<string> {
  const payload = {
    code: 'E_PAYMENT_TIMEOUT',
    message: '支付渠道 30s 未响应',
    orderId: 'ORDER-2026-003',
  }

  try {
    await Promise.reject(payload)
  } catch (cause) {
    const error = new PaymentError(payload.message, payload.code, {
      cause,
    })

    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'payment', payment_code: payload.code },
      extra: { orderId: payload.orderId, reason: payload },
    })
  }

  return ''
}

function recurse(depth: number): number {
  return recurse(depth + 1)
}

/** 12. 递归栈溢出：无限递归触发 RangeError，自动捕获 */
export function triggerStackOverflow(): never {
  recurse(0)
  throw new Error('不可达：递归未溢出')
}

/** 13. DOMException：非法选择器触发 SyntaxError，自动捕获 */
export function triggerDomException(): never {
  document.querySelector('article[data-demo="')
  throw new Error('不可达：非法选择器未抛错')
}

async function settleOrder(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 200))
  throw new Error('异步结算失败：await 之后未捕获')
}

/** 14. async/await 未捕获：异步函数内部 throw，由 unhandledrejection 自动捕获 */
export function triggerAsyncAwaitError(): void {
  void settleOrder()
}

/** 15. 接口超时：AbortController 1s 超时中断 httpbin 的 10s 延迟接口 */
export async function triggerFetchTimeout(): Promise<string> {
  const url = 'https://httpbin.org/delay/10'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1000)

  try {
    await fetch(url, { cache: 'no-store', signal: controller.signal })
    return ''
  } catch (cause) {
    const aborted = cause instanceof DOMException && cause.name === 'AbortError'
    const error = new Error(
      aborted ? '接口请求超时：1s 内未响应' : '接口请求失败：网络不可达',
    )
    error.name = aborted ? 'TimeoutError' : 'NetworkError'
    return Sentry.captureException(error, {
      level: 'error',
      tags: { ...demoTag, flow: 'fetch-timeout', reason: aborted ? 'timeout' : 'network' },
      extra: { url, timeoutMs: 1000, cause: String(cause) },
    })
  } finally {
    clearTimeout(timer)
  }
}
