# Nelson Gonzalez Tattoo

Landing page para captar clientes por WhatsApp, con panel de edición visual (Keystatic).

- **Sin base de datos ni servicios de pago**: textos en `src/content/*.yaml`, imágenes en `src/assets/images/`.
- **Sitio estático** (Astro): carga muy rápido y cabe de sobra en el plan gratuito de Vercel.
- **Panel en `/keystatic`**: se pueden editar títulos, textos, imágenes, galería, preguntas, sedes, redes (Instagram, Facebook, TikTok), número de WhatsApp, colores, orden de secciones y SEO.
- **Publicidad y urgencia (editables en el panel)**:
  - *Publicidad → Publicidad flotante*: tarjeta en una esquina con los anuncios que quieras (título, texto, imagen, botón, destino y fechas de vigencia). Rota sola, se pausa al pasar el cursor, se puede cerrar y vuelve a aparecer tras las horas configuradas.
  - *Inicio → Etiqueta de urgencia*: píldora sobre el título de la portada.
  - *Oferta con contador*: tarjeta grande con cuenta regresiva (hora de Colombia). Al llegar a cero el contador se oculta y queda el «texto cuando termina». Se ordena u oculta desde *Ajustes generales → Orden y visibilidad*.
- **Embudo a WhatsApp**: formulario de un paso que arma el mensaje, botón flotante, «Quiero algo así» en cada trabajo de la galería y enlaces de especialidades que preseleccionan el estilo.

## Estructura

```
keystatic.config.ts      ← qué se puede editar en el panel (campos y etiquetas)
src/content/*.yaml       ← el contenido (lo escribe el panel)
src/assets/images/       ← las imágenes (las sube el panel; Astro las optimiza)
src/components/          ← secciones de la página
src/lib/whatsapp.ts      ← construcción de enlaces y mensajes de WhatsApp
src/lib/content.ts       ← lectura del contenido durante el build
```

## Trabajar en local

Requisitos: Node 22.12 o superior y pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm dev
```

- Sitio: http://127.0.0.1:4321
- Panel: http://127.0.0.1:4321/keystatic (en local guarda directo en tus archivos; luego haces commit y push).

Comprobaciones: `pnpm verify` (tipos, lint, pruebas y build).

> **Windows:** el último paso de `pnpm build` (empaquetar la función de Vercel) crea enlaces simbólicos y falla con `EPERM: operation not permitted, symlink` si Windows no tiene activado el **Modo de desarrollador** (*Configuración → Sistema → Para programadores*). El sitio ya quedó generado antes de ese paso; en Vercel y en GitHub Actions (Linux) no ocurre.
>
> Si editas un `.yaml` a mano, pon entre comillas o en bloque (`>-`) los textos que contengan `: `. El panel lo hace solo.

## Publicar en Vercel (plan Hobby)

### 1. Subir el código a GitHub

```bash
git init -b main
git add .
git commit -m "Sitio inicial"
git remote add origin https://github.com/USUARIO/REPO.git
git push -u origin main
```

### 2. Importar en Vercel

Vercel → **Add New → Project** → elige el repositorio. Detecta Astro solo; no cambies los comandos. Despliega una vez para obtener la URL (ej.: `https://nelson-tattoo.vercel.app`).

### 3. Conectar el panel con GitHub (una sola vez)

Keystatic necesita una **GitHub App** para que el panel en producción pueda guardar cambios en el repositorio.

1. En tu PC crea `.env` con:
   ```
   PUBLIC_KEYSTATIC_STORAGE=github
   PUBLIC_KEYSTATIC_GITHUB_REPO=USUARIO/REPO
   ```
2. `pnpm dev` y abre http://127.0.0.1:4321/keystatic → **Create GitHub App**. Créala en la cuenta dueña del repositorio.
3. Keystatic añade al `.env` las variables `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` y `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
4. En GitHub → *Settings → Developer settings → GitHub Apps → (tu app) → Callback URLs*, añade:
   `https://TU-DOMINIO/api/keystatic/github/oauth/callback` (una por cada dominio: el `.vercel.app` y el propio).
5. Instala la app en el repositorio (*Install App → Only select repositories*).
6. En Vercel → *Settings → Environment Variables* (entorno **Production**) copia las 5 variables:
   `PUBLIC_KEYSTATIC_GITHUB_REPO`, `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
   **No** copies `PUBLIC_KEYSTATIC_STORAGE`, y bórrala de tu `.env` local.
7. Vuelve a desplegar (*Deployments → Redeploy*).

### 4. Cómo edita el cliente

1. Entra a `https://TU-DOMINIO/keystatic` e inicia sesión con su cuenta de GitHub (debe tener permiso de escritura en el repositorio).
2. Edita, pulsa **Save**. Cada guardado es un commit en GitHub.
3. Vercel publica los cambios automáticamente en 1-2 minutos.

Si algo sale mal, todo cambio queda en el historial de GitHub y se puede revertir.

## Imágenes

- Sube JPG/PNG/WebP de menos de ~2 MB. El build genera versiones WebP en varios tamaños.
- Rellena siempre la «Descripción de la foto» (accesibilidad y Google).
- Las imágenes viven en el repositorio: con cientos de fotos grandes el repo crece. Para un portafolio de decenas de trabajos no es problema.

## Antes de lanzar

- [ ] Reemplazar las imágenes de ejemplo por fotos reales autorizadas y desactivar «Mostrar avisos de material de ejemplo».
- [ ] Confirmar especialidades, biografía y sedes con Nelson.
- [ ] Revisar textos legales (Ley 1581 de 2012) y marcar «Textos revisados».
- [ ] Configurar dominio, poner la «Dirección del sitio» en SEO y activar «Permitir que Google muestre el sitio».
- [ ] Probar el formulario en un celular real hasta abrir WhatsApp.
