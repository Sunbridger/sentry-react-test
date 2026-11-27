import type { FC } from 'react'
import { triggerStackOverflow } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'stack-overflow',
  index: '14',
  title: '递归栈溢出',
  description: '无限递归触发 RangeError: Maximum call stack size exceeded。',
  triggerLabel: '递归溢出',
}

export const StackOverflowDemo: FC = () => (
  <DemoCard meta={meta} run={triggerStackOverflow} />
)

StackOverflowDemo.displayName = 'StackOverflowDemo'
