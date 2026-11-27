# Sentry 错误上报测试台

React 19 + Vite + TypeScript 的前端错误上报冒烟测试站，部署在 GitHub Pages：

**https://sunbridger.github.io/sentry-react-test/**

页面提供 7 个按钮，每类按钮触发一种典型前端错误，用于验证浏览器端到 Sentry SaaS 的上报链路。

## Sentry 关联

| 项 | 值 |
| --- | --- |
| Organization | `9943d340abd6`（https://9943d340abd6.sentry.io） |
| Project ID | `4512503672864848` |
| DSN | 见 `src/sentry.ts` 的 `SENTRY_DSN` |
| Issues | https://9943d340abd6.sentry.io/issues/?project=4512503672864848 |

前端 SDK 只需要 DSN 即可上报，**不需要登录 Sentry**。DSN 属于公开信息，会随前端产物一起发布；如果 DSN 泄露或轮换，在 Sentry「Project Settings → Client Keys (DSN)」重新复制并替换 `src/sentry.ts` 即可。

事件标签：

- `environment`：`github-pages`（线上）/ `local`（本地开发）
- `release`：GitHub Actions 构建时注入的 commit SHA，本地为 `local`
- `app`：`sentry-react-test`

验证方法：打开线上页面 → 点击按钮 → 回到 Sentry Issues，按 `environment:github-pages` 筛选，确认事件与页面显示的 event id 一致。

> 测试站专用：`beforeSend` 会给每个事件追加唯一指纹，并关闭客户端 `Dedupe` 集成，**每次点击都会生成独立 issue**，便于逐条核对上报。生产项目不要照搬这个配置，否则同类错误无法聚合。

## 错误类型

| # | 按钮 | 上报方式 |
| --- | --- | --- |
| 01 | 同步 JS 异常 | `window.onerror` 自动捕获 |
| 02 | 未捕获 Promise | `unhandledrejection` 自动捕获 |
| 03 | 异步回调异常 | `setTimeout` 内 throw，自动捕获 |
| 04 | 手动 captureException | 带 tags / extra / 业务上下文 |
| 05 | 手动 captureMessage | warning 级别消息事件 |
| 06 | React 渲染崩溃 | `Sentry.ErrorBoundary` 捕获，可恢复 |
| 07 | 接口 500 | 请求 `httpbin.org/status/500`，非 2xx 上报 `ApiError` |

## 本地开发

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 类型检查 + 产物构建到 dist/
npm run lint
```

本地环境在 Sentry 中记为 `environment: local`。

## 部署

`.github/workflows/deploy.yml`：push 到 `main` 或手动 `workflow_dispatch` 时，Node 22 构建并发布到 GitHub Pages（Pages Source 必须设为 **GitHub Actions**）。构建时把 `VITE_RELEASE` 设为 commit SHA。

首次部署前需要：

```bash
gh api -X POST repos/Sunbridger/sentry-react-test/pages \
  -f build_type=workflow
```

## 可选增强

当前未上传 sourcemap，线上堆栈显示的是压缩后的行列号。若需要还原源码，可接入 `@sentry/vite-plugin`：在 GitHub Secrets 配置 `SENTRY_AUTH_TOKEN`，构建时设置 `SENTRY_AUTH_TOKEN` / `SENTRY_ORG` / `SENTRY_PROJECT` 环境变量，并让插件上传 sourcemap。
