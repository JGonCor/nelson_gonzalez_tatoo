import { config, fields, singleton } from '@keystatic/core';

/**
 * Panel de edición del sitio (/keystatic).
 * - En local (`pnpm dev`) guarda directamente en los archivos de src/content y src/assets.
 * - En producción guarda en GitHub: cada «Save» crea un commit y Vercel vuelve a publicar
 *   el sitio en 1-2 minutos. No hay base de datos.
 */
const repo = import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO as string | undefined;
const [owner = 'CONFIGURA', name = 'PUBLIC_KEYSTATIC_GITHUB_REPO'] = (repo ?? '').split('/').filter(Boolean);
// En local se puede forzar el modo GitHub (PUBLIC_KEYSTATIC_STORAGE=github) para crear la GitHub App.
const useGitHub = import.meta.env.PROD || import.meta.env.PUBLIC_KEYSTATIC_STORAGE === 'github';

// Las imágenes se guardan dentro del proyecto y Astro las optimiza (WebP/AVIF y tamaños) al publicar.
const image = (label: string, dir: string, description?: string) =>
  fields.image({
    label,
    description: description ?? 'JPG, PNG o WebP. Ideal: menos de 2 MB; el sitio la optimiza automáticamente.',
    directory: `src/assets/images/${dir}`,
    publicPath: `/src/assets/images/${dir}/`,
  });

const line = (label: string, defaultValue = '', description?: string) =>
  fields.text({ label, defaultValue, description });
const required = (label: string, description?: string, max = 180) =>
  fields.text({ label, description, validation: { length: { min: 1, max } } });
const paragraph = (label: string, description?: string) => fields.text({ label, description, multiline: true });
const sectionName = (defaultValue: string) =>
  fields.text({
    label: 'Nombre de la sección',
    description: 'Se usa como título y en el menú de navegación.',
    defaultValue,
    validation: { length: { min: 1, max: 60 } },
  });

/** A dónde lleva un botón editable. Todo termina en el formulario o en WhatsApp (embudo de cotización). */
export const destinationOptions = [
  { label: 'Formulario de cotización', value: 'cotizar' },
  { label: 'WhatsApp (con el mensaje de abajo)', value: 'whatsapp' },
  { label: 'Oferta con contador', value: 'oferta' },
  { label: 'Galería', value: 'galeria' },
] as const;
const destination = (label: string, defaultValue: (typeof destinationOptions)[number]['value'] = 'cotizar') =>
  fields.select({ label, options: destinationOptions, defaultValue });

export const sectionOptions = [
  { label: 'Inicio (portada)', value: 'inicio' },
  { label: 'Presentación', value: 'presentacion' },
  { label: 'El artista', value: 'artista' },
  { label: 'Especialidades', value: 'especialidades' },
  { label: 'Galería', value: 'galeria' },
  { label: 'El proceso', value: 'proceso' },
  { label: 'Oferta con contador', value: 'oferta' },
  { label: 'Cotizar (formulario)', value: 'cotizar' },
  { label: 'Preguntas frecuentes', value: 'preguntas' },
  { label: 'Contacto y sedes', value: 'contacto' },
] as const;

export default config({
  storage: useGitHub ? { kind: 'github', repo: { owner, name } } : { kind: 'local' },
  ui: {
    brand: { name: 'Nelson Gonzalez Tattoo' },
    navigation: {
      'Configuración': ['ajustes', 'legal'],
      'Publicidad': ['promociones'],
      'Secciones de la página': [
        'inicio',
        'presentacion',
        'artista',
        'especialidades',
        'galeria',
        'proceso',
        'oferta',
        'cotizar',
        'preguntas',
        'contacto',
      ],
    },
  },
  singletons: {
    ajustes: singleton({
      label: 'Ajustes generales',
      path: 'src/content/ajustes',
      schema: {
        marca: fields.object(
          {
            nombre: required('Nombre de la marca', 'Ej.: Nelson Gonzalez Tattoo'),
            artista: required('Nombre del artista'),
            rol: line('Profesión / etiqueta', 'TATTOO ARTIST'),
            ciudad: line('Ciudad principal', 'Chiquinquirá', 'Se muestra en la portada.'),
            logo: image('Logo (opcional)', 'marca', 'Si lo dejas vacío se muestra el nombre en texto. PNG o SVG con fondo transparente.'),
            colorPrincipal: fields.text({
              label: 'Color principal',
              description: 'Código hexadecimal. Ej.: #FF0000 (rojo).',
              defaultValue: '#FF0000',
              validation: { pattern: { regex: /^#[0-9a-fA-F]{6}$/, message: 'Usa el formato #RRGGBB, por ejemplo #FF0000.' } },
            }),
            temaPorDefecto: fields.select({
              label: 'Tema por defecto',
              options: [
                { label: 'Oscuro', value: 'dark' },
                { label: 'Claro', value: 'light' },
                { label: 'Según el dispositivo', value: 'system' },
              ],
              defaultValue: 'dark',
            }),
            modoDemostracion: fields.checkbox({
              label: 'Mostrar avisos de «material de ejemplo»',
              description: 'Desactívalo cuando reemplaces todas las imágenes de ejemplo por fotos reales de Nelson.',
              defaultValue: true,
            }),
          },
          { label: 'Marca' },
        ),
        whatsapp: fields.object(
          {
            numero: fields.text({
              label: 'Número de WhatsApp',
              description: 'Con indicativo de país, solo dígitos. Ej.: 573209898737',
              validation: { pattern: { regex: /^[1-9]\d{7,14}$/, message: 'Solo dígitos con indicativo, ej.: 573209898737' } },
            }),
            mensaje: fields.text({
              label: 'Mensaje inicial (botón flotante)',
              description: 'Texto que aparece escrito al abrir WhatsApp desde el botón flotante.',
              multiline: true,
              defaultValue: 'Hola Nelson, vi tu página y quiero información para un tatuaje.',
            }),
            textoBoton: line('Texto del botón flotante', 'Escríbeme'),
            botonFlotante: fields.checkbox({ label: 'Mostrar botón flotante de WhatsApp', defaultValue: true }),
          },
          { label: 'WhatsApp' },
        ),
        redes: fields.object(
          {
            instagram: fields.url({ label: 'Instagram', description: 'Enlace completo. Déjalo vacío para ocultarlo.' }),
            facebook: fields.url({ label: 'Facebook' }),
            tiktok: fields.url({ label: 'TikTok' }),
          },
          { label: 'Redes sociales' },
        ),
        secciones: fields.array(
          fields.select({ label: 'Sección', options: sectionOptions, defaultValue: 'inicio' }),
          {
            label: 'Orden y visibilidad de secciones',
            description:
              'Arrastra para cambiar el orden. Quita una sección de la lista para ocultarla. La sección «Cotizar» siempre se muestra.',
            itemLabel: (props) => sectionOptions.find((o) => o.value === props.value)?.label ?? props.value,
            validation: { length: { min: 1 } },
          },
        ),
        pie: fields.object(
          {
            frase: line('Frase del pie de página', 'Arte que te acompaña.'),
            llamado: fields.text({
              label: 'Llamado a la acción del pie',
              multiline: true,
              defaultValue: 'TU SIGUIENTE\nHISTORIA EMPIEZA AQUÍ.',
            }),
          },
          { label: 'Pie de página' },
        ),
        seo: fields.object(
          {
            titulo: required('Título para Google y pestañas', 'Máximo ~60 caracteres.', 70),
            descripcion: fields.text({
              label: 'Descripción para Google',
              description: 'Máximo ~155 caracteres.',
              multiline: true,
              validation: { length: { min: 1, max: 320 } },
            }),
            imagen: image('Imagen al compartir (WhatsApp, Facebook…)', 'seo', 'Horizontal, ideal 1200 × 630 px.'),
            urlSitio: fields.url({ label: 'Dirección del sitio', description: 'Ej.: https://nelsongonzaleztattoo.com (cuando tengas dominio).' }),
            indexable: fields.checkbox({
              label: 'Permitir que Google muestre el sitio',
              description: 'Actívalo cuando el contenido real y los textos legales estén aprobados.',
              defaultValue: false,
            }),
          },
          { label: 'SEO y redes' },
        ),
      },
    }),

    inicio: singleton({
      label: 'Inicio (portada)',
      path: 'src/content/inicio',
      schema: {
        titulo: fields.text({ label: 'Título principal', multiline: true, validation: { length: { min: 1, max: 120 } } }),
        subtitulo: paragraph('Subtítulo'),
        botonPrincipal: required('Botón principal (lleva al formulario)', undefined, 40),
        botonSecundario: line('Botón secundario (lleva a la galería)', 'Explora mi trabajo', 'Déjalo vacío para ocultarlo.'),
        leyenda: line('Texto inferior', 'EL ARTE EMPIEZA CONTIGO'),
        imagen: image('Imagen de fondo', 'inicio', 'Horizontal, mínimo 1920 px de ancho.'),
        oscurecer: fields.integer({
          label: 'Oscurecer imagen (%)',
          description: 'Entre 25 y 85. Más alto = texto más legible.',
          defaultValue: 50,
          validation: { min: 25, max: 85 },
        }),
        encuadre: fields.select({
          label: 'Encuadre de la imagen',
          options: [
            { label: 'Izquierda', value: 'left' },
            { label: 'Centro', value: 'center' },
            { label: 'Derecha', value: 'right' },
          ],
          defaultValue: 'center',
        }),
        cinta: fields.checkbox({
          label: 'Mostrar cinta animada con las especialidades',
          defaultValue: true,
        }),
        urgencia: fields.object(
          {
            mostrar: fields.checkbox({ label: 'Mostrar etiqueta de urgencia sobre la portada', defaultValue: true }),
            texto: fields.text({
              label: 'Texto de la etiqueta',
              description: 'Corto y real. Ej.: «Cupos limitados en diciembre». No prometas lo que no puedes cumplir.',
              defaultValue: 'Agenda abierta · cupos limitados',
              validation: { length: { max: 60 } },
            }),
            enlace: destination('Al tocarla lleva a', 'oferta'),
          },
          { label: 'Etiqueta de urgencia' },
        ),
      },
    }),

    presentacion: singleton({
      label: 'Presentación',
      path: 'src/content/presentacion',
      schema: {
        etiqueta: line('Etiqueta superior', 'MÁS QUE TINTA'),
        titulo: fields.text({ label: 'Título', multiline: true }),
        texto: paragraph('Texto'),
        imagen: image('Imagen', 'presentacion'),
        leyenda: line('Leyenda de la imagen'),
      },
    }),

    artista: singleton({
      label: 'El artista',
      path: 'src/content/artista',
      schema: {
        nombreSeccion: sectionName('El artista'),
        titulo: fields.text({ label: 'Título', multiline: true }),
        biografia: paragraph('Biografía (texto destacado)'),
        filosofia: paragraph('Filosofía / segundo párrafo'),
        tituloDetalles: line('Título del desplegable', 'Mi enfoque de trabajo'),
        detalles: paragraph('Texto del desplegable', 'Técnicas, experiencia, cuidados… Déjalo vacío para ocultarlo.'),
        imagen: image('Retrato del artista', 'artista', 'Vertical, ideal 1000 × 1250 px.'),
        botonInstagram: line('Texto del enlace a Instagram', 'Conóceme en Instagram'),
      },
    }),

    especialidades: singleton({
      label: 'Especialidades',
      path: 'src/content/especialidades',
      schema: {
        nombreSeccion: sectionName('Especialidades'),
        etiqueta: line('Etiqueta superior', 'LENGUAJES DE LA TINTA'),
        intro: paragraph('Introducción'),
        items: fields.array(
          fields.object({
            nombre: required('Nombre del estilo', undefined, 60),
            descripcion: paragraph('Descripción'),
            imagen: image('Imagen', 'especialidades'),
            boton: line('Texto del botón', 'Cotizar este estilo'),
          }),
          {
            label: 'Estilos',
            description: 'También aparecen como opciones en el formulario de cotización.',
            itemLabel: (props) => props.fields.nombre.value || 'Nuevo estilo',
            validation: { length: { max: 12 } },
          },
        ),
      },
    }),

    galeria: singleton({
      label: 'Galería',
      path: 'src/content/galeria',
      schema: {
        nombreSeccion: sectionName('Galería'),
        etiqueta: line('Etiqueta superior', 'TRAZOS QUE CUENTAN HISTORIAS'),
        intro: paragraph('Introducción'),
        textoFinal: line('Frase final', 'Cada historia merece su propio trazo.'),
        botonFinal: line('Botón final', 'Hablemos del tuyo'),
        botonTrabajo: line('Botón dentro de cada trabajo', 'Quiero algo así', 'Abre WhatsApp mencionando el trabajo.'),
        trabajos: fields.array(
          fields.object({
            titulo: required('Título', undefined, 80),
            categoria: line('Categoría', '', 'Ej.: Realismo, Fine line, Color… Sirve para filtrar.'),
            descripcion: paragraph('Descripción (opcional)'),
            destacado: fields.checkbox({ label: 'Destacado (aparece más grande)', defaultValue: false }),
            imagenes: fields.array(
              fields.object({
                imagen: image('Foto', 'galeria'),
                alt: fields.text({
                  label: 'Descripción de la foto',
                  description: 'Para personas con discapacidad visual y Google. Ej.: «Rosa en antebrazo, negro y grises».',
                }),
              }),
              {
                label: 'Fotos',
                itemLabel: (props) => props.fields.alt.value || 'Foto',
                validation: { length: { min: 1, max: 12 } },
              },
            ),
          }),
          {
            label: 'Trabajos',
            description: 'Arrastra para ordenar. El primero aparece primero.',
            itemLabel: (props) => props.fields.titulo.value || 'Nuevo trabajo',
          },
        ),
      },
    }),

    proceso: singleton({
      label: 'El proceso',
      path: 'src/content/proceso',
      schema: {
        nombreSeccion: sectionName('El proceso'),
        etiqueta: line('Etiqueta superior', 'DE LA IDEA A LA PIEL'),
        enlace: line('Texto del enlace al formulario', 'Empecemos por tu idea'),
        pasos: fields.array(
          fields.object({ titulo: required('Título', undefined, 60), texto: paragraph('Texto') }),
          { label: 'Pasos', itemLabel: (props) => props.fields.titulo.value || 'Paso', validation: { length: { min: 1, max: 6 } } },
        ),
      },
    }),

    oferta: singleton({
      label: 'Oferta con contador',
      path: 'src/content/oferta',
      schema: {
        etiqueta: line('Etiqueta superior', 'POR TIEMPO LIMITADO'),
        titulo: fields.text({ label: 'Título', multiline: true, validation: { length: { min: 1, max: 90 } } }),
        texto: paragraph('Texto'),
        fechaLimite: fields.datetime({
          label: 'Fecha y hora límite (hora de Colombia)',
          description: 'El contador baja hasta este momento. Al llegar a cero se oculta solo y queda el texto de abajo.',
        }),
        textoVencido: line('Texto cuando el contador termina', 'Pregunta por las próximas fechas disponibles.'),
        cupos: fields.integer({
          label: 'Cupos disponibles (opcional)',
          description: 'Solo si es un dato real. Déjalo vacío para ocultar la barra de cupos.',
          validation: { min: 1, max: 50 },
        }),
        boton: required('Texto del botón', undefined, 40),
        destino: destination('El botón lleva a'),
        mensaje: fields.text({
          label: 'Mensaje de WhatsApp (si el botón abre WhatsApp)',
          multiline: true,
          defaultValue: 'Hola Nelson, vi la oferta en tu página y quiero separar mi cita.',
        }),
        nota: line('Nota bajo el botón', 'Sin pagos para cotizar. Respondo personalmente.'),
      },
    }),

    promociones: singleton({
      label: 'Publicidad flotante',
      path: 'src/content/promociones',
      schema: {
        activa: fields.checkbox({
          label: 'Mostrar la publicidad flotante',
          description: 'Tarjeta en una esquina que rota entre los anuncios. Se oculta sobre el formulario y el pie de página.',
          defaultValue: true,
        }),
        encabezado: line('Texto superior de la tarjeta', 'NOVEDADES'),
        posicion: fields.select({
          label: 'Posición en computador',
          description: 'En el celular siempre aparece abajo, encima de los botones fijos.',
          options: [
            { label: 'Abajo a la izquierda', value: 'left' },
            { label: 'Abajo a la derecha', value: 'right' },
          ],
          defaultValue: 'left',
        }),
        retraso: fields.integer({
          label: 'Segundos antes de aparecer',
          description: 'Además espera a que la persona baje de la portada, para no tapar los botones principales.',
          defaultValue: 3,
          validation: { min: 0, max: 60 },
        }),
        rotacion: fields.integer({
          label: 'Segundos entre anuncios',
          description: '0 = no rotan solos (la persona cambia con los puntos).',
          defaultValue: 7,
          validation: { min: 0, max: 60 },
        }),
        reaparecer: fields.integer({
          label: 'Volver a mostrar tras cerrarla (horas)',
          defaultValue: 24,
          validation: { min: 1, max: 720 },
        }),
        tarjetas: fields.array(
          fields.object({
            visible: fields.checkbox({ label: 'Publicado', defaultValue: true }),
            etiqueta: line('Etiqueta (opcional)', '', 'Ej.: «Nuevo», «Solo este mes».'),
            titulo: required('Título', undefined, 60),
            descripcion: fields.text({ label: 'Descripción', multiline: true, validation: { length: { max: 160 } } }),
            imagen: image('Imagen (opcional)', 'promociones', 'Vertical. Se muestra pequeña al lado del texto.'),
            alt: line('Descripción de la imagen', '', 'Para lectores de pantalla. Ej.: «Boceto de rosa a lápiz».'),
            boton: required('Texto del botón', undefined, 30),
            destino: destination('El botón lleva a'),
            mensaje: fields.text({
              label: 'Mensaje de WhatsApp (si el botón abre WhatsApp)',
              multiline: true,
              defaultValue: 'Hola Nelson, vi un anuncio en tu página y quiero más información.',
            }),
            inicio: fields.date({ label: 'Mostrar desde (opcional)' }),
            fin: fields.date({ label: 'Mostrar hasta (opcional)', description: 'Incluye ese día completo.' }),
          }),
          {
            label: 'Anuncios',
            description: 'Agrega los que quieras y arrástralos para ordenarlos. Solo se muestran los publicados y vigentes.',
            itemLabel: (props) => `${props.fields.visible.value ? '' : '(oculto) '}${props.fields.titulo.value || 'Nuevo anuncio'}`,
            validation: { length: { max: 12 } },
          },
        ),
      },
    }),

    cotizar: singleton({
      label: 'Cotizar (formulario)',
      path: 'src/content/cotizar',
      schema: {
        nombreSeccion: sectionName('Cotiza tu tatuaje'),
        etiqueta: line('Etiqueta superior', 'TU PRÓXIMA HISTORIA'),
        titulo: fields.text({ label: 'Título', multiline: true }),
        intro: paragraph('Introducción'),
        nota: line('Nota inferior', 'SIN REGISTRO. DIRECTO CON EL ARTISTA.'),
        boton: required('Texto del botón de envío', undefined, 40),
        aviso: paragraph('Aviso bajo el botón'),
        tamanos: fields.array(fields.text({ label: 'Tamaño' }), {
          label: 'Opciones de tamaño',
          itemLabel: (props) => props.value,
          validation: { length: { min: 1, max: 8 } },
        }),
        zonas: fields.array(fields.text({ label: 'Zona' }), {
          label: 'Zonas del cuerpo',
          itemLabel: (props) => props.value,
          validation: { length: { min: 1, max: 20 } },
        }),
        saludo: fields.text({
          label: 'Primera línea del mensaje de WhatsApp',
          defaultValue: 'Hola Nelson, quiero cotizar un tatuaje.',
        }),
      },
    }),

    preguntas: singleton({
      label: 'Preguntas frecuentes',
      path: 'src/content/preguntas',
      schema: {
        nombreSeccion: sectionName('Preguntas frecuentes'),
        etiqueta: line('Etiqueta superior', 'ANTES DEL PRIMER TRAZO'),
        intro: paragraph('Introducción'),
        enlace: line('Texto del enlace a WhatsApp', '¿Tienes otra pregunta?'),
        items: fields.array(
          fields.object({ pregunta: required('Pregunta', undefined, 160), respuesta: paragraph('Respuesta') }),
          { label: 'Preguntas', itemLabel: (props) => props.fields.pregunta.value || 'Pregunta', validation: { length: { max: 20 } } },
        ),
      },
    }),

    contacto: singleton({
      label: 'Contacto y sedes',
      path: 'src/content/contacto',
      schema: {
        nombreSeccion: sectionName('Contacto'),
        etiqueta: line('Etiqueta superior', 'ENCUÉNTRAME'),
        intro: paragraph('Introducción'),
        titular: fields.text({ label: 'Titular', multiline: true }),
        sedes: fields.array(
          fields.object({
            nombre: required('Nombre de la sede', undefined, 80),
            ciudad: line('Ciudad'),
            direccion: required('Dirección', undefined, 160),
            notas: paragraph('Notas (horario, piso, cómo llegar…)'),
            mapa: fields.url({ label: 'Enlace de Google Maps (opcional)', description: 'Si lo dejas vacío se genera a partir de la dirección.' }),
          }),
          { label: 'Sedes', itemLabel: (props) => props.fields.nombre.value || 'Sede', validation: { length: { max: 10 } } },
        ),
      },
    }),

    legal: singleton({
      label: 'Textos legales',
      path: 'src/content/legal',
      schema: {
        revisado: fields.checkbox({
          label: 'Textos revisados y aprobados por el responsable',
          description: 'Mientras esté desactivado, la página legal muestra un aviso de borrador.',
          defaultValue: false,
        }),
        privacidad: paragraph('Política de privacidad'),
        datos: paragraph('Tratamiento de datos personales'),
        cookies: paragraph('Cookies y almacenamiento local'),
      },
    }),
  },
});
