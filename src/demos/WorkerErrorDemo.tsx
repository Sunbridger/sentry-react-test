import type { FC } from 'react'
import { workerErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'worker-error',
  index: '28',
  title: 'Worker 运行时错误',
  description:
    'Blob Worker 内 throw、Worker 内 ReferenceError、Worker 脚本 404，共 3 种写法。',
  triggerLabel: '触发 Worker 错误',
}

export const WorkerErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={workerErrorVariants} />
)

WorkerErrorDemo.displayName = 'WorkerErrorDemo'
