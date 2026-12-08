<p align="center">
  <img src="public/apple-touch-icon.png" width="72" height="72" alt="Logo FA" />
</p>

<h1 align="center">Francisco Acosta — Portafolio</h1>

<p align="center">
  Senior Full Stack Software Engineer · Technical Lead<br />
  Sitio personal bilingüe (ES/EN) con tema claro/oscuro, escenas de scroll y animaciones.
</p>

<p align="center">
  <img alt="Astro" src="https://img.shields.io/badge/Astro-7-ff5d01?logo=astro&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white" />
  <img alt="anime.js" src="https://img.shields.io/badge/anime.js-5-ff4b4b" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/deploy-Vercel-000?logo=vercel" />
</p>

---

## Características

- **Bilingüe:** `/es/` y `/en/`. La raíz redirige según el idioma del navegador.
- **Tema claro y oscuro:** respeta la preferencia del sistema y recuerda la elección del usuario.
- **Escenas de scroll al estilo Apple:**
  - Una frase que se ilumina palabra por palabra.
  - Una captura que crece hasta llenar la pantalla.
  - El hero se desvanece al bajar.

  Todo con [Lenis](https://github.com/darkroomengineering/lenis) para el scroll suave y `onScroll` de [anime.js](https://animejs.com) para ligar cada animación al scroll.
- **Animaciones en cada sección:**
  - Títulos que aparecen palabra por palabra y una barra de progreso de lectura.
  - Órbita de tecnologías y un explorador filtrable con animación de layout.
  - Timeline que se dibuja y chat con indicador "escribiendo…".
  - Botón magnético y tarjetas con inclinación 3D.
- **Imágenes con profundidad:** [img-auto-parallax](https://github.com/antfu/img-auto-parallax) con mapas de profundidad precalculados.
- **Accesible:** el contenido se ve completo sin JavaScript y con `prefers-reduced-motion` no hay animaciones. Incluye enlace "saltar al contenido", foco visible y `aria-*`.
- **Listo para crecer orgánicamente:**
  - Blog bilingüe con RSS.
  - JSON-LD (`ProfilePage`, `Person`, `BlogPosting`).
  - Imágenes Open Graph propias, `hreflang`, canonical y sitemap.
  - `llms.txt` para buscadores con IA.
  - Verificación de Search Console y Vercel Web Analytics.
- **Seguro:**
  - CSP estricta sin scripts inline, HSTS y demás headers.
  - Email ofuscado.
  - Dependencias auditadas y sin vulnerabilidades conocidas.

## Stack

| Área | Herramientas |
| --- | --- |
| Framework | Astro 7 (sitio estático) |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) |
| Animación | anime.js 5, Lenis |
| Imágenes | img-auto-parallax (WebGL) |
| Iconos | Lucide (`@lucide/astro`) |
| Tipografía | Onest Variable (auto-hospedada) |
| Calidad | TypeScript estricto, `astro check`, GitHub Actions, Dependabot |
| Hosting y analítica | Vercel, Vercel Web Analytics |

## Inicio rápido

Requisitos: Node 24 (ver `.nvmrc`) y pnpm 10.

```sh
pnpm install
pnpm dev       # http://localhost:4321/es/
pnpm build     # astro check + build estático en dist/
pnpm preview   # sirve dist/ en local
```

## Estructura

```text
src/
├─ i18n/data.ts          # ← TODO el contenido (ES/EN) y los datos del portafolio
├─ content/blog/{es,en}/ # Artículos en Markdown (mismo nombre = traducción)
├─ content.config.ts     # Esquema de los artículos
├─ lib/                  # seo.ts (JSON-LD) y blog.ts (consultas)
├─ components/
│  ├─ Portfolio.astro    # Página completa (secciones)
│  ├─ SiteHeader.astro   # Navegación, tema e idioma
│  ├─ SiteFooter.astro
│  ├─ CodeCard.astro     # Ventana de código del hero
│  ├─ ProjectArt.astro   # Ilustraciones animadas de proyectos
│  └─ Icon.astro         # Iconos Lucide por nombre
├─ layouts/Layout.astro  # <head>, SEO, tema y scripts
├─ scripts/
│  ├─ animations.ts      # Animaciones por sección, tema y filtros
│  ├─ scroll-scenes.ts   # Lenis + escenas de scroll
│  └─ parallax.ts        # Activa img-auto-parallax de forma progresiva
├─ styles/global.css     # Tailwind, tema claro y utilidades
└─ pages/                # /, /es/, /en/, /[lang]/blog/, /[lang]/rss.xml, /llms.txt
public/                  # favicon, foto, capturas y mapas de profundidad
scripts/                 # Herramientas locales (mapas de profundidad, íconos e imágenes para compartir)
vercel.json              # Redirección por idioma y headers de seguridad
```

## Editar el contenido

Todo vive en [`src/i18n/data.ts`](src/i18n/data.ts):

| Qué | Constante |
| --- | --- |
| Contacto y enlaces | `SITE` |
| Habilidades por categoría | `SKILL_GROUPS` |
| Nube y servicios de AWS | `CLOUD` |
| IA y sistemas con agentes | `AI_GROUPS` |
| Experiencia laboral | `JOBS` |
| Proyectos | `PROJECTS` |
| Liderazgo, ADR y comunicación técnica | `LEADERSHIP`, `ADR`, `COMMUNICATION` |
| Educación y certificaciones | `EDUCATION`, `CERTS` (con enlace de verificación) |
| Recomendaciones | `RECOMMENDATIONS` |
| Otras tecnologías | `OTHER_TECH` |
| Textos de la interfaz | `t.es`, `t.en` |

### Agregar un proyecto

```ts
{
  name: "Mi proyecto",
  // Captura real (en public/projects/) …
  image: { src: "/projects/mi-proyecto.webp", depth: "/projects/mi-proyecto.depth.png", alt: { es: "…", en: "…" } },
  // … o una ilustración animada: art: "time" | "rewards" | "ops"
  description: { es: "…", en: "…" },
  technologies: ["Next.js", "NestJS"],
}
```

> No publiques información confidencial de clientes: código, arquitectura interna ni métricas privadas.

### Mapas de profundidad (parallax)

El navegador no descarga ningún modelo de IA: el mapa se genera una vez en local.

```sh
pnpm depth public/projects/foto.jpg                            # fotos reales (modelo FastDepth, macOS)
node scripts/depth-logra.mjs public/projects/logra.depth.png   # capturas de pantalla: mapa por planos
```

Las capturas de pantalla no tienen profundidad real, así que conviene un mapa hecho a mano como `scripts/depth-logra.mjs`. Los modelos ONNX/WASM se excluyen del build en `astro.config.mjs`.

## Crecimiento orgánico (SEO)

Lo que ya viene incluido:

| Pieza | Dónde |
| --- | --- |
| Títulos y descripciones por página, canonical y `hreflang` ES/EN | `src/layouts/Layout.astro` |
| JSON-LD: `WebSite`, `ProfilePage`, `Person` (con estudios, certificaciones y habilidades) y `BlogPosting` | `src/lib/seo.ts` |
| Favicon, íconos de app (iOS/Android, maskable) e imágenes para compartir 1200×630 en JPG | `public/` y `public/og/` (`pnpm brand` los regenera desde `favicon.svg` e `icon.svg`) |
| Sitemap con alternativas por idioma (excluye la redirección y el blog vacío) | `@astrojs/sitemap` en `astro.config.mjs` |
| `robots.txt`, `humans.txt` y `site.webmanifest` | `public/` |
| `llms.txt` para buscadores con IA, generado desde tus datos | `src/pages/llms.txt.ts` |
| Blog bilingüe con RSS, tiempo de lectura y traducciones enlazadas | `src/content/blog/`, `src/pages/[lang]/` |

### Pasos después de desplegar

1. **Google Search Console:**
   1. Agrega la propiedad y copia el valor de la etiqueta HTML en `PUBLIC_GOOGLE_SITE_VERIFICATION` (en Vercel).
   2. Vuelve a desplegar y verifica.
   3. Envía `https://<tu-dominio>/sitemap-index.xml`.
2. **Bing Webmaster Tools:** igual, con `PUBLIC_BING_SITE_VERIFICATION`. También puedes importar desde Search Console.
3. **Analítica sin cookies:** ya viene instalada (`@vercel/analytics`). Solo verifica que *Web Analytics* esté activado en el panel de Vercel.
4. **LinkedIn:**
   - Pon la URL del portafolio en tu perfil (sección *Contacto* y *Destacados*).
   - Usa el [Post Inspector](https://www.linkedin.com/post-inspector/) para refrescar la vista previa.
5. **Dominio propio (recomendado):** cámbialo en `astro.config.mjs`, `src/i18n/data.ts` y `public/robots.txt`.

### Publicar un artículo

1. Copia `src/content/blog/es/plantilla-articulo.md` con un nombre descriptivo (será la URL), p. ej. `spec-driven-development.md`.
2. Escribe y cambia `draft: true` a `draft: false`.
3. Opcional: crea la versión en inglés con **el mismo nombre** en `src/content/blog/en/`.

El enlace "Blog" aparece en el menú en cuanto hay un artículo publicado. En `pnpm dev` los borradores sí se ven, marcados como "Borrador".

Ideas de temas que posicionan bien para tu perfil:
- Decisiones de arquitectura con NestJS.
- Spec-Driven Development en la práctica.
- Cómo evaluar agentes de IA.
- Migrar a TypeScript estricto.
- Liderar equipos remotos.

## Seguridad

- **Headers** (`vercel.json`): `Content-Security-Policy` (`script-src 'self'`), HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y COOP.
- **Sin scripts inline:** `assetsInlineLimit: 0`; el tema y la redirección usan archivos de `public/`.
- **Dependencias:**
  - Versiones fijadas con `pnpm-lock.yaml`.
  - `pnpm.overrides` para parches de dependencias transitivas.
  - `pnpm audit` en CI y Dependabot semanal.
- **Privacidad:** el email se arma en el cliente. No hay formularios ni cookies. La analítica es Vercel Web Analytics, sin cookies y sin datos personales.

## Despliegue

1. Importa el repositorio en [Vercel](https://vercel.com/new); detecta Astro automáticamente.
2. Build `pnpm build` · Output `dist`. Las variables de entorno son opcionales (ver `.env.example`).
3. Dominio: `pacoacosta.dev` (configurado en `astro.config.mjs`, `src/i18n/data.ts`, `public/robots.txt` y `scripts/brand.mjs`).

Cada push a `master` pasa por CI (`.github/workflows/ci.yml`): auditoría, chequeo de tipos y build.

## Licencia

Código © Francisco Nakú Acosta Zárate. El contenido personal (textos, fotos y capturas) no se puede reutilizar sin permiso.
