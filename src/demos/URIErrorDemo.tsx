import type { FC } from 'react'
import { uriErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'uri-error',
  index: '23',
  title: 'URIError 编解码错误',
  description:
    '非法百分号转义、孤立百分号、孤立代理项编码，共 3 种写法。',
  triggerLabel: '触发 URIError',
}

export const URIErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={uriErrorVariants} />
)

URIErrorDemo.displayName = 'URIErrorDemo'
