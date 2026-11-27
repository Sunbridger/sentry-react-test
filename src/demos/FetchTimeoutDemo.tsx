import type { FC } from 'react'
import { triggerFetchTimeout } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'fetch-timeout',
  index: '18',
  title: '接口超时',
  description: 'AbortController 1s 超时中断 httpbin 的 10s 延迟接口，上报 TimeoutError。',
  triggerLabel: '请求超时',
}

export const FetchTimeoutDemo: FC = () => (
  <DemoCard meta={meta} run={triggerFetchTimeout} />
)

FetchTimeoutDemo.displayName = 'FetchTimeoutDemo'
