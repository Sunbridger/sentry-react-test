# Sourcemap 上传设计

日期：2026-11-27
状态：已实施

## 意图

让 Sentry 中线上错误的堆栈还原到源码位置，同时不把 `.map` 暴露在 GitHub Pages 产物里。

## 目标

- 构建生成 sourcemap，但不写 `sourceMappingURL` 注释
- CI 构建时上传到 Sentry，上传成功后删除 `dist/**/*.map`
- 上传所用 `release` 与前端 SDK 的 `release` 完全一致
- 本地无 token 时构建照常通过

## 非目标

- 不公开分发 sourcemap
- 不引入 Sentry CLI 手动上传流程
- 不改动现有错误触发逻辑

## 方案选择

- 生成方式：`sourcemap: true` 会让浏览器可下载源码；把 map 打进 Pages 产物等于公开源码。选 `'hidden'`。
- 上传方式：手写 CLI 脚本需要自己维护 release 映射，选 `@sentry/vite-plugin`（v11），在 `writeBundle` 阶段上传。
- 清理方式：随产物发布后用脚本删不可行（Pages 已发布）。选插件的 `sourcemaps.filesToDeleteAfterUpload`，仅在上传成功后删除。
- token：只有存在 `SENTRY_AUTH_TOKEN` 时才启用插件，避免本地/无 Secret 环境构建失败。

## 实现要点

- `vite.config.ts`：`build.sourcemap: 'hidden'`；插件参数 `org: '9943d340abd6'`、`project: '4512503672864848'`、`release: { name: VITE_RELEASE ?? 'local' }`、`sourcemaps.filesToDeleteAfterUpload: ['./dist/**/*.map']`、`telemetry: false`
- `.github/workflows/deploy.yml`：Build 步骤注入 `SENTRY_AUTH_TOKEN: ${{ secrets.SENTRY_AUTH_TOKEN }}`，`VITE_RELEASE` 仍为 `github.sha`
- 仓库 Secret `SENTRY_AUTH_TOKEN` 已设置（Organization Auth Token，scope `org:ci`）

## 验收

- 无 token 构建：`dist/assets/*.js.map` 生成，bundle 内无 `sourceMappingURL`
- 带 token 构建：日志出现 `Successfully uploaded source maps to Sentry`，构建结束后 `dist/assets` 无 `.map`
- CI 部署后触发错误：Sentry 堆栈与事件 API 的 `stacktrace.frames` 显示 `src/...` 源码位置
