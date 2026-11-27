import type { FC } from 'react'
import { triggerDomException } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'dom-exception',
  index: '16',
  title: 'DOMException',
  description: '非法 CSS 选择器让 querySelector 抛出 SyntaxError。',
  triggerLabel: '非法查询',
}

export const DomExceptionDemo: FC = () => (
  <DemoCard meta={meta} run={triggerDomException} />
)

DomExceptionDemo.displayName = 'DomExceptionDemo'
