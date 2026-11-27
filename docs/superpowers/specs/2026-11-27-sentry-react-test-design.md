# Sentry 前端错误上报测试站 设计

日期：2026-11-27
状态：待批准

## 意图

验证「浏览器前端 → Sentry SaaS」的错误上报链路是否通畅。页面上提供多个按钮，每类按钮触发一种典型前端错误，便于观察 Sentry 中不同错误类型的表现（分组、堆栈、面包屑、标签）。

## 目标

- React 19 + Vite 8 + TypeScript，独立目录 `sentry-react-test`
- 一组按钮，覆盖 7 类错误：
  1. 同步 JS 异常（`throw new Error`）
  2. 未捕获 Promise rejection（`Promise.reject`）
  3. `setTimeout` 回调内异常（异步堆栈）
  4. 手动 `Sentry.captureException`（带 tags + extra 上下文）
  5. `Sentry.captureMessage`（warning 级别消息事件）
  6. React 渲染崩溃（组件抛错，由 `Sentry.ErrorBoundary` 捕获并提供「重置」）
  7. fetch 接口 500（请求 `https://httpbin.org/status/500`，非 2xx 时上报 `ApiError`）
- 页面显示最近一次上报的 event id，便于回 Sentry 核对
- push 到 `main` 由 GitHub Actions 构建并发布 GitHub Pages
- Sentry release 使用 commit SHA，environment 区分 production/local

## 非目标

- 不做真实后端
- 不接入 Performance/Tracing、Session Replay、Feedback Widget
- 不上传 sourcemap（后续已接入，见 `2026-11-27-sourcemap-upload-design.md`）
- 不做 Sentry 登录态集成（前端 SDK 用 DSN 即可，无需 OAuth）

## 约束

- 仓库：`Sunbridger/sentry-react-test`，公开（Pages 免费）
- Pages Source 设为 GitHub Actions，`base: "./"` 兼容子路径
- DSN 属于公开信息，直接写入前端配置，不进 GitHub Secrets：
  `https://75c25f1943ff8825a9410f48bf269c41@o4512503620435968.ingest.de.sentry.io/4512503672864848`
- Sentry org：`9943d340abd6`，项目 id `4512503672864848`（用户已在 Sentry 建好对应 React 项目）

## 方案选择

- **脚手架**：A 手写最小模板；B `create-vite` React-TS 模板后裁剪。选 B，配置与社区一致，升级成本低。
- **Sentry SDK**：`@sentry/react`（当前 11.x），仅启用错误捕获（默认集成），关闭 tracing/replay。
- **错误边界**：使用 `Sentry.ErrorBoundary` 包住应用主体，崩溃后可重置，不白屏。
- **CI**：沿用现有 `github-page-jianli` 的 `deploy-pages` 工作流模式，额外注入 `VITE_RELEASE`。

## 实现要点

- `src/sentry.ts`：`Sentry.init({ dsn, environment, release, sendDefaultPii: false })`
- `src/errors/*`：7 个触发函数，集中管理，便于后续扩展
- UI：按钮网格 + 上报日志面板（显示类型、event id、时间），无第三方 UI 库
- `vite.config.ts`：`base: "./"`
- `.github/workflows/deploy.yml`：Node 22、`npm ci`、`npm run build`、`upload-pages-artifact` + `deploy-pages`，`VITE_RELEASE=${{ github.sha }}`
- README：Sentry 项目关联说明、DSN 位置、如何在 Issues 中筛选本环境事件

## 验收

- 本地 `npm run build` 通过
- 每个按钮都能在 Sentry Issues 中产生对应事件，event id 与页面显示一致
- GitHub Pages 地址可访问，push `main` 自动更新
