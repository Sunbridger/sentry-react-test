import type { FC } from 'react'
import { runUploadDoubleSubmitScenario } from '../scenarios/upload/uploadFlow'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'upload-double-submit',
  index: '32',
  title: '上传重复提交',
  description:
    '快速双击提交让两个异步回调按同一旧下标操作队列，后一次回写越界，前一次还会误标其他任务。涉及 2 个文件。',
  triggerLabel: '运行复现',
}

export const UploadDoubleSubmitDemo: FC = () => (
  <DemoCard meta={meta} run={runUploadDoubleSubmitScenario} />
)

UploadDoubleSubmitDemo.displayName = 'UploadDoubleSubmitDemo'
