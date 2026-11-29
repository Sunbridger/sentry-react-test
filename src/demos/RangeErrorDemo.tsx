import type { FC } from 'react'
import { rangeErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'range-error',
  index: '22',
  title: 'RangeError 范围错误',
  description:
    '非法数组长度、toFixed 位数越界、无效日期转 ISO，共 3 种写法。',
  triggerLabel: '触发 RangeError',
}

export const RangeErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={rangeErrorVariants} />
)

RangeErrorDemo.displayName = 'RangeErrorDemo'
