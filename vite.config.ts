import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/BMU-Portfolio/' : '/',
  publicDir: false,
  plugins: [react()],
  server: { fs: { deny: ['**/practice-docs/**', '**/.local/**', '**/.git/**', '**/.env*', '**/*.{crt,pem}'] } }
}))
