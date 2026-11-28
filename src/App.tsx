import { useCallback, useState } from 'react'
import * as Sentry from '@sentry/react'
import { DemoRunnerProvider } from './demos/DemoRunnerProvider'
import { Level1 } from './demos/Levels'
import type { DemoMeta, RunDemo } from './demos/types'
import { SENTRY_DSN, SENTRY_ENVIRONMENT, SENTRY_RELEASE } from './sentry'
import './App.css'

type LogStatus = 'pending' | 'reported' | 'auto'

interface LogEntry {
  id: string
  label: string
  status: LogStatus
  eventId?: string
  at: Date
}

const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

function App() {
  const [logs, setLogs] = useState<LogEntry[]>([])

  const finishLog = useCallback((id: string, eventId: string) => {
    setLogs((previous) =>
      previous.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: eventId ? 'reported' : 'auto',
              eventId: eventId || undefined,
            }
          : entry,
      ),
    )
  }, [])

  const handleRun = useCallback<RunDemo>(
    (meta: DemoMeta, run) => {
      const id = crypto.randomUUID()

      setLogs((previous) => [
        { id, label: meta.title, status: 'pending', at: new Date() },
        ...previous,
      ])

      // 同步异常会继续向上抛给 window.onerror，未捕获 Promise 由浏览器报告。
      let result: string | Promise<string> | void
      try {
        result = run()
      } catch (error) {
        finishLog(id, '')
        throw error
      }

      if (result instanceof Promise) {
        void result
          .then((eventId) => finishLog(id, eventId))
          .catch((error: unknown) => {
            finishLog(id, '')
            Sentry.captureException(error)
          })
        return
      }

      finishLog(id, typeof result === 'string' ? result : '')
    },
    [finishLog],
  )

  return (
    <DemoRunnerProvider run={handleRun}>
      <main className="app">
        <header className="masthead">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Sentry Frontend Smoke Test
          </p>
          <h1>错误上报测试台</h1>
          <p className="lede">
            点击任一按钮触发一类前端错误，然后到 Sentry Issues 确认事件是否到达。
            手动上报的按钮会直接返回 event id，可与 Sentry 中的记录逐条比对。
            演示组件按 Level 1→4 嵌套，渲染期异常可用于对比 componentStack 深度。
          </p>
          <dl className="env">
            <div>
              <dt>environment</dt>
              <dd>{SENTRY_ENVIRONMENT}</dd>
            </div>
            <div>
              <dt>release</dt>
              <dd>{SENTRY_RELEASE.slice(0, 7)}</dd>
            </div>
            <div>
              <dt>project id</dt>
              <dd>{SENTRY_DSN.split('/').pop()}</dd>
            </div>
          </dl>
        </header>

        <Sentry.ErrorBoundary
          beforeCapture={(scope) => {
            scope.setTag('demo', 'react-error-boundary')
            scope.setLevel('error')
          }}
          fallback={({ resetError }) => (
            <section className="crash-panel" role="alert">
              <p className="eyebrow">React ErrorBoundary</p>
              <h2>演示区域已崩溃</h2>
              <p>
                渲染期异常已被 Sentry 捕获并上报。页面其余部分仍然可用。
              </p>
              <button
                className="btn btn-solid"
                type="button"
                onClick={() => resetError()}
              >
                恢复演示区域
              </button>
            </section>
          )}
        >
          <section className="demo-grid" aria-label="错误触发按钮">
            <Level1 />
          </section>
        </Sentry.ErrorBoundary>

        <section className="log" aria-live="polite">
          <div className="log-head">
            <h2>上报记录</h2>
            <span>{logs.length} 条</span>
          </div>

          {logs.length === 0 ? (
            <p className="log-empty">还没有记录。点击上面的按钮开始。</p>
          ) : (
            <ol className="log-list">
              {logs.map((entry) => (
                <li key={entry.id}>
                  <time dateTime={entry.at.toISOString()}>
                    {timeFormatter.format(entry.at)}
                  </time>
                  <div className="log-label">
                    <span>{entry.label}</span>
                    {entry.eventId ? (
                      <code title={entry.eventId}>{entry.eventId}</code>
                    ) : null}
                  </div>
                  <span className={`status status-${entry.status}`}>
                    {entry.status === 'pending'
                      ? '处理中'
                      : entry.status === 'reported'
                        ? '已上报'
                        : '自动捕获'}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <footer className="footer">
          <span>事件会带上 environment / release 标签，便于在 Sentry 中筛选。</span>
          <a
            href="https://9943d340abd6.sentry.io/issues/"
            target="_blank"
            rel="noreferrer"
          >
            打开 Sentry Issues
          </a>
        </footer>
      </main>
    </DemoRunnerProvider>
  )
}

export default App
