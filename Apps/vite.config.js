import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/Concrete-Mix-Designer/',
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    hmr: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
  },
})
