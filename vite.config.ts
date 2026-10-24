import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import svgr from 'vite-plugin-svgr'
import eslint from 'vite-plugin-eslint'
import tsconfigPaths from 'vite-tsconfig-paths'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = (env.VITE_DEV_API_TARGET || env.VITE_APP_API_DNS || 'https://hotel.ninhbinhic.vn').replace(/\/+$/, '')
  return {
    plugins: [
      react(),
      eslint({
        failOnError: false,
        failOnWarning: false
      }),
      tsconfigPaths(),
      svgr({
        svgrOptions: {
          icon: true
        }
      })
    ],
    resolve: {
      alias: {
        src: path.resolve(__dirname, 'src').replace(/\\/g, '/')
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          silenceDeprecations: ['legacy-js-api']
        }
      }
    },
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: false
        },
        '/uploads': {
          target: apiTarget,
          changeOrigin: true,
          secure: false
        }
      }
    }
  }
})
