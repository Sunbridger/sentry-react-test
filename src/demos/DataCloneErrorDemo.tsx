import type { FC } from 'react'
import { dataCloneErrorVariants } from '../errorVariants'
import type { DemoMeta } from './types'
import { VariantDemoCard } from './VariantDemoCard'

const meta: DemoMeta = {
  key: 'data-clone-error',
  index: '26',
  title: 'DataCloneError 克隆失败',
  description:
    'postMessage、history.pushState、structuredClone 传入函数，共 3 种写法。',
  triggerLabel: '触发 DataCloneError',
}

export const DataCloneErrorDemo: FC = () => (
  <VariantDemoCard meta={meta} variants={dataCloneErrorVariants} />
)

DataCloneErrorDemo.displayName = 'DataCloneErrorDemo'
