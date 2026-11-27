import { createContext } from 'react'
import type { RunDemo } from './types'

export const DemoRunnerContext = createContext<RunDemo | null>(null)
