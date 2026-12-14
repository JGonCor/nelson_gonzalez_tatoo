import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

// El sitio público se genera estático en cada build (rápido y gratis en Vercel Hobby).
// Solo /keystatic y /api/keystatic se ejecutan en el servidor para el panel de edición.
export default defineConfig({
  output: 'static',
  adapter: vercel(),
  integrations: [react(), keystatic()],
  devToolbar: { enabled: false },
  // En `pnpm dev` el panel quedaba en blanco («react-dom/client does not provide an export named
  // createRoot»): Vite servía React sin preprocesar. Forzarlo aquí solo afecta al modo desarrollo.
  vite: {
    optimizeDeps: { include: ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'] },
  },
});
