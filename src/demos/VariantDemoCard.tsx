import { useState } from 'react'
import type { ErrorVariant } from '../errorVariants'
import type { DemoMeta } from './types'
import { useDemoRunner } from './useDemoRunner'

interface VariantDemoCardProps {
  meta: DemoMeta
  variants: ErrorVariant[]
}

/**
 * 一张卡片承载同一错误类型的多种写法：每次点击触发当前写法，
 * 并自动轮换到下一种。上报日志会带上「第几种 / 写法名」。
 */
export function VariantDemoCard({ meta, variants }: VariantDemoCardProps) {
  const runDemo = useDemoRunner()
  const [cursor, setCursor] = useState(0)
  const current = variants[cursor]

  const handleClick = () => {
    const label = `${meta.title} · ${cursor + 1}/${variants.length} ${current.name}`

    try {
      runDemo({ ...meta, title: label }, current.run)
    } finally {
      // 同步异常会中断事件回调，finally 保证轮换仍然生效
      setCursor((previous) => (previous + 1) % variants.length)
    }
  }

  return (
    <article className="demo-card">
      <span className="demo-index">{meta.index}</span>
      <h3>{meta.title}</h3>
      <p>{meta.description}</p>
      <div className="demo-variant">
        <span>
          写法 {cursor + 1}/{variants.length} · {current.name}
        </span>
        <small>每次点击自动轮换下一种写法</small>
      </div>
      <button className="btn" type="button" onClick={handleClick}>
        {meta.triggerLabel}
      </button>
    </article>
  )
}
