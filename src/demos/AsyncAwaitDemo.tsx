import type { FC } from 'react'
import { triggerAsyncAwaitError } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'async-await',
  index: '17',
  title: 'async/await 未捕获',
  description: 'async 函数在 await 之后 throw，没有 catch，由 unhandledrejection 捕获。',
  triggerLabel: '异步失败',
}

export const AsyncAwaitDemo: FC = () => (
  <DemoCard meta={meta} run={triggerAsyncAwaitError} />
)

AsyncAwaitDemo.displayName = 'AsyncAwaitDemo'
