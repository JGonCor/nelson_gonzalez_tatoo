# Convenciones del proyecto

## Arquitectura

- Astro estático + Keystatic (panel en `/keystatic`). Sin base de datos, sin autenticación propia, sin almacenamiento externo.
- El contenido vive en `src/content/*.yaml`; el esquema está en `keystatic.config.ts`. Cualquier texto o imagen visible debe salir de ahí, no de constantes en componentes ni variables de entorno.
- Las imágenes viven en `src/assets/images/<sección>/` y se renderizan con `src/components/Img.astro` (optimización en build). No publiques imágenes sueltas en `public/`.
- En producción Keystatic usa `storage: github`: cada guardado es un commit y Vercel recompila. En local usa `storage: local`.
- El sitio público es 100 % estático; solo `/keystatic` y `/api/keystatic` son funciones (inyectadas por `@keystatic/astro`).
- Sin React/Svelte en la parte pública: la interactividad es JavaScript plano dentro de componentes `.astro`. React solo se usa para el panel.
- Mantén estables los IDs de sección (`inicio`, `presentacion`, `artista`, `especialidades`, `galeria`, `proceso`, `oferta`, `cotizar`, `preguntas`, `contacto`) y respeta el orden definido en «Ajustes generales». La sección `cotizar` nunca se oculta.

## Lead generation (WhatsApp)

- Todo CTA termina en el formulario `#cotizar` o en un enlace `wa.me` construido con `src/lib/whatsapp.ts`.
- El formulario no guarda nada: arma el mensaje en el navegador y abre WhatsApp. No llamar «enviada» a una apertura de WhatsApp; la persona debe pulsar «Enviar» allí.
- Número confirmado: `573209898737`. No introducir dígitos extra.
- Los botones fijos (WhatsApp / Cotizar) se ocultan sobre el formulario y el pie para no tapar controles. La publicidad flotante también, y además sobre la portada y la oferta.
- Urgencia (etiqueta de la portada, oferta con contador, anuncios) solo con datos reales: el contador usa hora de Colombia y se oculta al llegar a cero.

## Seguridad y contenido

- No precios, testimonios ni trabajos inventados. Los ejemplos nunca se atribuyen a Nelson; usa el interruptor `modoDemostracion`.
- No renderizar HTML arbitrario del contenido (`set:html` solo para JSON serializado y CSS de tokens validados).
- Nunca subir `.env` ni credenciales de Keystatic al repositorio.

## Comandos

Node 22.12+ (Vercel usa 24), pnpm 10. `pnpm dev`, `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build`, `pnpm verify`. Ejecuta las pruebas apropiadas después de cambios y no afirmes cobertura que no ejecutaste.

## Interfaz

Español Colombia. Tipografía condensada, fotografía dominante, negro y rojo; evita apariencia SaaS.
Iconos de interfaz: solo [Tabler Icons](https://tabler.io/icons) (`@tabler/icons-astro`), sin glifos Unicode sueltos (✳, ↗, ←). Logos de marca: solo de [svgl](https://svgl.app), en `src/components/Social.astro` (a color por defecto; `mono` sobre fondos de color). Teclado y foco visible, `prefers-reduced-motion`, temas claro/oscuro. Comprueba 360, 390, 768, 1024, 1440 y 1920 px.

## Documentación

Actualiza el README cuando cambie el flujo de edición o despliegue. No declarar producción lista sin contenido real autorizado y textos legales revisados.
