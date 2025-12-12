import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    origin: 'http://localhost:5173',
    allowedHosts: ['.baiglab.com'],
  }
})
