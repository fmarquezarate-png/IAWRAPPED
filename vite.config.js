import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', // rutas relativas: la misma construcción sirve en Vercel y en una vista previa
  plugins: [react()],
  test: { include: ['test/**/*.test.js'] },
});
