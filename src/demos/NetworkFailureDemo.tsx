import type { FC } from 'react'
import { networkFailureVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'network-failure',
  index: '25',
  title: '网络请求失败',
  description:
    '域名无法解析、CORS 拒绝、非 HTTP 协议，最终都以 TypeError: Failed to fetch 呈现。',
  triggerLabel: '触发网络失败',
}

export const NetworkFailureDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={networkFailureVariants} />
)

NetworkFailureDemo.displayName = 'NetworkFailureDemo'
