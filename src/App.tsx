import { useCallback, useState } from 'react'
import * as Sentry from '@sentry/react'
import {
  triggerCaptureException,
  triggerCaptureMessage,
  triggerFetch500,
  triggerSyncError,
  triggerTimeoutError,
  triggerUnhandledRejection,
} from './errors'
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

interface Demo {
  key: string
  index: string
  title: string
  description: string
  triggerLabel: string
  mode: 'auto' | 'manual' | 'react'
  run: () => string | Promise<string>
}

const DEMOS: Demo[] = [
  {
    key: 'sync',
    index: '01',
    title: '同步 JS 异常',
    description: '按钮点击回调里直接 throw，由 window.onerror 自动捕获。',
    triggerLabel: '抛出异常',
    mode: 'auto',
    run: () => triggerSyncError(),
  },
  {
    key: 'promise',
    index: '02',
    title: '未捕获 Promise',
    description: 'Promise.reject 后不挂 catch，由 unhandledrejection 自动捕获。',
    triggerLabel: '拒绝 Promise',
    mode: 'auto',
    run: () => {
      triggerUnhandledRejection()
      return ''
    },
  },
  {
    key: 'timeout',
    index: '03',
    title: '异步回调异常',
    description: 'setTimeout 回调内 throw，堆栈中断在定时器调用处。',
    triggerLabel: '延迟抛出',
    mode: 'auto',
    run: () => {
      triggerTimeoutError()
      return ''
    },
  },
  {
    key: 'capture-exception',
    index: '04',
    title: '手动 captureException',
    description: 'catch 到异常后手动上报，附带 tags、extra 与业务上下文。',
    triggerLabel: '上报异常',
    mode: 'manual',
    run: () => triggerCaptureException(),
  },
  {
    key: 'capture-message',
    index: '05',
    title: '手动 captureMessage',
    description: '没有异常对象时的消息事件，使用 warning 级别。',
    triggerLabel: '发送消息',
    mode: 'manual',
    run: () => triggerCaptureMessage(),
  },
  {
    key: 'react',
    index: '06',
    title: 'React 渲染崩溃',
    description: '组件渲染期 throw，由 Sentry ErrorBoundary 捕获并展示兜底 UI。',
    triggerLabel: '崩溃组件',
    mode: 'react',
    run: () => '',
  },
  {
    key: 'fetch',
    index: '07',
    title: '接口 500',
    description: '请求 httpbin 的 500 状态接口，非 2xx 时上报 ApiError。',
    triggerLabel: '请求接口',
    mode: 'manual',
    run: () => triggerFetch500(),
  },
]

function CrashBomb(): never {
  throw new Error('React 渲染异常：组件在渲染阶段抛出')
}

const timeFormatter = new Intl.DateTimeFormat('zh-CN', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

function App() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [crash, setCrash] = useState(false)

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

  const handleRun = useCallback(
    (demo: Demo) => {
      const id = crypto.randomUUID()

      setLogs((previous) => [
        { id, label: demo.title, status: 'pending', at: new Date() },
        ...previous,
      ])

      if (demo.mode === 'react') {
        finishLog(id, '')
        setCrash(true)
        return
      }

      // 同步异常会继续向上抛给 window.onerror，未捕获 Promise 由浏览器报告。
      let result: string | Promise<string>
      try {
        result = demo.run()
      } catch (error) {
        finishLog(id, '')
        throw error
      }

      if (typeof result === 'string') {
        finishLog(id, result)
        return
      }

      void result.then((eventId) => finishLog(id, eventId))
    },
    [finishLog],
  )

  return (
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
              onClick={() => {
                setCrash(false)
                resetError()
              }}
            >
              恢复演示区域
            </button>
          </section>
        )}
      >
        {crash ? (
          <CrashBomb />
        ) : (
          <section className="demo-grid" aria-label="错误触发按钮">
            {DEMOS.map((demo) => (
              <article className="demo-card" key={demo.key}>
                <span className="demo-index">{demo.index}</span>
                <h3>{demo.title}</h3>
                <p>{demo.description}</p>
                <button
                  className="btn"
                  type="button"
                  onClick={() => handleRun(demo)}
                >
                  {demo.triggerLabel}
                </button>
              </article>
            ))}
          </section>
        )}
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
  )
}

export default App
