import type { FC } from 'react'
import { triggerNonErrorRejection } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'non-error-rejection',
  index: '13',
  title: 'Promise 拒绝非 Error',
  description: 'Promise.reject 的 reason 是普通对象，由 unhandledrejection 自动捕获。',
  triggerLabel: '拒绝对象',
}

export const NonErrorRejectionDemo: FC = () => (
  <DemoCard meta={meta} run={triggerNonErrorRejection} />
)

NonErrorRejectionDemo.displayName = 'NonErrorRejectionDemo'
