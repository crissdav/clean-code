import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'backend', root: 'backend', environment: 'node' } },
      {
        test: {
          name: 'frontend',
          root: 'frontend',
          environment: 'jsdom',
          setupFiles: ['./test/configuracion.ts'],
        },
      },
      { test: { name: 'casos', include: ['casos_refactorizacion/**/*.test.ts'] } },
      { test: { name: 'plantillas', include: ['plantillas/**/*.test.ts'] } },
      { test: { name: 'verificacion', include: ['verificacion/**/*.test.ts'] } },
    ],
  },
});
