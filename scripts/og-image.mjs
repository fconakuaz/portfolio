#!/usr/bin/env node
// Genera las imágenes para redes sociales (Open Graph, 1200×630) en public/og/.
// Uso: pnpm og   (requiere Google Chrome instalado; ruta configurable con CHROME_PATH)
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const root = resolve(import.meta.dirname, "..");
const file = (p) => pathToFileURL(join(root, p)).href;
const font = file("node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2");

const COPY = {
  es: { role: "Senior Full Stack & AI Software Engineer · Technical Lead", line: "18+ años creando software · Xalapa, México · Remoto" },
  en: { role: "Senior Full Stack & AI Software Engineer · Technical Lead", line: "18+ years building software · Xalapa, Mexico · Remote" },
};
const STACK = ["TypeScript", "React", "Next.js", "NestJS", "Node.js", "AWS", "Azure", "AI agents"];

mkdirSync(join(root, "public/og"), { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "og-"));

for (const [lang, c] of Object.entries(COPY)) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Onest; src: url("${font}") format("woff2"); font-weight: 100 900; }
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; font-family: Onest, sans-serif; color: #e5e5e5; overflow: hidden;
    background: radial-gradient(70% 90% at 0% 0%, rgba(253,230,138,.18), transparent 60%),
                radial-gradient(60% 80% at 100% 100%, rgba(125,211,252,.16), transparent 60%), #08080b; }
  .grid { position: absolute; inset: 0; opacity: .35;
    background-image: radial-gradient(rgba(255,255,255,.18) 1.2px, transparent 1.2px); background-size: 28px 28px;
    mask-image: radial-gradient(ellipse at 70% 40%, black 10%, transparent 70%); }
  .wrap { position: relative; display: flex; height: 100%; padding: 72px 80px; gap: 56px; align-items: center; }
  .photo { width: 300px; height: 300px; border-radius: 50%; object-fit: cover; flex: none;
    border: 6px solid rgba(255,255,255,.1); box-shadow: 0 0 0 2px rgba(253,230,138,.5), 0 30px 80px rgba(0,0,0,.6); }
  h1 { font-size: 76px; font-weight: 800; color: #fff; letter-spacing: -1.5px; line-height: 1; }
  .role { margin-top: 18px; font-size: 30px; color: #fde68a; }
  .line { margin-top: 14px; font-size: 24px; opacity: .8; }
  .chips { margin-top: 34px; display: flex; flex-wrap: wrap; gap: 10px; }
  .chip { font-size: 20px; padding: 8px 16px; border-radius: 999px; border: 1px solid rgba(255,255,255,.15); background: rgba(255,255,255,.05); }
  .logo { position: absolute; right: 56px; top: 48px; width: 64px; height: 64px; }
  </style></head><body><div class="grid"></div>
  <img class="logo" src="${file("public/favicon.svg")}">
  <div class="wrap">
    <img class="photo" src="${file("public/paco.jpg")}">
    <div>
      <h1>Francisco Acosta</h1>
      <p class="role">${c.role}</p>
      <p class="line">${c.line}</p>
      <div class="chips">${STACK.map((s) => `<span class="chip">${s}</span>`).join("")}</div>
    </div>
  </div></body></html>`;
  const page = join(tmp, `og-${lang}.html`);
  writeFileSync(page, html);
  const out = join(root, `public/og/og-${lang}.png`);
  execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--window-size=1200,630", "--virtual-time-budget=2000", `--screenshot=${out}`, pathToFileURL(page).href,
  ], { stdio: "ignore" });
  console.log(`✓ public/og/og-${lang}.png`);
}
