# Portafolio — Francisco Acosta

Sitio personal bilingüe (ES/EN), construido con **Astro 7**, **Tailwind CSS 4** y **anime.js 5**, desplegado en **Vercel**.

## Desarrollo

```sh
nvm use          # Node 24 (ver .nvmrc)
pnpm install
pnpm dev         # http://localhost:4321/es/
pnpm build       # astro check + build estático en dist/
pnpm preview
```

## Dónde editar el contenido

Todo el contenido está en **`src/i18n/data.ts`**:

| Qué | Constante |
| --- | --- |
| Datos de contacto | `SITE` |
| Habilidades, nube/AWS e IA | `SKILL_GROUPS`, `CLOUD`, `AI_GROUPS` |
| Experiencia laboral | `JOBS` |
| Proyectos | `PROJECTS` (plantilla `Project`: captura real con `image` o ilustración con `art`) |
| Liderazgo, ADR de ejemplo, comunicación técnica | `LEADERSHIP`, `ADR`, `COMMUNICATION` |
| Educación y certificaciones | `EDUCATION`, `CERTS` |
| Textos de interfaz por idioma | `t.es`, `t.en` |

Regla: no se publican métricas, empleos ni certificaciones que no sean reales, ni detalles confidenciales de clientes.

Para agregar un proyecto, añade un objeto `Project` y llena solo los campos que quieras mostrar. Las capturas van en `public/projects/`.

## Imágenes con parallax 3D

Las imágenes con `data-parallax` se vuelven `<img-auto-parallax>` en el cliente. Para no descargar el modelo de IA en cada visita, el mapa de profundidad se genera una vez en local (requiere macOS por `sips`):

```sh
pnpm depth public/projects/foto.jpg   # → public/projects/foto.depth.png (fotos reales)
node scripts/depth-logra.mjs public/projects/logra.depth.png   # capturas: mapa hecho a mano
```

Después, en el proyecto: `image: { src, depth, alt }`. Una captura de pantalla no tiene profundidad real; para esas conviene un mapa por planos como `scripts/depth-logra.mjs`. Los modelos ONNX/WASM se excluyen del build (`astro.config.mjs`).

## Idioma

- `/es/` y `/en/` son páginas estáticas.
- `/` redirige según `Accept-Language` (reglas en `vercel.json`) y, fuera de Vercel, según `navigator.language` (`public/redirect.js`).

## Seguridad

- Headers en `vercel.json`: CSP sin scripts inline, HSTS, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP.
- El email se arma en el cliente para reducir el scraping.
- Animaciones con mejora progresiva: el contenido es visible sin JS y se respeta `prefers-reduced-motion`.
- CI (`.github/workflows/ci.yml`): `pnpm audit` + `astro check` + build. Dependabot semanal.

## Despliegue (Vercel)

1. Importa el repositorio en Vercel (framework: Astro, detectado automáticamente).
2. Build: `pnpm build` · Output: `dist`.
3. Si usas otro dominio, actualiza `site` en `astro.config.mjs`, `SITE.url` en `src/i18n/data.ts` y `public/robots.txt`.

No se requieren variables de entorno.
