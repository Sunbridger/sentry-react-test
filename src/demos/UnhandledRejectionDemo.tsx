import type { FC } from 'react'
import { triggerUnhandledRejection } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'promise',
  index: '02',
  title: '未捕获 Promise',
  description: 'Promise.reject 后不挂 catch，由 unhandledrejection 自动捕获。',
  triggerLabel: '拒绝 Promise',
}

export const UnhandledRejectionDemo: FC = () => (
  <DemoCard meta={meta} run={triggerUnhandledRejection} />
)

UnhandledRejectionDemo.displayName = 'UnhandledRejectionDemo'
