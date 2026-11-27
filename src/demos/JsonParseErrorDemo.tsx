import type { FC } from 'react'
import { triggerJsonParseError } from '../errors'
import { DemoCard } from './DemoCard'
import type { DemoMeta } from './types'

const meta: DemoMeta = {
  key: 'json-parse',
  index: '11',
  title: 'JSON 解析失败',
  description: 'JSON.parse 非法字符串触发 SyntaxError，catch 后手动上报。',
  triggerLabel: '解析 JSON',
}

export const JsonParseErrorDemo: FC = () => (
  <DemoCard meta={meta} run={triggerJsonParseError} />
)

JsonParseErrorDemo.displayName = 'JsonParseErrorDemo'
