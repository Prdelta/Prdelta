// Genera avatar pixel-art 16x16 → PNG 256x256 (encoder PNG manual con zlib de Node)
const fs = require("fs");
const zlib = require("zlib");

// ---- grilla 16x16 ----
// .=transparente H=pelo h=pelo brillo S=piel s=piel sombra E=ojo M=boca
// C=capa c=capa sombra
const GRID = [
  ".....HHHHHH.....",
  "...HHHHHHHHHH...",
  "..HHHHHHHHHHHH..",
  ".HHhHHHHHHHHHHH.",
  ".HHSSSSSSSSSSHH.",
  ".HHSSSSSSSSSSHH.",
  ".HHSESSSSSSESHH.",
  ".HHSSSSSSSSSSHH.",
  ".HHSSSSMMSSSSHH.",
  "..HSSSSSSSSSSH..",
  "....SSSSSSSS....",
  "..CCCCCCCCCCCC..",
  ".CCCCCCCCCCCCCC.",
  "CCCCCCCCCCCCCCCC",
  "CCCCCssssCCCCCCC",
  "CCCCcssssssCCCCC",
];
const COLORS = {
  H: [0x24, 0x1a, 0x3d], h: [0x4c, 0x3a, 0x78],
  S: [0xf2, 0xc7, 0x9a], s: [0xdd, 0xa8, 0x7a],
  E: [0x16, 0x21, 0x3e], M: [0xc9, 0x6f, 0x63],
  C: [0x6f, 0x42, 0xc1], c: [0x5a, 0x35, 0xa8],
};
const SCALE = 16; // 16*16 = 256px
const W = 16 * SCALE, H = 16 * SCALE;

// ---- rasterizar ----
const raw = Buffer.alloc(H * (1 + W * 4)); // filtro 0 + RGBA por fila
for (let y = 0; y < H; y++) {
  const rowOff = y * (1 + W * 4);
  raw[rowOff] = 0; // filter: none
  const gy = Math.floor(y / SCALE);
  for (let x = 0; x < W; x++) {
    const gx = Math.floor(x / SCALE);
    const ch = GRID[gy][gx];
    const off = rowOff + 1 + x * 4;
    if (ch === "." || !COLORS[ch]) {
      raw[off] = 0; raw[off + 1] = 0; raw[off + 2] = 0; raw[off + 3] = 0;
    } else {
      const [r, g, b] = COLORS[ch];
      raw[off] = r; raw[off + 1] = g; raw[off + 2] = b; raw[off + 3] = 255;
    }
  }
}

// ---- encoder PNG ----
let table = null;
function crc32(buf) {
  if (!table) {
    table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;  // bit depth
ihdr[9] = 6;  // color type RGBA
ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
fs.writeFileSync("preview/avatar-pixel.png", png);

// ---- versión SVG (misma grilla, por si acaso) ----
let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" shape-rendering="crispEdges">`;
for (let y = 0; y < 16; y++)
  for (let x = 0; x < 16; x++) {
    const ch = GRID[y][x];
    if (ch === "." || !COLORS[ch]) continue;
    const [r, g, b] = COLORS[ch];
    svg += `<rect x="${x * 16}" y="${y * 16}" width="16" height="16" fill="rgb(${r},${g},${b})"/>`;
  }
svg += `</svg>`;
fs.writeFileSync("preview/avatar-pixel.svg", svg);

console.log("OK: avatar-pixel.png (" + png.length + " bytes), avatar-pixel.svg");