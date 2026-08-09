import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api/thegamesdb': {
        target: 'https://api.thegamesdb.net/v1.1',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/thegamesdb/, ''),
      },
    },
  },
})
