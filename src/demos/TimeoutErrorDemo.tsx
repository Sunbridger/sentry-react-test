import type { FC } from 'react'
import { triggerTimeoutError } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'timeout',
  index: '03',
  title: '异步回调异常',
  description: 'setTimeout 回调内 throw，堆栈中断在定时器调用处。',
  triggerLabel: '延迟抛出',
}

export const TimeoutErrorDemo: FC = () => <DemoCard meta={meta} run={triggerTimeoutError} />

TimeoutErrorDemo.displayName = 'TimeoutErrorDemo'
