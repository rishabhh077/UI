import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Override with BASE_PATH (e.g. "/") if a host needs an absolute base.
export default defineConfig({
  // Relative base: works at any repo name (/rishabh_UI/, /UI/) or a custom domain.
  base: process.env.BASE_PATH ?? './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    // three.js (~230 KB gzipped) is lazy-loaded after first paint.
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/three') || id.includes('@react-three')) return 'three'
        },
      },
    },
  },
})
