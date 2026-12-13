/** Utilidades puras para construir enlaces de WhatsApp (se usan en el servidor y en el navegador). */

export function cleanPhone(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidPhone(value: string): boolean {
  return /^[1-9]\d{7,14}$/.test(value);
}

/** Enlace wa.me con el mensaje ya escrito. Si el número no es válido devuelve null (nunca un enlace roto). */
export function whatsappLink(phone: string, message = ''): string | null {
  const number = cleanPhone(phone);
  if (!isValidPhone(number)) return null;
  const text = message.trim();
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export type QuoteAnswers = {
  nombre: string;
  idea: string;
  estilo?: string;
  tamano?: string;
  zona?: string;
  sede?: string;
};

/** Mensaje de cotización: solo incluye las líneas que la persona completó. */
export function quoteMessage(greeting: string, answers: QuoteAnswers): string {
  const rows: [string, string | undefined][] = [
    ['Nombre', answers.nombre],
    ['Estilo', answers.estilo],
    ['Tamaño', answers.tamano],
    ['Zona del cuerpo', answers.zona],
    ['Sede', answers.sede],
  ];
  const details = rows.filter(([, v]) => v?.trim()).map(([k, v]) => `*${k}:* ${v!.trim()}`);
  return [greeting.trim(), '', ...details, '', `*Mi idea:* ${answers.idea.trim()}`].join('\n').trim();
}

export function workMessage(artist: string, work: string): string {
  return `Hola ${artist.split(' ')[0]}, vi el trabajo «${work}» en tu página y quiero algo así. ¿Me ayudas con una cotización?`;
}

export function faqMessage(artist: string): string {
  return `Hola ${artist.split(' ')[0]}, tengo una pregunta sobre los tatuajes.`;
}
