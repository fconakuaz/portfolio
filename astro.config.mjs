// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { readdir, readFile, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// img-auto-parallax referencia modelos ONNX y el WASM de onnxruntime (~50 MB).
// Usamos mapas de profundidad precalculados (`pnpm depth`), así que nunca se
// descargan: los quitamos del build para no subirlos a Vercel.
/** @type {import("astro").AstroIntegration} */
const stripDepthModels = {
  name: "strip-depth-models",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const assets = fileURLToPath(new URL("_astro/", dir));
      const files = (await readdir(assets)).filter((f) => /\.(onnx|wasm)$/.test(f));
      await Promise.all(files.map((f) => rm(assets + f)));
      logger.info(`Removed ${files.length} unused model/wasm files`);
    },
  },
};

// ¿Hay artículos publicados? Si no, el índice del blog (noindex) no entra al sitemap.
const blogDir = new URL("./src/content/blog/", import.meta.url);
const hasPublishedPosts = await (async () => {
  for (const lang of ["es", "en"]) {
    const dir = new URL(`${lang}/`, blogDir);
    const files = await readdir(dir).catch(() => []);
    for (const f of files.filter((x) => /\.mdx?$/.test(x))) {
      if (!/^draft:\s*true\s*$/m.test(await readFile(new URL(f, dir), "utf8"))) return true;
    }
  }
  return false;
})();

// https://astro.build/config
export default defineConfig({
  site: "https://francisco-acosta.vercel.app",
  trailingSlash: "always",
  integrations: [
    stripDepthModels,
    sitemap({
      // La raíz solo redirige por idioma; el blog vacío no se indexa.
      filter: (page) => page !== "https://francisco-acosta.vercel.app/" && (hasPublishedPosts || !page.includes("/blog/")),
      i18n: { defaultLocale: "es", locales: { es: "es-MX", en: "en-US" } },
    }),
  ],
  // Sin scripts inline: permite una CSP estricta (script-src 'self').
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
