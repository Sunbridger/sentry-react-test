import type { FC } from 'react'
import { quotaExceededVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'quota-exceeded-error',
  index: '27',
  title: 'QuotaExceededError 配额耗尽',
  description:
    'localStorage / sessionStorage 写满后继续写入，共 2 种写法；写入的分片会立即清理。',
  triggerLabel: '触发配额错误',
}

export const QuotaExceededErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={quotaExceededVariants} />
)

QuotaExceededErrorDemo.displayName = 'QuotaExceededErrorDemo'
