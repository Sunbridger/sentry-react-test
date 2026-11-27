import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base 使用相对路径，产物可部署在 GitHub Pages 的任意子路径下
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
  },
})
