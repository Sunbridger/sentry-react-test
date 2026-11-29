import type { FC } from 'react'
import { runProfileCacheScenario } from '../scenarios/profile/profileFlow'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'profile-cache-pollution',
  index: '31',
  title: '登出后缓存污染',
  description:
    '心跳用精简资料覆盖完整资料，登出又不清缓存，切换账号后权限校验读到上一用户的残缺缓存。涉及 4 个文件。',
  triggerLabel: '运行复现',
}

export const ProfileCacheDemo: FC = () => (
  <DemoCard meta={meta} run={runProfileCacheScenario} />
)

ProfileCacheDemo.displayName = 'ProfileCacheDemo'
