import { createReader } from '@keystatic/core/reader';
import type { ImageMetadata } from 'astro';
import keystaticConfig, { sectionOptions } from '../../keystatic.config';

/**
 * Lee el contenido editado en Keystatic (src/content/*.yaml) durante el build.
 * El sitio público es 100 % estático: no hay base de datos ni consultas en tiempo de ejecución.
 */
const reader = createReader(process.cwd(), keystaticConfig);

const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/**/*.{jpg,jpeg,png,webp,avif,gif,svg,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

/** Convierte la ruta guardada por Keystatic en la imagen importada que Astro optimiza. */
export function resolveImage(path: string | null | undefined): ImageMetadata | undefined {
  if (!path) return undefined;
  const index = path.indexOf('assets/images/');
  if (index < 0) return undefined;
  const key = `/src/${path.slice(index)}`;
  const found = images[key]?.default;
  if (!found && import.meta.env.DEV) console.warn(`[contenido] Imagen no encontrada: ${path}`);
  return found;
}

async function required<T>(name: string, value: Promise<T | null>): Promise<T> {
  const data = await value;
  if (!data) throw new Error(`Falta el contenido «${name}». Ábrelo y guárdalo en /keystatic.`);
  return data;
}

export type SectionId = (typeof sectionOptions)[number]['value'];
const validIds = new Set<string>(sectionOptions.map((o) => o.value));

// En el build se lee una sola vez; en `pnpm dev` se relee en cada petición para ver al
// instante lo guardado desde /keystatic. Un error nunca queda en caché.
let cache: ReturnType<typeof load> | undefined;
export const getSite = () => {
  if (!import.meta.env.PROD) return load();
  cache ??= load().catch((error) => {
    cache = undefined;
    throw error;
  });
  return cache;
};

async function load() {
  const s = reader.singletons;
  const [ajustes, inicio, presentacion, artista, especialidades, galeria, proceso, cotizar, preguntas, contacto, legal] =
    await Promise.all([
      required('Ajustes generales', s.ajustes.read()),
      required('Inicio', s.inicio.read()),
      required('Presentación', s.presentacion.read()),
      required('El artista', s.artista.read()),
      required('Especialidades', s.especialidades.read()),
      required('Galería', s.galeria.read()),
      required('El proceso', s.proceso.read()),
      required('Cotizar', s.cotizar.read()),
      required('Preguntas frecuentes', s.preguntas.read()),
      required('Contacto', s.contacto.read()),
      required('Textos legales', s.legal.read()),
    ]);

  // Orden definido en el panel, sin duplicados; la cotización nunca desaparece.
  const order = [...new Set(ajustes.secciones)].filter((id) => validIds.has(id)) as SectionId[];
  if (!order.includes('cotizar')) order.push('cotizar');

  const titles: Partial<Record<SectionId, string>> = {
    artista: artista.nombreSeccion,
    especialidades: especialidades.nombreSeccion,
    galeria: galeria.nombreSeccion,
    proceso: proceso.nombreSeccion,
    cotizar: cotizar.nombreSeccion,
    preguntas: preguntas.nombreSeccion,
    contacto: contacto.nombreSeccion,
  };

  return {
    ajustes,
    inicio,
    presentacion,
    artista,
    especialidades: { ...especialidades, items: especialidades.items.filter((i) => i.nombre.trim()) },
    galeria: {
      ...galeria,
      trabajos: galeria.trabajos
        .map((t) => ({ ...t, imagenes: t.imagenes.filter((i) => resolveImage(i.imagen)) }))
        .filter((t) => t.imagenes.length > 0),
    },
    proceso,
    cotizar,
    preguntas,
    contacto,
    legal,
    order,
    titles,
    social: [
      { name: 'Instagram', url: ajustes.redes.instagram },
      { name: 'Facebook', url: ajustes.redes.facebook },
      { name: 'TikTok', url: ajustes.redes.tiktok },
    ].filter((r): r is { name: 'Instagram' | 'Facebook' | 'TikTok'; url: string } => !!r.url),
  };
}

export type Site = Awaited<ReturnType<typeof load>>;
