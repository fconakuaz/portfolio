#!/usr/bin/env node
// Genera los recursos de marca a partir de los SVG de public/:
//   favicon-32.png, apple-touch-icon.png (180), icon-192.png, icon-512.png,
//   icon-maskable-512.png y las imágenes para compartir og/og-{es,en}.jpg (1200×630).
// Uso: pnpm brand   (requiere Google Chrome; ruta configurable con CHROME_PATH; usa `sips` de macOS para JPG)
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const root = resolve(import.meta.dirname, "..");
const file = (p) => pathToFileURL(join(root, p)).href;
const tmp = mkdtempSync(join(tmpdir(), "brand-"));

/** Renderiza un HTML a PNG con Chrome (fondo transparente). */
function render(html, w, h, out) {
  const page = join(tmp, `p-${w}x${h}-${Math.random().toString(36).slice(2)}.html`);
  writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0}html,body{width:${w}px;height:${h}px;overflow:hidden;background:transparent}</style></head><body>${html}</body></html>`);
  execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--default-background-color=00000000", `--window-size=${w},${h}`, "--virtual-time-budget=1500",
    `--screenshot=${out}`, pathToFileURL(page).href,
  ], { stdio: "ignore" });
}
const img = (src, size) => `<img src="${file(src)}" width="${size}" height="${size}" style="display:block">`;
const onBg = (src, size) => `<div style="width:${size}px;height:${size}px;background:#08080b">${img(src, size)}</div>`;

// ---------- Íconos ----------
render(img("public/favicon.svg", 32), 32, 32, join(root, "public/favicon-32.png"));
render(onBg("public/icon.svg", 180), 180, 180, join(root, "public/apple-touch-icon.png")); // iOS aplica su propia máscara
render(img("public/icon.svg", 192), 192, 192, join(root, "public/icon-192.png"));
render(img("public/icon.svg", 512), 512, 512, join(root, "public/icon-512.png"));
render(onBg("public/icon.svg", 512), 512, 512, join(root, "public/icon-maskable-512.png")); // fondo a sangre para Android
console.log("✓ íconos");

// ---------- Imágenes para compartir (WhatsApp, LinkedIn, X…) ----------
// Composición centrada: el recorte cuadrado que hacen algunas apps sigue mostrando foto y nombre.
const font = file("node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2");
const COPY = {
  es: { stack: "18+ años · TypeScript · React · NestJS · IA · AWS", where: "Xalapa · MX · Remoto" },
  en: { stack: "18+ years · TypeScript · React · NestJS · AI · AWS", where: "Xalapa · MX · Remote" },
};
const ROLE = "Senior Full Stack &amp; AI Software Engineer · Technical Lead";
const COLORS = ["#fde68a", "#fbbf24", "#fb923c", "#f472b6", "#a78bfa", "#60a5fa", "#38bdf8", "#34d399"];
const ring = (() => {
  const C = 150, R = 136;
  const p = (deg) => { const a = ((deg - 90) * Math.PI) / 180; return [C + R * Math.cos(a), C + R * Math.sin(a)]; };
  return COLORS.map((c, i) => {
    const [x1, y1] = p(i * 45 + 4), [x2, y2] = p((i + 1) * 45 - 4);
    return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${c}"/>`;
  }).join("");
})();

mkdirSync(join(root, "public/og"), { recursive: true });
for (const [lang, c] of Object.entries(COPY)) {
  const html = `<style>
    @font-face { font-family: Onest; src: url("${font}") format("woff2"); font-weight: 100 900; }
    .og { position: relative; width: 1200px; height: 630px; overflow: hidden; font-family: Onest, sans-serif; color: #e5e5e5; text-align: center;
      background: radial-gradient(60% 80% at 12% 0%, rgba(253,230,138,.16), transparent 60%), radial-gradient(55% 75% at 92% 100%, rgba(125,211,252,.14), transparent 60%), #07070a; }
    .grid { position: absolute; inset: 0; opacity: .5; background-image: radial-gradient(rgba(255,255,255,.12) 1.2px, transparent 1.2px); background-size: 26px 26px;
      -webkit-mask-image: radial-gradient(ellipse at 50% 35%, black 0%, transparent 65%); }
    .badge { position: absolute; left: 50%; top: 26px; width: 300px; height: 300px; transform: translateX(-50%); }
    .photo { position: absolute; left: 50%; top: 74px; width: 204px; height: 204px; border-radius: 50%; object-fit: cover; transform: translateX(-50%);
      box-shadow: 0 0 0 4px #07070a, 0 0 0 6px rgba(253,230,138,.7), 0 24px 70px rgba(0,0,0,.6); }
    h1 { position: absolute; top: 340px; width: 100%; font-size: 76px; font-weight: 800; letter-spacing: -2px; color: #fff; line-height: 1; }
    .role { position: absolute; top: 436px; width: 100%; font-size: 30px; font-weight: 500; color: #fde68a; }
    .stack { position: absolute; top: 494px; width: 100%; font: 600 18px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 3px; text-transform: uppercase; color: #7dd3fc; }
    .foot { position: absolute; bottom: 30px; left: 48px; right: 48px; display: flex; align-items: center; justify-content: space-between;
      font: 500 16px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 1px; color: rgba(255,255,255,.55); }
    .foot img { width: 44px; height: 44px; }
  </style>
  <div class="og">
    <div class="grid"></div>
    <svg class="badge" viewBox="0 0 300 300" fill="none" stroke-width="7" stroke-linecap="round" style="filter: drop-shadow(0 0 10px rgba(253,230,138,.35))">${ring}</svg>
    <img class="photo" src="${file("public/paco.jpg")}">
    <h1>Francisco Acosta</h1>
    <p class="role">${ROLE}</p>
    <p class="stack">${c.stack}</p>
    <div class="foot"><img src="${file("public/icon.svg")}"><span>pacoacosta.dev</span><span>${c.where}</span></div>
  </div>`;
  const png = join(tmp, `og-${lang}.png`);
  render(html, 1200, 630, png);
  // JPG ligero: WhatsApp no muestra la vista previa grande si la imagen pesa demasiado.
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "84", png, "--out", join(root, `public/og/og-${lang}.jpg`)], { stdio: "ignore" });
  console.log(`✓ public/og/og-${lang}.jpg`);
}
rmSync(tmp, { recursive: true, force: true });
