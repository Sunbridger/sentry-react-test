import { useState } from 'react'
import { useDemoRunner } from './useDemoRunner'
import type { DemoMeta } from './types'

/**
 * 点击后把组件本身切到渲染期 throw 的状态。
 * 异常会在下一次 render 中抛出，由最近的 ErrorBoundary 捕获，
 * componentStack 的深度取决于组件在树中的位置。
 */
export function useRenderCrash(meta: DemoMeta, message: string): () => void {
  const [armed, setArmed] = useState(false)
  const runDemo = useDemoRunner()

  if (armed) {
    throw new Error(message)
  }

  return () => runDemo(meta, () => setArmed(true))
}
