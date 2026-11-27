import type { ReactNode } from 'react'
import { DemoRunnerContext } from './DemoRunnerContext'
import type { RunDemo } from './types'

interface DemoRunnerProviderProps {
  run: RunDemo
  children: ReactNode
}

export function DemoRunnerProvider({ run, children }: DemoRunnerProviderProps) {
  return <DemoRunnerContext.Provider value={run}>{children}</DemoRunnerContext.Provider>
}
