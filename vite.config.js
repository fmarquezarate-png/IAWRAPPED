import { defineConfig } from 'vitest/config';
import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';

// Las mismas cabeceras que en Vercel, para que las pruebas salten si algo choca con ellas.
const { headers } = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
const cabeceras = Object.fromEntries(headers[0].headers.map(({ key, value }) => [key, value]));

export default defineConfig({
  base: './', // rutas relativas: la misma construcción sirve en Vercel y en una vista previa
  preview: { headers: cabeceras },
  plugins: [react()],
  test: { include: ['test/**/*.test.js'] },
});
