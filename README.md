# Sentry 错误上报测试台

React 19 + Vite + TypeScript 的前端错误上报冒烟测试站，部署在 GitHub Pages：

**https://sunbridger.github.io/sentry-react-test/**

页面提供 32 个按钮，每类按钮触发一种典型前端错误，用于验证浏览器端到 Sentry SaaS 的上报链路。其中 20–29 号每张卡片内置多种真实写法，连续点击可在同一错误类型的不同代码位置之间轮换；30–32 号是跨文件、跨状态的复杂排查场景，每次点击会按脚本走完整个故障链路，并上报一条带状态快照的事件。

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

> 预期错误：14 号「递归溢出」的 `RangeError: Maximum call stack size exceeded` 是刻意演示项，用于验证 Sentry 能自动捕获浏览器原生栈溢出，**不做代码修复**（`recurse` 无 base case 是该演示的前提）。点击后页面会短暂无响应；受上面的唯一指纹影响，每次点击会新增一条独立 issue。Sentry 侧将该 issue 标记为预期/测试产物，并在项目入站过滤中忽略仅限本项目的同 message 事件，事件数据仍可在「Ignored / All events」中查到，不属于线上故障。

## 错误类型

| # | 按钮 | 上报方式 |
| --- | --- | --- |
| 01 | 同步 JS 异常 | `window.onerror` 自动捕获 |
| 02 | 未捕获 Promise | `unhandledrejection` 自动捕获 |
| 03 | 异步回调异常 | `setTimeout` 内 throw，自动捕获 |
| 04 | 手动 captureException | 带 tags / extra / 业务上下文 |
| 05 | 渲染期异常 L1 | Level 1 组件 render 期 throw，`componentStack` 从本层开始 |
| 06 | 手动 captureMessage | warning 级别消息事件 |
| 07 | React 渲染崩溃 | Level 2 组件渲染期 throw，`Sentry.ErrorBoundary` 捕获，可恢复 |
| 08 | 接口 500 | 请求 `httpbin.org/status/500`，非 2xx 上报 `ApiError` |
| 09 | 资源加载失败 | 图片 404，监听 `error` 后手动上报（资源错误不会自动上报） |
| 10 | 渲染期异常 L2 | Level 2 组件 render 期 throw，`componentStack` 比 L1 多一层 |
| 11 | JSON 解析失败 | `JSON.parse` 非法字符串触发 `SyntaxError`，手动上报 |
| 12 | 自定义业务错误 | `PaymentError extends Error`，带 `cause` 与业务字段，手动上报 |
| 13 | Promise 拒绝非 Error | `Promise.reject(对象)`，由 `unhandledrejection` 自动捕获 |
| 14 | 递归栈溢出 | 无限递归触发 `RangeError`，自动捕获；**预期错误**，详见「错误类型」上方说明 |
| 15 | 渲染期异常 L3 | Level 3 组件 render 期 throw，`componentStack` 深度为 3 |
| 16 | DOMException | 非法选择器让 `querySelector` 抛出 `SyntaxError`，自动捕获 |
| 17 | async/await 未捕获 | async 函数在 `await` 后 throw，由 `unhandledrejection` 捕获 |
| 18 | 接口超时 | `AbortController` 1s 超时，上报 `TimeoutError` |
| 19 | 渲染期异常 L4 | Level 4 组件 render 期 throw，`componentStack` 深度最深 |
| 20 | TypeError 类型错误 | 调用缺失方法 / 解构 null / 读取 null 下标 / 循环引用序列化，4 种写法轮换 |
| 21 | ReferenceError 引用错误 | 未注入全局变量 / const TDZ / `super()` 前访问 `this`，3 种写法轮换 |
| 22 | RangeError 范围错误 | `new Array(-1)` / `toFixed(101)` / Invalid Date 转 ISO，3 种写法轮换 |
| 23 | URIError 编解码错误 | 非法转义 / 孤立百分号 / 孤立代理项编码，3 种写法轮换 |
| 24 | AggregateError 聚合错误 | `Promise.any` 全部拒绝 / 同步 throw / await 后 throw，3 种写法轮换 |
| 25 | 网络请求失败 | DNS 无法解析 / CORS 拒绝 / 非 HTTP 协议，均呈现为 `TypeError: Failed to fetch` |
| 26 | DataCloneError 克隆失败 | `postMessage` / `history.pushState` / `structuredClone` 传入函数，3 种写法轮换 |
| 27 | QuotaExceededError 配额耗尽 | `localStorage` / `sessionStorage` 写满后继续写入，2 种写法轮换 |
| 28 | Worker 运行时错误 | Blob Worker 内 throw / Worker 内 ReferenceError / 脚本 404，3 种写法轮换 |
| 29 | AbortError 主动取消 | 预取消信号 / 请求途中 abort / `AbortSignal.any` 组合信号中取消，3 种写法轮换 |
| 30 | 结算报价竞态 | 慢请求晚到覆盖新报价，提交时读取已失效优惠明细；事件带 cart / quote / request 快照 |
| 31 | 登出后缓存污染 | 心跳精简资料覆盖完整资料 + 登出不清缓存；切换账号后权限校验崩溃，事件带缓存形状与会话世代 |
| 32 | 上传重复提交 | 双击让两个异步回调按下标操作同一队列；后一次回写越界，前一次误标其他任务 |

20–29 号每张卡片会显示当前是第几种写法，点击后立即触发并自动切到下一种；上报记录标题会带上「第几种 / 总种数 + 写法名」，便于在 Sentry 中对照不同的 JS 堆栈。

30–32 号的代码拆在 `src/scenarios/` 下的多个文件里，按钮只负责触发整条脚本；事件 `extra` 带完整状态快照，`breadcrumbs` 记录状态迁移顺序，便于在 Sentry 中还原故障链路。

## 组件层级

每个错误类型是一个独立组件，位于 `src/demos/`；它们按四层真实组件树嵌套（`src/demos/Levels.tsx`）：

```
App
└─ Level1 (01–05)
   └─ Level2 (06–10)
      └─ Level3 (11–15)
         └─ Level4 (16–32)
```

层级 wrapper 使用 Fragment，不产生额外 DOM，页面网格布局不变。05/07/10/15/19 是渲染期异常，点击后组件在 render 阶段 throw，可在 Sentry 事件的 `componentStack` 中对比不同层级的祖先链深度。事件回调类错误（如 01、03、11）的 JS 堆栈不含 React 组件层级，只有发生位置的文件差异。20–32 不是渲染期异常，统一放在 Level4 末尾，仅用于保持按钮编号顺序；它们的堆栈差异来自触发写法或故障链路本身，与组件层级无关。

## 复杂场景与排查提示

### 30 结算报价竞态

- **根因**：慢请求返回后没有校验 `requestKey`，直接把旧报价写入状态；购物车随后又应用了优惠券并切换到顺丰，导致报价与购物车脱节。
- **排查线索**：`extra.requestOrder` 中请求的完成顺序与发起顺序相反；`mismatches.coupon / shipping` 为 `true`；`quote.breakdown.discount` 为 `null` 而 `cart.coupon` 仍存在。
- **可选改造**：为每次请求生成序号或 `AbortController`，落地前丢弃过期响应；以购物车快照为 key 做缓存（如 React Query 的 queryKey）；在写入前校验 `quote.requestKey` 与最新请求一致；用 reducer 把 `cart / quote / request` 收敛成带状态机的单一状态。

### 31 登出后缓存污染

- **根因**：在线心跳只写 `userId / name / lastSeen`，却整体覆盖了完整资料；登出没有清缓存；权限校验又回退到任意最近缓存，并用类型断言掩盖了缺失的 `permissions`。
- **排查线索**：`extra.cacheShape` 只有 `userId / name / lastSeen`；`mismatch.cacheOwner` 与 `sessionUser` 不同；`generationJump` 说明期间发生过账号切换。
- **可选改造**：登出时清空缓存；缓存键使用 `userId + session.generation`；心跳单独存放 presence，不覆盖完整 profile；把缓存值建模为 `FullProfile | ProfilePresence` 并用类型守卫读取；权限 gate 在资料未就绪时返回 loading，而不是回退到其他用户的缓存。

### 32 上传重复提交

- **根因**：提交入口没有幂等保护；任务按下标定位；两个并发提交拿到同一个下标，完成后又按下标 `splice` 和回写，前一次误标后续任务，后一次读到 `undefined`。
- **排查线索**：`extra.submits` 为 2、`activePollers` 异常归零；`tasks` 为空但上传只完成一次；`breadcrumbs` 中两次提交携带相同的 `index` 和 `taskId`。
- **可选改造**：提交按钮加 `isSubmitting` 锁或禁用态；任务用 `id` 查找和更新，移除按下标 `splice`；队列改为 `Map<id, task>` 或不可变更新；只允许一个 poller 运行；用 `useReducer` 让状态迁移可追踪。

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
