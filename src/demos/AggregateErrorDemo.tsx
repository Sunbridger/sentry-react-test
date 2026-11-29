import type { FC } from 'react'
import { aggregateErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'aggregate-error',
  index: '24',
  title: 'AggregateError 聚合错误',
  description:
    'Promise.any 全部拒绝、同步手动 throw、async 函数 await 后抛出，共 3 种写法。',
  triggerLabel: '触发 AggregateError',
}

export const AggregateErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={aggregateErrorVariants} />
)

AggregateErrorDemo.displayName = 'AggregateErrorDemo'
