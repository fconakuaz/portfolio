#!/usr/bin/env node
// Genera el mapa de profundidad precalculado para <img-auto-parallax>.
// Uso: pnpm depth public/paco.jpg   →  public/paco.depth.png
// Así el navegador no descarga el modelo (5–19 MB) ni necesita WebGPU:
// el efecto se dibuja con WebGL a partir de este PNG.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateSync, crc32 } from "node:zlib";
import * as ort from "onnxruntime-web";
import {
  depthMapPath, jointBilateralUpsample, nearnessToRgba, normalizeDepth, resizeRgba, rgbaToNchw,
} from "img-auto-parallax/internal";

const input = process.argv[2];
if (!input) {
  console.error("Uso: pnpm depth <imagen.jpg>");
  process.exit(1);
}

// 1) Decodificar la imagen a RGBA con `sips` (macOS) → BMP de 32 bits.
const tmp = join(mkdtempSync(join(tmpdir(), "depth-")), "img.bmp");
execFileSync("sips", ["-s", "format", "bmp", input, "--out", tmp], { stdio: "ignore" });
const bmp = readFileSync(tmp);
const off = bmp.readUInt32LE(10), w = bmp.readInt32LE(18), hRaw = bmp.readInt32LE(22), bpp = bmp.readUInt16LE(28);
const h = Math.abs(hRaw), bottomUp = hRaw > 0, bytes = bpp / 8, stride = Math.ceil((w * bytes) / 4) * 4;
const rgba = new Uint8ClampedArray(w * h * 4);
for (let y = 0; y < h; y++) {
  const row = off + (bottomUp ? h - 1 - y : y) * stride;
  for (let x = 0; x < w; x++) {
    const s = row + x * bytes, d = (y * w + x) * 4;
    rgba[d] = bmp[s + 2]; rgba[d + 1] = bmp[s + 1]; rgba[d + 2] = bmp[s]; rgba[d + 3] = 255;
  }
}

// 2) Inferencia con FastDepth (incluido en el paquete), en CPU/WASM.
const require = createRequire(import.meta.url);
const modelPath = require.resolve("img-auto-parallax/models/fastdepth-320x256.onnx");
const [mw, mh] = [320, 256];
const nchw = rgbaToNchw(resizeRgba(rgba, w, h, mw, mh), mw, mh, "unit");
ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(readFileSync(modelPath));
const out = await session.run({ "input.1": new ort.Tensor("float32", nchw, [1, 3, mh, mw]) });
const near = normalizeDepth(out["424"].data, { kind: "metric", near: 0.6, far: 8 });

// 3) Escalar a la resolución de la foto siguiendo sus bordes y guardar como PNG gris.
const depth = nearnessToRgba(jointBilateralUpsample(near, mw, mh, rgba, w, h), 64);
const png = encodePng(depth, w, h);
const dest = depthMapPath(input);
writeFileSync(dest, png);
console.log(`✓ ${dest} (${w}×${h})`);

function encodePng(px, width, height) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(px.buffer, y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0)),
  ]);
}
