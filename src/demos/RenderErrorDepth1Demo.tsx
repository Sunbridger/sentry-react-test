import type { FC } from 'react'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'
import { useRenderCrash } from './useRenderCrash'

const meta: DemoMeta = {
  key: 'render-depth-1',
  index: '05',
  title: '渲染期异常 L1',
  description: 'Level 1 组件在 render 阶段 throw，componentStack 从本层开始。',
  triggerLabel: '渲染崩溃',
}

export const RenderErrorDepth1Demo: FC = () => {
  const run = useRenderCrash(meta, '渲染期异常：Level 1 组件在 render 阶段抛出')
  return <DemoCard meta={meta} run={run} />
}

RenderErrorDepth1Demo.displayName = 'RenderErrorDepth1Demo'
