import * as Sentry from '@sentry/react'

const demoTag = { demo: 'sentry-react-test' }

/** 同一类错误下的一种真实代码写法 */
export interface ErrorVariant {
  name: string
  run: () => string | Promise<string> | void
}

interface WorkerHandle {
  worker: Worker
  revoke?: () => void
}

/* ------------------------------------------------------------------ */
/* 20. TypeError：类型错误                                              */
/* ------------------------------------------------------------------ */

function callMissingMethod(): void {
  // 接口契约变更后，旧代码仍按 confirm() 存在来调用
  const order = { id: 'ORDER-2026-201' } as { id: string; confirm: () => void }
  order.confirm()
}

function destructureNullSession(): string {
  // 接口返回 null，前端仍按对象解构
  const session = JSON.parse('null') as { user: { name: string } }
  const { user } = session
  return user.name
}

function readItemFromNullList(): string {
  // 列表字段为 null，仍按数组下标读取
  const payload = JSON.parse('{"items":null}') as {
    items: Array<{ id: string }>
  }
  return payload.items[0].id
}

function stringifyCircularDraft(): string {
  // 表单草稿把自身挂到字段上，序列化时循环引用
  const draft: Record<string, unknown> = { id: 'ORDER-2026-204' }
  draft.self = draft
  return JSON.stringify(draft)
}

export const typeErrorVariants: ErrorVariant[] = [
  { name: '调用不存在的对象方法', run: callMissingMethod },
  { name: '解构 null 返回值', run: destructureNullSession },
  { name: '读取 null 数组下标', run: readItemFromNullList },
  { name: '序列化循环引用对象', run: stringifyCircularDraft },
]

/* ------------------------------------------------------------------ */
/* 21. ReferenceError：引用错误                                         */
/* ------------------------------------------------------------------ */

// 全局配置本应由 HTML 注入；漏注入时只在运行时暴露
declare const injectedRuntimeConfig: { retries: number }

function readInjectedConfig(): void {
  void injectedRuntimeConfig.retries
}

function readBeforeDeclaration(): void {
  // @ts-expect-error 演示 TDZ：const 在声明之前被读取，运行时抛 ReferenceError
  void featureFlags.checkout
  const featureFlags = { checkout: true }
  void featureFlags
}

class PaymentChannelBase {
  name: string

  constructor(name: string) {
    this.name = name
  }
}

class WechatChannel extends PaymentChannelBase {
  // 这个构造函数正是本演示要触发的运行时错误，关闭对应的 lint 提示
  // eslint-disable-next-line no-this-before-super
  constructor() {
    // @ts-expect-error 演示派生类在 super() 之前访问 this，运行时抛 ReferenceError
    this.name = 'wechat'
    super('wechat')
  }
}

function constructChannelBeforeSuper(): string {
  return new WechatChannel().name
}

export const referenceErrorVariants: ErrorVariant[] = [
  { name: '访问未注入的全局变量', run: readInjectedConfig },
  { name: 'const 暂时性死区（TDZ）', run: readBeforeDeclaration },
  { name: '派生类在 super() 前访问 this', run: constructChannelBeforeSuper },
]

/* ------------------------------------------------------------------ */
/* 22. RangeError：范围错误                                             */
/* ------------------------------------------------------------------ */

function createNegativeLengthArray(): void {
  void new Array(-1)
}

function formatWithInvalidDigits(): string {
  // eslint-disable-next-line oxc/number-arg-out-of-range -- 位数越界正是本演示要触发的错误
  return (1299.5).toFixed(101)
}

function formatInvalidDeadline(): string {
  return new Date('2026-13-40').toISOString()
}

export const rangeErrorVariants: ErrorVariant[] = [
  { name: 'new Array(-1) 非法长度', run: createNegativeLengthArray },
  { name: 'toFixed(101) 位数越界', run: formatWithInvalidDigits },
  { name: 'Invalid Date 转 ISO 字符串', run: formatInvalidDeadline },
]

/* ------------------------------------------------------------------ */
/* 23. URIError：URI 编解码错误                                         */
/* ------------------------------------------------------------------ */

function decodeBrokenQuery(): string {
  return decodeURIComponent('%E0%A4%A')
}

function decodeBarePercent(): string {
  return decodeURI('%')
}

function encodeLoneSurrogate(): string {
  return encodeURI('昵称\uD800')
}

export const uriErrorVariants: ErrorVariant[] = [
  { name: 'decodeURIComponent 非法转义', run: decodeBrokenQuery },
  { name: 'decodeURI 孤立百分号', run: decodeBarePercent },
  { name: 'encodeURI 孤立代理项', run: encodeLoneSurrogate },
]

/* ------------------------------------------------------------------ */
/* 24. AggregateError：聚合错误                                         */
/* ------------------------------------------------------------------ */

async function anyInventoryFailure(): Promise<string> {
  try {
    await Promise.any([
      Promise.reject(new Error('库存服务不可用')),
      Promise.reject(new Error('价格服务不可用')),
    ])
    return ''
  } catch (cause) {
    return Sentry.captureException(cause, {
      level: 'error',
      tags: { ...demoTag, flow: 'aggregate-error', aggregate_case: 'promise-any' },
      extra: { sources: ['inventory', 'pricing'] },
    })
  }
}

function throwBatchFailure(): never {
  throw new AggregateError(
    [new Error('订单 A 创建失败'), new Error('订单 B 创建失败')],
    '批量下单失败：全部子任务失败',
  )
}

async function settleBatchAfterDelay(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 150))
  throw new AggregateError(
    [new Error('对账服务返回空结果')],
    '批量对账失败：await 之后抛出',
  )
}

function runSettleBatch(): void {
  void settleBatchAfterDelay()
}

export const aggregateErrorVariants: ErrorVariant[] = [
  { name: 'Promise.any 全部拒绝', run: anyInventoryFailure },
  { name: '同步 throw AggregateError', run: throwBatchFailure },
  { name: 'async 函数 await 后抛出', run: runSettleBatch },
]

/* ------------------------------------------------------------------ */
/* 25. 网络请求失败：fetch 底层 TypeError                               */
/* ------------------------------------------------------------------ */

async function reportNetworkFailure(
  caseName: string,
  url: string,
  init?: RequestInit,
): Promise<string> {
  try {
    await fetch(url, { cache: 'no-store', ...init })
    return ''
  } catch (cause) {
    return Sentry.captureException(cause, {
      level: 'error',
      tags: { ...demoTag, flow: 'network-failure', network_case: caseName },
      extra: { url, reason: String(cause) },
    })
  }
}

export const networkFailureVariants: ErrorVariant[] = [
  {
    name: '域名无法解析（.invalid）',
    run: () =>
      reportNetworkFailure('dns', 'https://sentry-demo.invalid/api/orders'),
  },
  {
    name: '跨域请求被 CORS 拒绝',
    run: () => reportNetworkFailure('cors', 'https://example.com/'),
  },
  {
    name: '使用非 HTTP 协议',
    run: () => reportNetworkFailure('protocol', 'ftp://example.com/report'),
  },
]

/* ------------------------------------------------------------------ */
/* 26. DataCloneError：结构化克隆失败                                   */
/* ------------------------------------------------------------------ */

function postFunctionInMessage(): void {
  window.postMessage(
    { taskId: 'TASK-2026-301', onDone: () => {} },
    location.origin,
  )
}

function pushFunctionIntoHistory(): void {
  history.pushState(
    { route: '/checkout', render: () => {} },
    '',
    location.href,
  )
}

function cloneFunctionPayload(): unknown {
  return structuredClone({ taskId: 'TASK-2026-303', onDone: () => {} })
}

export const dataCloneErrorVariants: ErrorVariant[] = [
  { name: 'postMessage 传入函数', run: postFunctionInMessage },
  { name: 'history.pushState 传入函数', run: pushFunctionIntoHistory },
  { name: 'structuredClone 克隆函数', run: cloneFunctionPayload },
]

/* ------------------------------------------------------------------ */
/* 27. QuotaExceededError：存储配额耗尽                                 */
/* ------------------------------------------------------------------ */

function exhaustStorage(storage: Storage, label: string): void {
  const chunk = 'x'.repeat(1024 * 1024)
  const written: string[] = []

  try {
    for (let index = 0; index < 12; index += 1) {
      const key = `sentry-quota-${label}-${index}`
      written.push(key)
      storage.setItem(key, chunk)
    }
  } finally {
    // 清理已写入的分片，避免测试站永久占用用户配额
    for (const key of written) storage.removeItem(key)
  }

  throw new Error('不可达：存储配额未耗尽')
}

function exhaustLocalStorage(): void {
  exhaustStorage(localStorage, 'local')
}

function exhaustSessionStorage(): void {
  exhaustStorage(sessionStorage, 'session')
}

export const quotaExceededVariants: ErrorVariant[] = [
  { name: 'localStorage 写入超限', run: exhaustLocalStorage },
  { name: 'sessionStorage 写入超限', run: exhaustSessionStorage },
]

/* ------------------------------------------------------------------ */
/* 28. Worker 运行时错误                                                */
/* ------------------------------------------------------------------ */

function createBlobWorker(code: string): WorkerHandle {
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
  return {
    worker: new Worker(url),
    revoke: () => URL.revokeObjectURL(url),
  }
}

function runWorkerCase(
  caseName: string,
  create: () => WorkerHandle,
): Promise<string> {
  return new Promise((resolve) => {
    let settled = false
    let timer: ReturnType<typeof setTimeout> | null = null
    const cleanups: Array<() => void> = []

    const settle = (eventId: string) => {
      if (settled) return
      settled = true
      if (timer !== null) clearTimeout(timer)
      for (const cleanup of cleanups) cleanup()
      resolve(eventId)
    }

    try {
      const { worker, revoke } = create()
      cleanups.push(() => worker.terminate())
      if (revoke) cleanups.push(revoke)

      worker.onerror = (event) => {
        event.preventDefault()
        const error = new Error(
          `Worker 异常（${caseName}）：${event.message || '脚本加载失败'}`,
        )
        error.name = 'WorkerError'
        settle(
          Sentry.captureException(error, {
            level: 'error',
            tags: { ...demoTag, flow: 'worker', worker_case: caseName },
            extra: {
              filename: event.filename,
              lineno: event.lineno,
              colno: event.colno,
            },
          }),
        )
      }

      timer = setTimeout(() => settle(''), 5000)
    } catch (cause) {
      settle(
        Sentry.captureException(cause, {
          level: 'error',
          tags: { ...demoTag, flow: 'worker', worker_case: caseName },
        }),
      )
    }
  })
}

export const workerErrorVariants: ErrorVariant[] = [
  {
    name: 'Blob Worker 内同步 throw',
    run: () =>
      runWorkerCase('blob-throw', () =>
        createBlobWorker("throw new Error('Worker 内同步异常：Blob 脚本')"),
      ),
  },
  {
    name: 'Blob Worker 内 ReferenceError',
    run: () =>
      runWorkerCase('blob-reference', () =>
        createBlobWorker('missingWorkerGlobal.report()'),
      ),
  },
  {
    name: 'Worker 脚本 404',
    run: () =>
      runWorkerCase('script-404', () => ({
        worker: new Worker('./missing-worker.js'),
      })),
  },
]

/* ------------------------------------------------------------------ */
/* 29. AbortError：请求被主动取消                                       */
/* ------------------------------------------------------------------ */

async function reportAbortCase(
  caseName: string,
  request: () => Promise<Response>,
): Promise<string> {
  try {
    await request()
    return ''
  } catch (cause) {
    return Sentry.captureException(cause, {
      level: 'error',
      tags: { ...demoTag, flow: 'abort', abort_case: caseName },
      extra: {
        aborted: cause instanceof DOMException && cause.name === 'AbortError',
      },
    })
  }
}

function abortDuringRequest(): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 300)
  return fetch('https://httpbin.org/delay/10', {
    cache: 'no-store',
    signal: controller.signal,
  }).finally(() => clearTimeout(timer))
}

function abortFromCompositeSignal(): Promise<Response> {
  // 组合「页面离开」与「手动取消」两个信号，任一取消即中断（AbortSignal.any）
  const navigation = new AbortController()
  const cancelButton = new AbortController()
  navigation.abort()

  return fetch('https://httpbin.org/delay/10', {
    cache: 'no-store',
    signal: AbortSignal.any([navigation.signal, cancelButton.signal]),
  })
}

export const abortErrorVariants: ErrorVariant[] = [
  {
    name: '预先取消的 AbortSignal',
    run: () =>
      reportAbortCase('pre-aborted', () =>
        fetch('https://httpbin.org/delay/10', {
          cache: 'no-store',
          signal: AbortSignal.abort(),
        }),
      ),
  },
  { name: '请求途中调用 abort()', run: () => reportAbortCase('in-flight', abortDuringRequest) },
  {
    name: 'AbortSignal.any 组合信号中取消',
    run: () => reportAbortCase('composite', abortFromCompositeSignal),
  },
]
