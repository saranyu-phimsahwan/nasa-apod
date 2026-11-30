/// <reference types="vitest/config" />
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// base: ตั้งค่าได้ผ่าน env สำหรับ deploy ขึ้น GitHub Pages (เช่น /nasa-apod/)
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [vue()],
  test: {
    environment: 'node',
  },
})
