import type { FC } from 'react'
import { triggerResourceError } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'resource',
  index: '09',
  title: '资源加载失败',
  description: '图片返回 404，监听 error 事件后手动上报；资源错误不会自动上报。',
  triggerLabel: '加载图片',
}

export const ResourceErrorDemo: FC = () => (
  <DemoCard meta={meta} run={triggerResourceError} />
)

ResourceErrorDemo.displayName = 'ResourceErrorDemo'
