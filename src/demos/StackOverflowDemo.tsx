import type { FC } from 'react'
import { triggerStackOverflow } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'stack-overflow',
  index: '14',
  title: '递归栈溢出',
  description:
    '无限递归触发 RangeError: Maximum call stack size exceeded。预期错误：页面会短暂无响应，每次点击新增一条独立 issue。',
  triggerLabel: '递归溢出',
}

export const StackOverflowDemo: FC = () => (
  <DemoCard meta={meta} run={triggerStackOverflow} />
)

StackOverflowDemo.displayName = 'StackOverflowDemo'
