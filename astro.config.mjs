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
});
