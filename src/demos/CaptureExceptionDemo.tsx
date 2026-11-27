import type { FC } from 'react'
import { triggerCaptureException } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'capture-exception',
  index: '04',
  title: '手动 captureException',
  description: 'catch 到异常后手动上报，附带 tags、extra 与业务上下文。',
  triggerLabel: '上报异常',
}

export const CaptureExceptionDemo: FC = () => (
  <DemoCard meta={meta} run={triggerCaptureException} />
)

CaptureExceptionDemo.displayName = 'CaptureExceptionDemo'
