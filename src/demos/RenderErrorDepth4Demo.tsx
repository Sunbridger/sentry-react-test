import type { FC } from 'react'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'
import { useRenderCrash } from './useRenderCrash'

const meta: DemoMeta = {
  key: 'render-depth-4',
  index: '19',
  title: '渲染期异常 L4',
  description: 'Level 4 组件在 render 阶段 throw，componentStack 深度最深。',
  triggerLabel: '渲染崩溃',
}

export const RenderErrorDepth4Demo: FC = () => {
  const run = useRenderCrash(meta, '渲染期异常：Level 4 组件在 render 阶段抛出')
  return <DemoCard meta={meta} run={run} />
}

RenderErrorDepth4Demo.displayName = 'RenderErrorDepth4Demo'
