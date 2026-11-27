import react from '@vitejs/plugin-react'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import { defineConfig } from 'vite'

const authToken = process.env.SENTRY_AUTH_TOKEN
const release = process.env.VITE_RELEASE ?? 'local'

export default defineConfig({
  // base 使用相对路径，产物可部署在 GitHub Pages 的任意子路径下
  base: './',
  plugins: [
    react(),
    // 无 token（本地开发）时跳过上传，构建照常进行
    ...(authToken
      ? [
          sentryVitePlugin({
            org: '9943d340abd6',
            project: '4512503672864848',
            authToken,
            // 必须与前端 SDK 的 release 完全一致，否则 sourcemap 不会匹配
            release: { name: release },
            sourcemaps: {
              // 上传成功后从 dist 删除，避免 .map 随 Pages 产物公开
              filesToDeleteAfterUpload: ['./dist/**/*.map'],
            },
            telemetry: false,
          }),
        ]
      : []),
  ],
  build: {
    target: 'es2022',
    // 生成 sourcemap 但不写 sourceMappingURL 注释，浏览器不会请求
    sourcemap: 'hidden',
    // 保留函数名，确保生产环境 componentStack 里显示真实组件名而不是压缩后的短名
    rolldownOptions: {
      output: {
        keepNames: true,
      },
    },
  },
})
