# Sentry 错误上报测试台

React 19 + Vite + TypeScript 的前端错误上报冒烟测试站，部署在 GitHub Pages：

**https://sunbridger.github.io/sentry-react-test/**

页面提供 15 个按钮，每类按钮触发一种典型前端错误，用于验证浏览器端到 Sentry SaaS 的上报链路。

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
| 08 | 资源加载失败 | 图片 404，监听 `error` 后手动上报（资源错误不会自动上报） |
| 09 | JSON 解析失败 | `JSON.parse` 非法字符串触发 `SyntaxError`，手动上报 |
| 10 | 自定义业务错误 | `PaymentError extends Error`，带 `cause` 与业务字段，手动上报 |
| 11 | Promise 拒绝非 Error | `Promise.reject(对象)`，由 `unhandledrejection` 自动捕获 |
| 12 | 递归栈溢出 | 无限递归触发 `RangeError`，自动捕获 |
| 13 | DOMException | 非法选择器让 `querySelector` 抛出 `SyntaxError`，自动捕获 |
| 14 | async/await 未捕获 | async 函数在 `await` 后 throw，由 `unhandledrejection` 捕获 |
| 15 | 接口超时 | `AbortController` 1s 超时，上报 `TimeoutError` |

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

## Sourcemap

构建使用 `build.sourcemap: 'hidden'`：生成 `.map` 但不写 `sourceMappingURL` 注释，浏览器不会请求；`@sentry/vite-plugin` 在 `vite build` 结束时上传到 Sentry，上传成功后用 `filesToDeleteAfterUpload` 立即从 `dist/` 删除，Pages 产物中不含 `.map`。

- 插件只在存在 `SENTRY_AUTH_TOKEN` 时启用；本地无 token 构建照常，只是不上传
- `release` 使用 `VITE_RELEASE`（CI 为 commit SHA），必须与 SDK 的 `release` 完全一致
- 上传失败时 map 不会被删除，便于排查

CI 需要仓库 Secret `SENTRY_AUTH_TOKEN`：Sentry → Settings → Auth Tokens 创建 Organization Token（scope `org:ci`），然后：

```bash
gh secret set SENTRY_AUTH_TOKEN --repo Sunbridger/sentry-react-test
```

验证：push 后 Actions 日志出现 sourcemap 上传成功；触发错误后 Sentry Issue 与事件 API（`entries[exception].data.values[].stacktrace.frames`）显示 `src/...` 源码位置，而不是 `assets/index-*.js:1:xxxx`。
