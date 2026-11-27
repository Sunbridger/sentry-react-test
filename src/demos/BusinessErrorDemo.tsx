import type { FC } from 'react'
import { triggerBusinessError } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'business',
  index: '12',
  title: '自定义业务错误',
  description: 'PaymentError 携带 cause 与错误码，手动上报完整业务上下文。',
  triggerLabel: '支付失败',
}

export const BusinessErrorDemo: FC = () => (
  <DemoCard meta={meta} run={triggerBusinessError} />
)

BusinessErrorDemo.displayName = 'BusinessErrorDemo'
