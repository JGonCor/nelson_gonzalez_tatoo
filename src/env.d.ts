/// <reference types="astro/client" />

// Íconos importados uno a uno (más rápido en dev que el índice completo).
declare module '@tabler/icons-astro/dist/esm/icons/*.mjs' {
  const Icon: (props: Record<string, unknown>) => unknown;
  export default Icon;
}
