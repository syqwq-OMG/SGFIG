import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

const environment = (globalThis as {process?: {env: Record<string, string | undefined>}}).process?.env ?? {}
const unusedNodeModule = new URL('./src/shims/unusedNodeModule.ts', import.meta.url).pathname

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {find: 'fs', replacement: unusedNodeModule},
      {find: 'iconv-lite', replacement: unusedNodeModule},
      {find: 'jschardet', replacement: unusedNodeModule},
    ],
  },
  base: environment.GITHUB_ACTIONS ? `/${environment.GITHUB_REPOSITORY?.split('/')[1] ?? 'sgfig'}/` : '/',
})
