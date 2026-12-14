/**
 * Fechas del panel (hora de Colombia, UTC-5 sin horario de verano) convertidas a milisegundos.
 * Funciones puras: se usan en el build y en el navegador para el contador y los anuncios con vigencia.
 */
const OFFSET = '-05:00';

/** «2026-12-31T23:59» (campo fecha y hora de Keystatic) → instante exacto en Colombia. */
export function colombiaDateTime(value: string | null | undefined): number | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return null;
  const time = Date.parse(`${value.slice(0, 16)}:00${OFFSET}`);
  return Number.isNaN(time) ? null : time;
}

/** «2026-12-31» (campo fecha) → inicio o fin (inclusive) de ese día en Colombia. */
export function colombiaDay(value: string | null | undefined, edge: 'start' | 'end'): number | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(`${value}T${edge === 'start' ? '00:00:00.000' : '23:59:59.999'}${OFFSET}`);
  return Number.isNaN(time) ? null : time;
}

/** Vigente si ya empezó y aún no termina. Sin fechas = siempre vigente. */
export function isActive(window: { start: number | null; end: number | null }, now = Date.now()): boolean {
  return (window.start === null || now >= window.start) && (window.end === null || now <= window.end);
}

/** Tiempo restante dividido en días, horas, minutos y segundos (nunca negativo). */
export function remaining(end: number, now = Date.now()) {
  const total = Math.max(0, end - now);
  return {
    total,
    days: Math.floor(total / 864e5),
    hours: Math.floor(total / 36e5) % 24,
    minutes: Math.floor(total / 6e4) % 60,
    seconds: Math.floor(total / 1e3) % 60,
  };
}
