import type { FC } from 'react'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'
import { useRenderCrash } from './useRenderCrash'

const meta: DemoMeta = {
  key: 'render-depth-3',
  index: '15',
  title: '渲染期异常 L3',
  description: 'Level 3 组件在 render 阶段 throw，componentStack 深度为 3。',
  triggerLabel: '渲染崩溃',
}

export const RenderErrorDepth3Demo: FC = () => {
  const run = useRenderCrash(meta, '渲染期异常：Level 3 组件在 render 阶段抛出')
  return <DemoCard meta={meta} run={run} />
}

RenderErrorDepth3Demo.displayName = 'RenderErrorDepth3Demo'
