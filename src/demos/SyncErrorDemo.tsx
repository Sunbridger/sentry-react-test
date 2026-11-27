import type { FC } from 'react'
import { triggerSyncError } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'sync',
  index: '01',
  title: '同步 JS 异常',
  description: '按钮点击回调里直接 throw，由 window.onerror 自动捕获。',
  triggerLabel: '抛出异常',
}

export const SyncErrorDemo: FC = () => <DemoCard meta={meta} run={triggerSyncError} />

SyncErrorDemo.displayName = 'SyncErrorDemo'
