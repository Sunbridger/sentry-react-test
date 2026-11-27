export interface DemoMeta {
  key: string
  index: string
  title: string
  description: string
  triggerLabel: string
}

export type DemoRun = () => string | Promise<string> | void

export type RunDemo = (meta: DemoMeta, run: DemoRun) => void
