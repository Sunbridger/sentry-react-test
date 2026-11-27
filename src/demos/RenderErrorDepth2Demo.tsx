import type { FC } from 'react'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'
import { useRenderCrash } from './useRenderCrash'

const meta: DemoMeta = {
  key: 'render-depth-2',
  index: '10',
  title: '渲染期异常 L2',
  description: 'Level 2 组件在 render 阶段 throw，componentStack 比 L1 多一层。',
  triggerLabel: '渲染崩溃',
}

export const RenderErrorDepth2Demo: FC = () => {
  const run = useRenderCrash(meta, '渲染期异常：Level 2 组件在 render 阶段抛出')
  return <DemoCard meta={meta} run={run} />
}

RenderErrorDepth2Demo.displayName = 'RenderErrorDepth2Demo'
