// Mapa de profundidad hecho a mano para la captura de Logra (una captura de pantalla
// no tiene profundidad real, así que se definen planos: fondo, ventana, elementos).
// Uso: node scripts/depth-logra.mjs public/projects/logra.depth.png
import { writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";
const W = 1920, H = 1080;
const px = Buffer.alloc(W * H * 4);
const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
// rectángulo suave: 1 dentro, 0 fuera, con borde difuminado f
const box = (x, y, x0, y0, x1, y1, f) => smooth(x0 - f, x0 + f, x) * (1 - smooth(x1 - f, x1 + f, x)) * smooth(y0 - f, y0 + f, y) * (1 - smooth(y1 - f, y1 + f, y));
const ell = (x, y, cx, cy, rx, ry, f) => 1 - smooth(1 - f, 1 + f, Math.hypot((x - cx) / rx, (y - cy) / ry));
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  let v = 0.12 + 0.08 * (y / H);                          // fondo
  v = Math.max(v, 0.5 * box(x, y, 328, 160, 2100, 1200, 6)); // ventana del navegador
  v = Math.max(v, 0.62 * box(x, y, 720, 410, 1170, 650, 25)); // logo LOGRA
  v = Math.max(v, 0.7 * box(x, y, 1160, 450, 1465, 580, 12)); // botón
  v = Math.max(v, 0.82 * ell(x, y, 1600, 535, 190, 175, 0.15)); // globo / manos
  v = Math.max(v, 0.95 * box(x, y, 1013, 776, 1443, 1022, 8)); // tarjeta contador
  const g = Math.round(Math.min(1, v) * 255), i = (y * W + x) * 4;
  px[i] = px[i + 1] = px[i + 2] = g; px[i + 3] = 255;
}
const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td) >>> 0); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]));
