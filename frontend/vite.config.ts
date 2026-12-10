import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const PUERTO_BACKEND = 3000;

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': `http://localhost:${PUERTO_BACKEND}` } },
});
