import type { FC } from 'react'
import { typeErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'type-error',
  index: '20',
  title: 'TypeError 类型错误',
  description:
    '调用不存在的方法、解构 null、读取 null 下标、序列化循环引用，共 4 种写法。',
  triggerLabel: '触发 TypeError',
}

export const TypeErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={typeErrorVariants} />
)

TypeErrorDemo.displayName = 'TypeErrorDemo'
