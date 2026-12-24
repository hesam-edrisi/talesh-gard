import { defineConfig, loadEnv, type Plugin, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
// The same API is available in development and production preview.
export default defineConfig(async ({ mode, command, isPreview }) => {
  const base = process.env.VITE_BASE_PATH || '/'
  if (command === 'build' && !isPreview) return { base, plugins: [react(), tailwindcss()] }
  const env: Record<string, string> = { ...loadEnv(mode, '.', ''), NODE_ENV: mode === 'production' ? 'production' : 'development' }
  let middleware: Connect.NextHandleFunction | undefined
  if (env.DATABASE_URL) {
    Object.assign(process.env, env)
    // Keep the backend optional so the frontend-only Pages checkout can still type-check.
    const backendModule = './backend/app'
    middleware = (await import(backendModule)).app
  } else if (env.LEGACY_SQLITE === 'true') {
    // @ts-expect-error Legacy SQLite fallback is retained for existing local installations.
    const { createApi } = await import('./server/api.mjs')
    middleware = createApi(env)
  }
  const api: Plugin = {
    name: 'talesh-api',
    configureServer(server) { if (middleware) server.middlewares.use(middleware) },
    configurePreviewServer(server) { if (middleware) server.middlewares.use(middleware) }
  }
  return {
    base,
    plugins: [react(), tailwindcss(), api],
    server: {
      // 5173 may be reserved by Windows or another local service.
      port: 5174,
      strictPort: true,
      proxy: middleware ? undefined : { '/api': { target:'http://127.0.0.1:3000', changeOrigin:false } },
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/private-data/**', '**/server/**', '**/backend/**', '**/prisma/**'] }
    }
  }
})
