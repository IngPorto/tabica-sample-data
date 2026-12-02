import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Sitio estático para Firebase Hosting, servido desde la raíz del dominio.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
})
