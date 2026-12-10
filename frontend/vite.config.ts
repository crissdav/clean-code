import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// La dirección del backend se lee del entorno (R-S02): en Docker es http://backend:3000.
const URL_BACKEND = process.env.URL_BACKEND ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { '/api': URL_BACKEND },
    watch: { usePolling: process.env.USAR_SONDEO === 'true' },
  },
});
