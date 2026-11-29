import type { FC } from 'react'
import { abortErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'abort-error',
  index: '29',
  title: 'AbortError 主动取消',
  description:
    '预先取消的信号、请求途中 abort、AbortSignal.any 组合信号中取消，共 3 种写法。',
  triggerLabel: '触发 AbortError',
}

export const AbortErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={abortErrorVariants} />
)

AbortErrorDemo.displayName = 'AbortErrorDemo'
