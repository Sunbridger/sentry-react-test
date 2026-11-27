import type { FC } from 'react'
import { triggerCaptureMessage } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'capture-message',
  index: '06',
  title: '手动 captureMessage',
  description: '没有异常对象时的消息事件，使用 warning 级别。',
  triggerLabel: '发送消息',
}

export const CaptureMessageDemo: FC = () => (
  <DemoCard meta={meta} run={triggerCaptureMessage} />
)

CaptureMessageDemo.displayName = 'CaptureMessageDemo'
