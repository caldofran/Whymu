import { defineConfig } from 'vite'

export default defineConfig({
  // satellite.js also exports WebAssembly workers that use top-level await.
  worker: { format: 'es' },
})
