import { useDemoRunner } from './useDemoRunner'
import type { DemoMeta, DemoRun } from './types'

interface DemoCardProps {
  meta: DemoMeta
  run: DemoRun
}

export function DemoCard({ meta, run }: DemoCardProps) {
  const runDemo = useDemoRunner()

  return (
    <article className="demo-card">
      <span className="demo-index">{meta.index}</span>
      <h3>{meta.title}</h3>
      <p>{meta.description}</p>
      <button className="btn" type="button" onClick={() => runDemo(meta, run)}>
        {meta.triggerLabel}
      </button>
    </article>
  )
}
