import type { FC } from 'react'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'
import { useRenderCrash } from './useRenderCrash'

const meta: DemoMeta = {
  key: 'react',
  index: '07',
  title: 'React 渲染崩溃',
  description: 'Level 2 组件渲染期 throw，由 ErrorBoundary 捕获并展示兜底 UI。',
  triggerLabel: '崩溃组件',
}

export const ReactCrashDemo: FC = () => {
  const run = useRenderCrash(meta, 'React 渲染异常：组件在渲染阶段抛出')
  return <DemoCard meta={meta} run={run} />
}

ReactCrashDemo.displayName = 'ReactCrashDemo'
