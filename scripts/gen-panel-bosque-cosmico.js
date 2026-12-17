// Genera las piezas SVG del panel cósmico (Proyectos, ODIN, Tech Stack, Core + ciudad)
// que el README apila alineadas para conservar los enlaces clicables.
// Uso: node scripts/gen-panel-bosque-cosmico.js
const fs = require("fs");
const path = require("path");

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (v) => (Math.round(v * 10) / 10).toString();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- fuente pixel 5x7 completa ----------
const FONT = {
  A: [".XXX.", "X...X", "X...X", "XXXXX", "X...X", "X...X", "X...X"],
  B: ["XXXX.", "X...X", "X...X", "XXXX.", "X...X", "X...X", "XXXX."],
  C: [".XXXX", "X....", "X....", "X....", "X....", "X....", ".XXXX"],
  D: ["XXXX.", "X...X", "X...X", "X...X", "X...X", "X...X", "XXXX."],
  E: ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "XXXXX"],
  F: ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "X...."],
  G: [".XXXX", "X....", "X....", "X..XX", "X...X", "X...X", ".XXXX"],
  H: ["X...X", "X...X", "X...X", "XXXXX", "X...X", "X...X", "X...X"],
  I: ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "XXXXX"],
  J: ["..XXX", "...X.", "...X.", "...X.", "...X.", "X..X.", ".XX.."],
  K: ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"],
  L: ["X....", "X....", "X....", "X....", "X....", "X....", "XXXXX"],
  M: ["X...X", "XX.XX", "X.X.X", "X...X", "X...X", "X...X", "X...X"],
  N: ["X...X", "XX..X", "X.X.X", "X..XX", "X...X", "X...X", "X...X"],
  O: [".XXX.", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
  P: ["XXXXX", "X...X", "X...X", "XXXXX", "X....", "X....", "X...."],
  Q: [".XXX.", "X...X", "X...X", "X...X", "X.X.X", "X..X.", ".XX.X"],
  R: ["XXXXX", "X...X", "X...X", "XXXXX", "X.X..", "X..X.", "X...X"],
  S: [".XXXX", "X....", "X....", ".XXX.", "....X", "....X", "XXXX."],
  T: ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "..X.."],
  U: ["X...X", "X...X", "X...X", "X...X", "X...X", "X...X", ".XXX."],
  V: ["X...X", "X...X", "X...X", "X...X", "X...X", ".X.X.", "..X.."],
  W: ["X...X", "X...X", "X...X", "X...X", "X.X.X", "XX.XX", "X...X"],
  X: ["X...X", "X...X", ".X.X.", "..X..", ".X.X.", "X...X", "X...X"],
  Y: ["X...X", "X...X", ".X.X.", "..X..", "..X..", "..X..", "..X.."],
  Z: ["XXXXX", "....X", "...X.", "..X..", ".X...", "X....", "XXXXX"],
  0: [".XXX.", "X...X", "X..XX", "X.X.X", "XX..X", "X...X", ".XXX."],
  1: ["..X..", ".XX..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
  2: [".XXX.", "X...X", "....X", "...X.", "..X..", ".X...", "XXXXX"],
  3: ["XXXXX", "...X.", "..X..", "...X.", "....X", "X...X", ".XXX."],
  4: ["...X.", "..XX.", ".X.X.", "X..X.", "XXXXX", "...X.", "...X."],
  5: ["XXXXX", "X....", "XXXX.", "....X", "....X", "X...X", ".XXX."],
  6: ["..XX.", ".X...", "X....", "XXXX.", "X...X", "X...X", ".XXX."],
  7: ["XXXXX", "....X", "...X.", "..X..", ".X...", ".X...", ".X..."],
  8: [".XXX.", "X...X", "X...X", ".XXX.", "X...X", "X...X", ".XXX."],
  9: [".XXX.", "X...X", "X...X", ".XXXX", "....X", "...X.", ".XX.."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", "XXXXX", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..X.."],
  _: [".....", ".....", ".....", ".....", ".....", ".....", "XXXXX"],
  ":": [".....", "..X..", ".....", ".....", ".....", "..X..", "....."],
  "/": ["....X", "....X", "...X.", "..X..", ".X...", "X....", "X...."],
  "+": [".....", "..X..", "..X..", "XXXXX", "..X..", "..X..", "....."],
  "·": [".....", ".....", ".....", "..X..", ".....", ".....", "....."],
  "&": [".XX..", "X..X.", "X.X..", ".X...", "X.X.X", "X..X.", ".XX.X"],
  d: ["....X", "....X", ".XXXX", "X...X", "X...X", "X...X", ".XXXX"],
  e: [".....", ".....", ".XXXX", "X...X", "XXXXX", "X....", ".XXXX"],
  l: [".XX..", "..X..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
  t: ["..X..", "..X..", ".XXX.", "..X..", "..X..", "..X..", "..XX."],
  a: [".....", ".....", ".XXX.", "....X", ".XXXX", "X...X", ".XXXX"],
};
function pixelRects(str, x0, y0, s) {
  let out = "";
  const pitch = 6 * s;
  for (let ci = 0; ci < str.length; ci++) {
    const g = FONT[str[ci]] || FONT[str[ci].toUpperCase()];
    if (!g) continue;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++)
        if (g[r][c] === "X")
          out += `<rect x="${x0 + ci * pitch + c * s}" y="${y0 + r * s}" width="${s}" height="${s}"/>`;
  }
  return out;
}
const pixelW = (str, s) => (str.length * 6 - 1) * s;
function pixelText(str, x, y, s, fill, extra = "") {
  return `<g fill="${fill}"${extra}>${pixelRects(str, x, y, s)}</g>`;
}

// franja vertical que se está generando (null = panel completo)
let BAND = null;
const bandHit = (a, b) => !BAND || (b >= BAND[0] - 2 && a <= BAND[1] + 2);

// ---------- cielo ----------
function makeStars(rnd, W, maxY, n) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * maxY);
    const k = rnd();
    const col = k > 0.93 ? "#ffe9a8" : (k > 0.6 ? "#cfe9ff" : "#ffffff");
    const dur = (2.5 + rnd() * 3).toFixed(1), beg = (rnd() * 4).toFixed(1);
    const anim = k > 0.5 ? `<animate attributeName="opacity" values="1;${r1(0.2 + rnd() * 0.2)};1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>` : "";
    let s = "";
    if (k > 0.96) {
      s = `<g><animate attributeName="opacity" values="1;0.4;1" dur="${(2.8 + rnd() * 2).toFixed(1)}s" begin="${beg}s" repeatCount="indefinite"/>` +
        `<rect x="${x - 2}" y="${y}" width="7" height="1" fill="${col}"/><rect x="${x}" y="${y - 2}" width="1" height="7" fill="${col}"/></g>`;
    } else if (k > 0.78) {
      s = `<rect x="${x}" y="${y}" width="2" height="2" fill="${col}">${anim}</rect>`;
    } else {
      s = `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}" opacity="${r1(0.45 + rnd() * 0.35)}">${anim}</rect>`;
    }
    if (bandHit(y - 4, y + 4)) out += s;
  }
  return out;
}
function moonPixel(cx, cy, r) {
  let out = "";
  for (let dy = -r; dy <= r; dy += 4) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 4) * 4;
    if (half <= 0) continue;
    out += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="4" fill="#f2e5b3"/>`;
    if (dy > r * 0.35) out += `<rect x="${cx + half - 8}" y="${cy + dy}" width="8" height="4" fill="#e6d4a0"/>`;
  }
  out += `<rect x="${cx - 8}" y="${cy - 6}" width="6" height="6" fill="#e6d4a0"/>`;
  out += `<rect x="${cx + 3}" y="${cy + 6}" width="5" height="4" fill="#e6d4a0"/>`;
  return out;
}
function planetPixel(cx, cy, r) {
  let o = "";
  o += `<rect x="${cx - r * 2.0}" y="${cy - 8}" width="${r * 4.0}" height="3" fill="#7dd3fc" opacity="0.35"/>`;
  o += `<rect x="${cx - r * 1.7}" y="${cy - 4}" width="${r * 3.4}" height="2" fill="#7dd3fc" opacity="0.25"/>`;
  const bands = ["#93c5fd", "#60a5fa", "#3b82f6", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8"];
  for (let dy = -r; dy <= r; dy += 4) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 4) * 4;
    if (half <= 0) continue;
    const t = (dy + r) / (2 * r);
    o += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="4" fill="${bands[Math.min(bands.length - 1, Math.floor(t * bands.length))]}"/>`;
  }
  o += `<rect x="${cx - r * 0.5}" y="${cy - r * 0.6}" width="${Math.max(4, Math.round(r * 0.28 / 4) * 4)}" height="4" fill="#dbeafe" opacity="0.7"/>`;
  o += `<rect x="${cx - r * 1.6}" y="${cy + 4}" width="${r * 3.2}" height="3" fill="#7dd3fc" opacity="0.5"/>`;
  return o;
}
function ridge(baseY, amp, color, seed, W, step = 4) {
  const rnd = mulberry32(seed);
  const f1 = 0.008 + rnd() * 0.005, f2 = 0.025 + rnd() * 0.012;
  const p1 = rnd() * 6.28, p2 = rnd() * 6.28;
  let out = `<g fill="${color}">`;
  for (let x = 0; x < W; x += step) {
    const h = amp * (0.5 + 0.5 * Math.sin(x * f1 + p1)) * (0.65 + 0.35 * Math.sin(x * f2 + p2));
    const hh = Math.max(4, Math.round(h / 4) * 4);
    out += `<rect x="${x}" y="${baseY - hh}" width="${step}" height="${hh + 4}"/>`;
  }
  return out + `</g>`;
}
function pine(x, gy, h, w, color, trunk = "#0a1628") {
  if (!bandHit(gy - h - 8, gy)) return "";
  let out = `<rect x="${x - 2}" y="${gy - 5}" width="4" height="7" fill="${trunk}"/>`;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const rw = Math.max(4, Math.round((w * (r + 1)) / rows / 2) * 2);
    const rh = Math.ceil(h / rows);
    out += `<rect x="${x - rw / 2}" y="${gy - h + r * rh}" width="${rw}" height="${rh + 1}" fill="${color}"/>`;
  }
  return out;
}
function firefly(x, y, dur, begin) {
  if (!bandHit(y - 8, y + 8)) return "";
  const dx = 2 + (x % 3), dy = 1 + (y % 3);
  const drift = (4.5 + (x % 4) * 0.7).toFixed(1);
  return `<g>` +
    `<animateTransform attributeName="transform" type="translate" values="0,0;${dx},-${dy};-${dx * 0.6},${dy * 0.5};0,0" dur="${drift}s" begin="${begin}s" repeatCount="indefinite"/>` +
    `<rect x="${x - 2}" y="${y - 2}" width="5" height="5" fill="#ffd866" opacity="0.1"/>` +
    `<rect x="${x}" y="${y}" width="2" height="2" fill="#ffe07a">` +
    `<animate attributeName="opacity" values="0.15;1;0.15" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>` +
    `</g>`;
}
function shootingStar(vals, dur, begin) {
  if (!bandHit(0, 100)) return "";
  return `<g opacity="0">` +
    `<animateTransform attributeName="transform" type="translate" values="${vals}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" values="0;0;1;0.9;0;0" keyTimes="0;0.06;0.12;0.25;0.38;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
    `<rect x="0" y="0" width="4" height="4" fill="#ffffff"/><rect x="6" y="1.5" width="3" height="2.5" fill="#bae6fd" opacity="0.6"/>` +
    `<rect x="11" y="3.5" width="3" height="2" fill="#bae6fd" opacity="0.35"/><rect x="16" y="5.5" width="3" height="1.5" fill="#bae6fd" opacity="0"/>` +
    `</g>`;
}

// ---------- torre pixel con arquitectura real (cuerpo + pisos + remates) ----------
// Las proporciones se mantienen creíbles: el ancho manda y los pisos/ventanas van a escala fija.
function tower({
  x, baseY, w, h, seed,
  tiers = [[1, 0.56], [0.8, 0.25], [0.56, 0.14], [0.34, 0.05]],
  sideFrac = 0.14,
  body = "#07152b", sideColor = "#102444",
  edge = "#2dd4bf", edgeOpacity = 0.24,
  lit = 0.07, opScale = 0.9,
  antenna = 0, blinkBegin = 0,
  roofBand = 3, floorLines = true,
  skipBand = null, beacon = true,
}) {
  const rnd = mulberry32(seed);
  const top = baseY - h;
  let o = "";

  // aguja / antena (por detrás del último cuerpo)
  if (antenna > 0 && bandHit(top - antenna - 4, top)) {
    const ax = x + Math.round(w / 2) - 1;
    o += `<rect x="${ax}" y="${top - antenna}" width="2" height="${antenna}" fill="${sideColor}"/>`;
    if (beacon) {
      o += `<rect x="${ax - 1}" y="${top - antenna - 4}" width="4" height="4" fill="#fb7185">` +
        `<animate attributeName="opacity" values="0.15;1;0.15" dur="2.6s" begin="${blinkBegin}s" repeatCount="indefinite"/></rect>`;
    }
  }

  // segmentos con retranqueo (setbacks): de abajo hacia arriba
  const segs = [];
  let yBottom = baseY;
  for (const [wf, hf] of tiers) {
    const tw = Math.max(8, Math.round((w * wf) / 2) * 2);
    const th = Math.max(8, Math.round((h * hf) / 2) * 2);
    const tx = x + Math.round((w - tw) / 2);
    segs.push({ tx, tw, th, y0: yBottom - th, y1: yBottom });
    yBottom -= th;
  }

  for (const s of segs) {
    const { tx, tw, th, y0, y1 } = s;
    const sW = Math.max(2, Math.round(tw * sideFrac));
    const faceW = tw - sW;
    // cara frontal y lateral (volumen)
    if (bandHit(y0, y1)) {
      o += `<rect x="${tx}" y="${y0}" width="${faceW}" height="${th}" fill="${body}"/>`;
      o += `<rect x="${tx + faceW}" y="${y0}" width="${sW}" height="${th}" fill="${sideColor}"/>`;
      if (sW >= 3) o += `<rect x="${tx + faceW}" y="${y0}" width="1" height="${th}" fill="#ffffff" opacity="0.07"/>`;
    }

    // líneas de piso a escala
    if (floorLines) {
      for (let yy = y0 + 12; yy < y1 - 4; yy += 12) {
        if (!bandHit(yy, yy + 1)) continue;
        o += `<rect x="${tx}" y="${yy}" width="${faceW}" height="1" fill="#030a16" opacity="0.26"/>`;
        o += `<rect x="${tx + faceW}" y="${yy}" width="${sW}" height="1" fill="#030a16" opacity="0.2"/>`;
      }
    }

    // ventanas (rejilla centrada, tamaño fijo 3x4); se consumen los mismos randoms en cada franja
    const cols = [];
    if (faceW < 16) {
      cols.push(tx + Math.round((faceW - 3) / 2));
    } else {
      const n = Math.floor((faceW - 6) / 9);
      const used = (n - 1) * 9 + 3;
      const start = tx + Math.round((faceW - used) / 2);
      for (let i = 0; i < n; i++) cols.push(start + i * 9);
    }
    const nRows = Math.floor((th - 15) / 12);
    if (nRows > 0) {
      const usedR = (nRows - 1) * 12 + 4;
      const startR = y0 + Math.round((th - usedR) / 2);
      for (let r = 0; r < nRows; r++) {
        const wy = startR + r * 12;
        if (skipBand && wy > skipBand[0] && wy < skipBand[1]) continue;
        const rowVis = bandHit(wy, wy + 4);
        for (const wx of cols) {
          if (rnd() < lit) {
            const warm = rnd() < 0.34;
            const col = warm ? "#fcd34d" : "#67e8f9";
            const op = r1((0.32 + rnd() * 0.34) * opScale);
            let wsvg;
            if (rnd() < 0.06) {
              const dur = (3 + rnd() * 2.5).toFixed(1), beg = (rnd() * 3).toFixed(1);
              wsvg = `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${col}" opacity="${op}">` +
                `<animate attributeName="opacity" values="${op};0.15;${op}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></rect>`;
            } else {
              wsvg = `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${col}" opacity="${op}"/>`;
            }
            if (rowVis) o += wsvg;
          }
        }
      }
    }

    // remate de cada cuerpo: azotea + filo teal + sombra bajo el pretil
    if (roofBand > 0 && bandHit(y0, y0 + roofBand)) o += `<rect x="${tx}" y="${y0}" width="${tw}" height="${roofBand}" fill="${sideColor}"/>`;
    if (bandHit(y0, y0 + 5)) {
      o += `<rect x="${tx}" y="${y0}" width="${tw}" height="1.5" fill="${edge}" opacity="${edgeOpacity}"/>`;
      o += `<rect x="${tx}" y="${y0 + Math.max(roofBand, 2)}" width="${faceW}" height="1" fill="#030a16" opacity="0.45"/>`;
    }
  }
  return o;
}

// ---------- silueta baja del horizonte ----------
function skylineBlock({ x, baseY, w, h, seed, body = "#0f223e", edgeOpacity = 0.22, lit = 0.12, opScale = 0.8 }) {
  const rnd = mulberry32(seed), top = baseY - h;
  let o = "";
  if (bandHit(top, baseY)) o += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${body}"/>`;
  if (rnd() < 0.55) {
    const pw = Math.max(8, Math.round((w * (0.28 + rnd() * 0.22)) / 2) * 2);
    const ph = 4 + Math.floor(rnd() * 8);
    const px = x + Math.round((w - pw) / 2);
    if (bandHit(top - ph, top + 1)) {
      o += `<rect x="${px}" y="${top - ph}" width="${pw}" height="${ph + 1}" fill="${body}"/>`;
      o += `<rect x="${px}" y="${top - ph}" width="${pw}" height="1" fill="#14b8a6" opacity="${edgeOpacity}"/>`;
    }
  }
  if (bandHit(top, top + 2)) o += `<rect x="${x}" y="${top}" width="${w}" height="1.2" fill="#14b8a6" opacity="${edgeOpacity}"/>`;
  for (let wy = top + 8; wy < baseY - 6; wy += 10) {
    const vis = bandHit(wy, wy + 3);
    for (let wx = x + 5; wx < x + w - 5; wx += 8)
      if (rnd() < lit) {
        const col = rnd() < 0.7 ? "#67e8f9" : "#fcd34d";
        const op = r1((0.2 + rnd() * 0.22) * opScale);
        if (vis) o += `<rect x="${wx}" y="${wy}" width="2.5" height="3" fill="${col}" opacity="${op}"/>`;
      }
  }
  return o;
}

// ---------- iconos pixel 11x11 ----------
const ICONS = {
  rocket: [".....X.....", "....XXX....", "....XXX....", "...XXXXX...", "...XXXXX...", "..XXXXXXX..", "..XX.X.XX..", ".X...X...X.", ".....X.....", "....X.X....", "....X.X...."],
  flask: ["..XXXXXXX..", ".....X.....", ".....X.....", "....XXX....", "....XXX....", "...XXXXX...", "..XXXXXXX..", ".XXXXXXXXX.", ".XXXXXXXXX.", "..XXXXXXX..", "..........."],
  layers: ["....XXX....", "...XXXXX...", "..XXXXXXX..", "...........", "....XXX....", "...XXXXX...", "..XXXXXXX..", "...........", "....XXX....", "...XXXXX...", "..XXXXXXX.."],
  sparkle: [".....X.....", ".....X.....", "....XXX....", "....XXX....", ".XX.XXX.XX.", "XXXXXXXXXXX", ".XX.XXX.XX.", "....XXX....", "....XXX....", ".....X.....", ".....X....."],
  leaf: ["......XXX..", "....XXXXX..", "...XXXXXXX.", "..XXXXXXX..", "..XXXXXX...", ".XXXXXX....", ".XXXXX.....", "XXXXX......", "XXX........", ".X.........", "..........."],
  window: ["XXXXXXXXXXX", "X.........X", "X.XXX.XXX.X", "X.........X", "XXXXXXXXXXX", "X.........X", "X.XXX.XXX.X", "X.........X", "XXXXXXXXXXX", "...........", "..........."],
  chart: [".........X.", ".........X.", ".........X.", ".....X...X.", ".....X...X.", ".X...X...X.", ".X.X.X.X.X.", ".X.X.X.X.X.", ".XXXXXXXXX.", "...........", "..........."],
};
function pixelIcon(name, x, y, s, fill) {
  let out = `<g fill="${fill}">`;
  const m = ICONS[name];
  for (let r = 0; r < m.length; r++)
    for (let c = 0; c < m[r].length; c++)
      if (m[r][c] === "X") out += `<rect x="${x + c * s}" y="${y + r * s}" width="${s}" height="${s}"/>`;
  return out + `</g>`;
}

// ---------- piezas de UI ----------
const SANS = "'Segoe UI','Helvetica Neue',Arial,sans-serif";
const MONO = "Consolas,'Cascadia Mono','Courier New',monospace";
const X0 = 126, X1 = 728;

function sectionHeader({ y, title, icon, accent }) {
  const tile = 28;
  let o = `<rect x="${X0}" y="${y}" width="${tile}" height="${tile}" fill="#0a1b30" stroke="#24506b" stroke-width="1"/>`;
  o += pixelIcon(icon, X0 + 3, y + 3, 2, accent);
  const tx = X0 + tile + 12, ty = y + 4;
  o += pixelText(title, tx + 2, ty + 2, 3, "#0a2b36");
  o += pixelText(title, tx, ty, 3, accent);
  const lx = tx + pixelW(title, 3) + 16;
  if (lx < X1) o += `<rect x="${lx}" y="${y + tile / 2}" width="${X1 - lx}" height="1" fill="#1b3b52" opacity="0.75"/>`;
  return o;
}
function dashed(y, color = "#1b3b52") {
  return `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="${color}" stroke-width="1" stroke-dasharray="3 5" opacity="0.8"/>` +
    `<rect x="${X0 + (X1 - X0) / 2 - 2}" y="${y - 2}" width="4" height="4" fill="#2dd4bf" opacity="0.55"/>`;
}
function tagWidth(label, fs = 10.5) {
  let w = 0;
  for (const ch of label) w += (ch === " " ? 0.42 : ch >= "A" && ch <= "Z" ? 0.66 : 0.56);
  return Math.round(w * fs + 18);
}
function tag({ x, y, label, h = 20, fill = "#0d2239", stroke = "#2b5a78", color = "#cfe9ff", dot = null, fs = 10.5, weight = 600 }) {
  const w = tagWidth(label, fs);
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
  let tx = x + 9;
  if (dot) { o += `<rect x="${tx}" y="${y + h / 2 - 2}" width="4" height="4" fill="${dot}"/>`; tx += 8; }
  o += `<text x="${tx}" y="${y + h / 2 + 3.7}" font-family="${SANS}" font-size="${fs}" font-weight="${weight}" fill="${color}" letter-spacing="0.4">${esc(label)}</text>`;
  return { svg: o, w };
}
function tagsRight({ right, y, items, h = 20, gap = 6 }) {
  const widths = items.map((it) => tagWidth(it.label, it.fs || 10.5));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
  let cx = right - total, out = "";
  items.forEach((it, i) => {
    out += tag({ ...it, x: cx, y, h }).svg;
    cx += widths[i] + gap;
  });
  return out;
}

// ---------- fila de proyecto ----------
function projectRow({ y, name, desc, icon, tags }) {
  const h = 54, tile = 28;
  let o = `<rect x="${X0}" y="${y + 11}" width="${tile}" height="${tile}" fill="#0b1c36" stroke="#1e4a63" stroke-width="1"/>`;
  o += pixelIcon(icon, X0 + 3, y + 14, 2, "#5eead4");
  const tx = X0 + tile + 12;
  o += `<text x="${tx}" y="${y + 20}" font-family="${MONO}" font-size="15" font-weight="700" fill="#e6f6ff">${esc(name)}</text>`;
  o += `<text x="${tx}" y="${y + 37}" font-family="${SANS}" font-size="12.2" fill="#93a9bd">${esc(desc)}</text>`;
  o += tagsRight({ right: X1, y: y + 16, items: tags });
  o += `<line x1="${X0}" y1="${y + h - 1}" x2="${X1}" y2="${y + h - 1}" stroke="#1b3b52" stroke-dasharray="2 4" opacity="0.55"/>`;
  return o;
}

// ---------- tiles de tecnología ----------
const TECH = {
  langs: [
    { code: "PY", label: "Python", color: "#2b6a9c" },
    { code: "R", label: "R", color: "#276dc3" },
    { code: "TS", label: "TypeScript", color: "#3178c6" },
    { code: "JS", label: "JavaScript", color: "#f7df1e", ink: "#1b1f24" },
    { code: "JA", label: "Java", color: "#d97706" },
    { code: "SQ", label: "SQL", color: "#336791" },
  ],
  web: [
    { code: "RE", label: "React", color: "#61dafb", ink: "#06121f" },
    { code: "NX", label: "Next.js", color: "#e5e7eb", ink: "#0b1220" },
    { code: "TW", label: "Tailwind", color: "#38bdf8", ink: "#062033" },
    { code: "SP", label: "Spring", color: "#6db33f" },
    { code: "LA", label: "Laravel", color: "#ff2d20" },
    { code: "FL", label: "Flask", color: "#475569", ink: "#e2e8f0" },
    { code: "DO", label: "Docker", color: "#2496ed" },
    { code: "GI", label: "Git", color: "#f05032" },
    { code: "VE", label: "Vercel", color: "#e5e7eb", ink: "#0b1220" },
    { code: "FB", label: "Firebase", color: "#ffca28", ink: "#201a05" },
    { code: "TX", label: "LaTeX", color: "#0d9488" },
  ],
};
function techGrid({ y, items, cell = 50, gap = 4, startX = X0 }) {
  let o = "";
  items.forEach((it, i) => {
    const cx = startX + i * (cell + gap);
    const tx = cx + Math.round((cell - 30) / 2);
    o += `<rect x="${tx}" y="${y}" width="30" height="30" fill="${it.color}"/>`;
    o += `<rect x="${tx}" y="${y}" width="30" height="1" fill="#ffffff" opacity="0.22"/>`;
    const mw = pixelW(it.code, 2);
    o += pixelText(it.code, tx + Math.round((30 - mw) / 2), y + 8, 2, it.ink || "#ffffff");
    o += `<text x="${cx + cell / 2}" y="${y + 43}" text-anchor="middle" font-family="${SANS}" font-size="9.6" font-weight="500" fill="#93a9bd">${esc(it.label)}</text>`;
  });
  return o;
}
function techLabel({ y, text }) {
  return `<text x="${X0}" y="${y}" font-family="${SANS}" font-size="10.5" font-weight="700" fill="#7dd3fc" letter-spacing="1.4">${esc(text)}</text>`;
}
function coreTag({ x, y, label }) {
  const w = tagWidth(label, 11) + 6;
  return {
    w,
    svg: `<rect x="${x}" y="${y}" width="${w}" height="24" fill="#0d2239" stroke="#2b5a78" stroke-width="1"/>` +
      `<rect x="${x + 8}" y="${y + 10}" width="4" height="4" fill="#2dd4bf"/>` +
      `<text x="${x + 17}" y="${y + 16}" font-family="${SANS}" font-size="11" font-weight="600" fill="#cfe9ff">${esc(label)}</text>`,
  };
}
function coreRows({ y, items, gapX = 8, gapY = 8 }) {
  let out = "", cx = X0, cy = y, rowH = 24;
  const maxX = X1;
  for (const it of items) {
    const t = coreTag({ x: cx, y: cy, label: it });
    if (cx + t.w > maxX) { cx = X0; cy += rowH + gapY; }
    const t2 = coreTag({ x: cx, y: cy, label: it });
    out += t2.svg;
    cx += t2.w + gapX;
  }
  return out;
}

// =====================================================================
const PANEL_W = 854, PANEL_H = 812;
const SLICES = [
  { name: "01", y0: 0, y1: 66, link: null, alt: "Proyectos — Kevin Pleyer (PRdelta)" },
  { name: "02", y0: 66, y1: 120, link: "https://github.com/Prdelta/curador_ai", alt: "curador_ai — Multiagente + ESP32 + RAG para riesgo de conservación" },
  { name: "03", y0: 120, y1: 174, link: "https://github.com/Prdelta/Dual-Apps-Manager", alt: "Dual-Apps-Manager — Gestor de escritorio en Rust/egui para herramientas IA" },
  { name: "04", y0: 174, y1: 228, link: "https://github.com/Prdelta/dashboard-ml", alt: "dashboard-ml — 6 algoritmos supervisados interactivos" },
  { name: "05", y0: 228, y1: 358, link: "https://www.labodin.com/", alt: "ODIN Laboratory — Ciencia de datos, IA y software · FINESI-UNA Puno · Red Nacional Labs Innovación Digital (PCM)" },
  { name: "06", y0: 358, y1: PANEL_H, link: null, alt: "Tech Stack: Python, R, TypeScript, JavaScript, Java, SQL, React, Next.js, Tailwind, Spring, Laravel, Flask, Docker, Git, Vercel, Firebase, LaTeX — Core: Diseño Experimental, Machine Learning, Series Temporales, Geoestadística, Full-Stack, APIs, Control de Calidad, Doc. Técnica" },
];

function panelSVG(W = PANEL_W, H = PANEL_H, band = null) {
  BAND = band;
  const rnd = mulberry32(90210);
  const defs = `<defs>
<linearGradient id="pSky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">
  <stop offset="0%" stop-color="#040a1e"/>
  <stop offset="45%" stop-color="#081228"/>
  <stop offset="100%" stop-color="#0c1a36"/>
</linearGradient>
<radialGradient id="pNebT"><stop offset="0%" stop-color="#14b8a6" stop-opacity="0.16"/><stop offset="60%" stop-color="#0d9488" stop-opacity="0.05"/><stop offset="100%" stop-color="#0d9488" stop-opacity="0"/></radialGradient>
<radialGradient id="pNebB"><stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.12"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0"/></radialGradient>
<radialGradient id="pNebM"><stop offset="0%" stop-color="#f472b6" stop-opacity="0.07"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></radialGradient>
<radialGradient id="pPlanetGlow"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
</defs>`;

  const add = (a, b, s) => { if (bandHit(a, b)) o += s; };
  let o = `<rect width="${W}" height="${H}" fill="url(#pSky)"/>`;
  // nebulosas muy suaves
  if (bandHit(-60, 240)) o += `<g><animate attributeName="opacity" values="0.75;1;0.75" dur="14s" repeatCount="indefinite"/><circle cx="140" cy="90" r="150" fill="url(#pNebT)"/></g>`;
  if (bandHit(40, 380)) o += `<g><animate attributeName="opacity" values="0.8;1;0.8" dur="18s" begin="1.4s" repeatCount="indefinite"/><circle cx="690" cy="210" r="170" fill="url(#pNebB)"/></g>`;
  if (bandHit(-40, 160)) o += `<g><animate attributeName="opacity" values="0.7;1;0.7" dur="22s" begin="0.7s" repeatCount="indefinite"/><circle cx="800" cy="60" r="100" fill="url(#pNebM)"/></g>`;
  o += makeStars(rnd, W, 330, 64);
  o += shootingStar("800,18;640,48;480,78", "9", "2.4");
  o += shootingStar("180,40;80,58;-20,76", "11", "8.5");

  // planeta (mismo cielo del header)
  if (bandHit(8, 84)) o += `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0" dur="10s" repeatCount="indefinite"/>` +
    `<circle cx="668" cy="46" r="38" fill="url(#pPlanetGlow)"/>` + planetPixel(668, 46, 14) + `</g>`;

  // ---- una sola ciudad: todo nace en el pie (donde sigue el footer) y sube por el panel ----
  const baseY = H - 6;

  // 1) capa lejana: rascacielos altos pero muy tenues, con retranqueos y sin competir con el texto
  const farT = { body: "#0b1c36", sideColor: "#0e2444", edgeOpacity: 0.1, lit: 0.022, opScale: 0.62, floorLines: false, roofBand: 2, beacon: false };
  const far4 = [[1, 0.58], [0.8, 0.25], [0.56, 0.12], [0.34, 0.05]];
  const far3 = [[1, 0.6], [0.78, 0.26], [0.5, 0.14]];
  o += tower({ x: 38, baseY, w: 70, h: 470, seed: 701, tiers: far3, ...farT });
  o += tower({ x: 168, baseY, w: 82, h: 590, seed: 702, tiers: far4, antenna: 12, blinkBegin: 0.6, ...farT });
  o += tower({ x: 282, baseY, w: 90, h: 660, seed: 703, tiers: far4, antenna: 10, blinkBegin: 1.2, ...farT });
  o += tower({ x: 400, baseY, w: 74, h: 540, seed: 704, tiers: far4, ...farT });
  o += tower({ x: 502, baseY, w: 92, h: 640, seed: 705, tiers: far4, antenna: 10, blinkBegin: 0.9, ...farT });
  o += tower({ x: 630, baseY, w: 80, h: 580, seed: 706, tiers: far4, ...farT });
  o += tower({ x: 728, baseY, w: 72, h: 470, seed: 707, tiers: far3, ...farT });
  o += tower({ x: 798, baseY, w: 56, h: 390, seed: 708, tiers: far3, ...farT });
  o += tower({ x: 236, baseY, w: 54, h: 300, seed: 709, tiers: far3, ...farT });
  o += tower({ x: 374, baseY, w: 48, h: 340, seed: 710, tiers: far3, ...farT });
  o += tower({ x: 586, baseY, w: 52, h: 350, seed: 719, tiers: far3, ...farT });

  // 2) capa intermedia: torres con cuerpo, pisos y remates; un poco más presentes
  const midT = { body: "#0b1f3b", sideColor: "#11294a", edgeOpacity: 0.17, lit: 0.042, opScale: 0.72, roofBand: 3 };
  const mid4 = [[1, 0.56], [0.8, 0.25], [0.56, 0.14], [0.34, 0.05]];
  const mid3 = [[1, 0.64], [0.78, 0.24], [0.5, 0.12]];
  o += tower({ x: 30, baseY, w: 76, h: 430, seed: 721, tiers: mid4, antenna: 10, blinkBegin: 0.3, ...midT });
  o += tower({ x: 118, baseY, w: 62, h: 356, seed: 722, tiers: mid3, ...midT });
  o += tower({ x: 194, baseY, w: 72, h: 480, seed: 723, tiers: mid4, antenna: 12, blinkBegin: 1.0, ...midT });
  o += tower({ x: 294, baseY, w: 64, h: 330, seed: 724, tiers: mid3, ...midT });
  o += tower({ x: 388, baseY, w: 66, h: 420, seed: 725, tiers: mid4, ...midT });
  o += tower({ x: 478, baseY, w: 72, h: 340, seed: 726, tiers: mid3, ...midT });
  o += tower({ x: 566, baseY, w: 62, h: 460, seed: 727, tiers: mid4, antenna: 10, blinkBegin: 1.5, ...midT });
  o += tower({ x: 650, baseY, w: 74, h: 400, seed: 728, tiers: mid3, ...midT });
  o += tower({ x: 736, baseY, w: 68, h: 440, seed: 729, tiers: mid4, antenna: 10, blinkBegin: 0.7, ...midT });

  // 3) torres largas que enmarcan todo el panel: nacen en el pie y llegan hasta arriba
  const frameT = { body: "#07152b", sideColor: "#102444", edgeOpacity: 0.28, lit: 0.085, opScale: 0.95, roofBand: 3 };
  o += tower({ x: -14, baseY, w: 138, h: 744, seed: 731, tiers: [[1, 0.57], [0.8, 0.24], [0.56, 0.14], [0.34, 0.05]], antenna: 22, blinkBegin: 0.4, ...frameT });
  o += tower({ x: 730, baseY, w: 140, h: 760, seed: 732, tiers: [[1, 0.56], [0.82, 0.25], [0.58, 0.14], [0.36, 0.05]], antenna: 20, blinkBegin: 1.1, ...frameT });

  // 4) skyline bajo y denso en la base (une visualmente con el footer)
  {
    const rndL = mulberry32(741);
    let lx = -6, i = 0;
    while (lx < W) {
      const lw = 24 + Math.floor(rndL() * 22);
      const lh = 28 + Math.floor(rndL() * 30);
      o += skylineBlock({ x: lx, baseY, w: lw, h: lh, seed: 750 + i++, lit: 0.13, opScale: 0.8 });
      lx += lw + 2 + Math.floor(rndL() * 7);
    }
  }

  // ---- contenido ----
  let y = 26;
  add(y, y + 30, sectionHeader({ y, title: "PROYECTOS", icon: "rocket", accent: "#5eead4" }));
  y += 40;
  add(y + 8, y + 56, projectRow({ y, name: "curador_ai", desc: "Multiagente + ESP32 + RAG para riesgo de conservación", icon: "leaf", tags: [{ label: "PYTHON", dot: "#60a5fa" }, { label: "RAG", dot: "#a78bfa" }] }));
  y += 54;
  add(y + 8, y + 56, projectRow({ y, name: "Dual-Apps-Manager", desc: "Gestor de escritorio en Rust/egui para herramientas IA", icon: "window", tags: [{ label: "RUST", dot: "#fb923c" }, { label: "EGUI", dot: "#94a3b8" }] }));
  y += 54;
  add(y + 8, y + 56, projectRow({ y, name: "dashboard-ml", desc: "6 algoritmos supervisados interactivos", icon: "chart", tags: [{ label: "PYTHON", dot: "#60a5fa" }, { label: "ML", dot: "#fbbf24" }] }));
  y += 54;

  y += 12; add(y - 3, y + 3, dashed(y)); y += 22;
  add(y, y + 30, sectionHeader({ y, title: "ODIN LABORATORY", icon: "flask", accent: "#c4b5fd" }));
  y += 42;
  add(y + 1, y + 16, `<text x="${X0 + 40}" y="${y + 11}" font-family="${SANS}" font-size="12.5" fill="#93a9bd">Ciencia de datos, IA y software · FINESI-UNA Puno · Red Nacional Labs Innovación Digital (PCM)</text>`);
  add(y + 22, y + 42, `<g>` + tag({ x: X0 + 40, y: y + 22, label: "LABODIN.COM ↗", dot: "#22d3ee" }).svg +
    tag({ x: X0 + 40 + tagWidth("LABODIN.COM ↗") + 8, y: y + 22, label: "ODIN-LABORATORY ↗", dot: "#94a3b8" }).svg + `</g>`);
  y += 54;

  y += 10; add(y - 3, y + 3, dashed(y)); y += 22;
  add(y, y + 30, sectionHeader({ y, title: "TECH STACK", icon: "layers", accent: "#7dd3fc" }));
  y += 50;
  add(y - 10, y + 68, techLabel({ y, text: "LANGUAGES & DATA" }) + techGrid({ y: y + 9, items: TECH.langs, startX: X0 + 2 }));
  y += 76;
  add(y - 10, y + 58, techLabel({ y, text: "WEB, BACKEND & DEVOPS" }) + techGrid({ y: y + 9, items: TECH.web, startX: X0 + 2 }));
  y += 66;

  y += 10; add(y - 3, y + 3, dashed(y)); y += 22;
  add(y, y + 30, sectionHeader({ y, title: "CORE", icon: "sparkle", accent: "#5eead4" }));
  y += 42;
  add(y - 2, y + 62, coreRows({ y, items: ["DISEÑO EXPERIMENTAL", "MACHINE LEARNING", "SERIES TEMPORALES", "GEOESTADÍSTICA", "FULL-STACK", "APIS", "CONTROL DE CALIDAD", "DOC. TÉCNICA"] }));

  // ---- suelo, pinos y luciérnagas al pie ----
  for (let x = 12; x < W; x += 34 + Math.floor(rnd() * 24)) {
    const frame = x < 110 || x > 744;
    const h = frame ? 26 + Math.floor(rnd() * 12) : 14 + Math.floor(rnd() * 10);
    const w = frame ? 24 + Math.floor(rnd() * 6) : 18 + Math.floor(rnd() * 6);
    o += pine(x, H, h, w, "#071220", "#06101e");
  }
  add(H - 6, H, `<rect x="0" y="${H - 6}" width="${W}" height="6" fill="#071220"/>`);
  o += firefly(104, H - 62, "2.4", "0.4");
  o += firefly(338, H - 48, "2.9", "1.2");
  o += firefly(506, H - 70, "2.6", "0.8");
  o += firefly(742, H - 44, "3.1", "1.9");

  BAND = null;
  const y0 = band ? band[0] : 0, bh = band ? band[1] - band[0] : H;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${y0} ${W} ${bh}" width="${W}" height="${bh}">
${defs}
${o}
</svg>`;
}

const outDir = path.join(__dirname, "..", "assets");
fs.mkdirSync(outDir, { recursive: true });
for (const s of SLICES) {
  const f = path.join(outDir, `panel-bosque-${s.name}.svg`);
  fs.writeFileSync(f, panelSVG(PANEL_W, PANEL_H, [s.y0, s.y1]), "utf8");
  console.log(`assets/panel-bosque-${s.name}.svg`, fs.statSync(f).size, "bytes", `(${s.y0}-${s.y1})`);
}
