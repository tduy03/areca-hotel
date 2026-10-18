import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'
import eslint from 'vite-plugin-eslint'
import tsconfigPaths from 'vite-tsconfig-paths'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    eslint({
      failOnError: false,
      failOnWarning: false
    }),
    tsconfigPaths(),
    svgr({
      svgrOptions: {
        // svgr options
      }
    })
  ],
  resolve: {
    alias: {
      src: path.resolve(__dirname, 'src').replace(/\\/g, '/')
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_APP_API_DNS || 'http://localhost:5214',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: process.env.VITE_APP_API_DNS || 'http://localhost:5214',
        changeOrigin: true,
        secure: false
      }
    }
  }
  // css: {
  //   preprocessorOptions: {
  //     scss: {
  //       additionalData: '@import "./src/styles/_autoload.scss";'
  //     }
  //   }
  // }
})
