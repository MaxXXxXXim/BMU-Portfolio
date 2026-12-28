import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  server: { fs: { deny: ['**/practice-docs/**', '**/.local/**', '**/.git/**', '**/.env*', '**/*.{crt,pem}'] } }
})
