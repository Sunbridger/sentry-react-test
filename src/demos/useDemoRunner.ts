import { useContext } from 'react'
import { DemoRunnerContext } from './DemoRunnerContext'
import type { RunDemo } from './types'

export function useDemoRunner(): RunDemo {
  const run = useContext(DemoRunnerContext)
  if (!run) {
    throw new Error('useDemoRunner 必须在 DemoRunnerProvider 内使用')
  }
  return run
}
