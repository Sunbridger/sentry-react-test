import type { FC } from 'react'
import { triggerFetch500 } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'fetch',
  index: '08',
  title: '接口 500',
  description: '请求 httpbin 的 500 状态接口，非 2xx 时上报 ApiError。',
  triggerLabel: '请求接口',
}

export const Fetch500Demo: FC = () => <DemoCard meta={meta} run={triggerFetch500} />

Fetch500Demo.displayName = 'Fetch500Demo'
