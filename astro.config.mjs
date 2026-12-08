// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { readdir, rm } from "node:fs/promises";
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

// https://astro.build/config
export default defineConfig({
  site: "https://francisco-acosta.vercel.app",
  trailingSlash: "always",
  integrations: [
    stripDepthModels,
    sitemap({
      i18n: { defaultLocale: "es", locales: { es: "es-MX", en: "en-US" } },
    }),
  ],
  // Sin scripts inline: permite una CSP estricta (script-src 'self').
  vite: { plugins: [tailwindcss()], build: { assetsInlineLimit: 0 } },
});
