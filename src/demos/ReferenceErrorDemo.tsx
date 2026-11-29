import type { FC } from 'react'
import { referenceErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'reference-error',
  index: '21',
  title: 'ReferenceError 引用错误',
  description:
    '未注入的全局变量、const 暂时性死区、super() 之前访问 this，共 3 种写法。',
  triggerLabel: '触发 ReferenceError',
}

export const ReferenceErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={referenceErrorVariants} />
)

ReferenceErrorDemo.displayName = 'ReferenceErrorDemo'
