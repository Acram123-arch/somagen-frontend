import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Same commit = same version, so redeploying unchanged code won't trigger the banner.
// Falls back to a timestamp for local builds.
const version = process.env.VERCEL_GIT_COMMIT_SHA ?? Date.now().toString()

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'emit-version',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify({ version }),
        })
      },
    },
  ],
  server: { allowedHosts: true },
})