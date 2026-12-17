// Bosque Cósmico v2 — diseño unificado y limpio (854x200 + 854x70)
// Paleta cohesiva: teal profundo / azul noche / pizarra + acentos cálidos solo en fogata/luna
// Concepto real: siluetas de pinos enmarcando, ciudad mínima en horizonte, cielo profundo
// Texto completo, badges integrados (no generados aquí, están en README)
// Uso: node scripts/gen-bosque-cosmico-v2.js
const fs = require("fs");

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const r1 = (v) => (Math.round(v * 10) / 10).toString();

// ---------- fuente pixel 5x7 ----------
const FONT = {
  K: ["X...X", "X..X.", "X.X..", "XX...", "X.X..", "X..X.", "X...X"],
  E: ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "XXXXX"],
  V: ["X...X", "X...X", "X...X", "X...X", "X...X", ".X.X.", "..X.."],
  I: ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "XXXXX"],
  N: ["X...X", "XX..X", "X.X.X", "X..XX", "X...X", "X...X", "X...X"],
  P: ["XXXXX", "X...X", "X...X", "XXXXX", "X....", "X....", "X...."],
  L: ["X....", "X....", "X....", "X....", "X....", "X....", "XXXXX"],
  Y: ["X...X", "X...X", ".X.X.", "..X..", "..X..", "..X..", "..X.."],
  R: ["XXXXX", "X...X", "X...X", "XXXXX", "X.X..", "X..X.", "X...X"],
  d: ["....X", "....X", ".XXXX", "X...X", "X...X", "X...X", ".XXXX"],
  e: [".....", ".....", ".XXXX", "X...X", "XXXXX", "X....", ".XXXX"],
  l: [".XX..", "..X..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
  t: ["..X..", "..X..", ".XXX.", "..X..", "..X..", "..X..", "..XX."],
  a: [".....", ".....", ".XXX.", "....X", ".XXXX", "X...X", ".XXXX"],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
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

// ---------- estrellas discretas ----------
function makeStars(rnd, W, maxY, n) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * maxY);
    const k = rnd();
    const col = k > 0.92 ? "#ffe9a8" : (k > 0.6 ? "#cfe9ff" : "#ffffff");
    const dur = (2.5 + rnd() * 3).toFixed(1), beg = (rnd() * 4).toFixed(1);
    const anim = k > 0.5 ? `<animate attributeName="opacity" values="1;${r1(0.2 + rnd() * 0.2)};1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>` : "";
    if (k > 0.95) {
      out += `<g><animate attributeName="opacity" values="1;0.4;1" dur="${(2.8 + rnd() * 2).toFixed(1)}s" begin="${beg}s" repeatCount="indefinite"/>` +
        `<rect x="${x - 2}" y="${y}" width="7" height="1" fill="${col}"/><rect x="${x}" y="${y - 2}" width="1" height="7" fill="${col}"/></g>`;
    } else if (k > 0.75) {
      out += `<rect x="${x}" y="${y}" width="2" height="2" fill="${col}">${anim}</rect>`;
    } else {
      out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}" opacity="${r1(0.45 + rnd() * 0.35)}">${anim}</rect>`;
    }
  }
  return out;
}

// ---------- luna pixel suave ----------
function moonPixel(cx, cy, r) {
  let out = "";
  for (let dy = -r; dy <= r; dy += 4) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 4) * 4;
    if (half <= 0) continue;
    out += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="4" fill="#f2e5b3"/>`;
    if (dy > r * 0.35) out += `<rect x="${cx + half - 8}" y="${cy + dy}" width="8" height="4" fill="#e6d4a0"/>`;
  }
  // cráteres sutiles
  out += `<rect x="${cx - 8}" y="${cy - 6}" width="6" height="6" fill="#e6d4a0"/>`;
  out += `<rect x="${cx + 3}" y="${cy + 6}" width="5" height="4" fill="#e6d4a0"/>`;
  return out;
}

// ---------- planeta con anillos discreto ----------
function planetPixel(cx, cy, r) {
  let o = "";
  // anillos tenues
  o += `<rect x="${cx - r * 2.0}" y="${cy - 8}" width="${r * 4.0}" height="3" fill="#7dd3fc" opacity="0.35"/>`;
  o += `<rect x="${cx - r * 1.7}" y="${cy - 4}" width="${r * 3.4}" height="2" fill="#7dd3fc" opacity="0.25"/>`;
  // cuerpo con bandas suaves
  const bands = ["#93c5fd", "#60a5fa", "#3b82f6", "#60a5fa", "#3b82f6", "#2563eb", "#1d4ed8"];
  for (let dy = -r; dy <= r; dy += 4) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 4) * 4;
    if (half <= 0) continue;
    const t = (dy + r) / (2 * r);
    const col = bands[Math.min(bands.length - 1, Math.floor(t * bands.length))];
    o += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="4" fill="${col}"/>`;
  }
  // brillo superior
  o += `<rect x="${cx - r * 0.5}" y="${cy - r * 0.6}" width="${Math.max(4, Math.round(r * 0.28 / 4) * 4)}" height="4" fill="#dbeafe" opacity="0.7"/>`;
  // anillo delantero
  o += `<rect x="${cx - r * 1.6}" y="${cy + 4}" width="${r * 3.2}" height="3" fill="#7dd3fc" opacity="0.5"/>`;
  return o;
}

// ---------- colina pixel (ridge) ----------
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

// ---------- pino pixel (silueta limpia) ----------
function pine(x, gy, h, w, color, trunk = "#0a1628") {
  let out = `<rect x="${x - 2}" y="${gy - 5}" width="4" height="7" fill="${trunk}"/>`;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const rw = Math.max(4, Math.round((w * (r + 1)) / rows / 2) * 2);
    const rh = Math.ceil(h / rows);
    out += `<rect x="${x - rw / 2}" y="${gy - h + r * rh}" width="${rw}" height="${rh + 1}" fill="${color}"/>`;
  }
  return out;
}

// ---------- luciérnaga (titilante, sin deriva agresiva) ----------
function firefly(x, y, dur, begin) {
  const dx = 2 + (x % 3), dy = 1 + (y % 3);
  const drift = (4.5 + (x % 4) * 0.7).toFixed(1);
  return `<g>` +
    `<animateTransform attributeName="transform" type="translate" values="0,0;${dx},-${dy};-${dx * 0.6},${dy * 0.5};0,0" dur="${drift}s" begin="${begin}s" repeatCount="indefinite"/>` +
    `<rect x="${x - 2}" y="${y - 2}" width="7" height="7" fill="#ffd866" opacity="0.14"/>` +
    `<rect x="${x}" y="${y}" width="3" height="3" fill="#ffe07a">` +
    `<animate attributeName="opacity" values="0.15;1;0.15" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>` +
    `</g>`;
}

function shootingStar(vals, dur, begin) {
  return `<g opacity="0">` +
    `<animateTransform attributeName="transform" type="translate" values="${vals}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" values="0;0;1;0.9;0;0" keyTimes="0;0.06;0.12;0.25;0.38;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>` +
    `<rect x="0" y="0" width="4" height="4" fill="#ffffff"/><rect x="6" y="1.5" width="3" height="2.5" fill="#bae6fd" opacity="0.6"/>` +
    `<rect x="11" y="3.5" width="3" height="2" fill="#bae6fd" opacity="0.35"/><rect x="16" y="5.5" width="3" height="1.5" fill="#bae6fd" opacity="0"/>` +
    `</g>`;
}

// ---------- fogata mínima ----------
function campfire(cx, baseY) {
  return `<g>` +
    `<circle cx="${cx}" cy="${baseY - 10}" r="32" fill="url(#fireGlow)"><animate attributeName="opacity" values="0.7;1;0.8;1;0.7" dur="1.5s" repeatCount="indefinite"/></circle>` +
    `<rect x="${cx - 10}" y="${baseY - 2}" width="20" height="2" fill="#1f2a3a"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0;0,-1;0,0" dur="0.8s" repeatCount="indefinite"/>` +
    `<rect x="${cx - 2}" y="${baseY - 14}" width="4" height="12" fill="#ff8a3c" opacity="0.85"/>` +
    `<rect x="${cx - 1}" y="${baseY - 18}" width="2" height="10" fill="#ffd866"/>` +
    `</g>` +
    // chispas sutiles
    `<rect x="${cx}" y="${baseY - 22}" width="2" height="2" fill="#ffd866"><animate attributeName="opacity" values="0;1;0" dur="2.2s" begin="0.3s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0,0;-2,-12;-1,-20" dur="2.2s" begin="0.3s" repeatCount="indefinite"/></rect>` +
    `<rect x="${cx + 2}" y="${baseY - 20}" width="2" height="2" fill="#ffb347"><animate attributeName="opacity" values="0;1;0" dur="2.6s" begin="1.1s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0,0;3,-13;2,-22" dur="2.6s" begin="1.1s" repeatCount="indefinite"/></rect>` +
    `</g>`;
}

// ---------- torre lejana (detrás del nombre, con volumen) ----------
function bgTower({ x, top, w, side = 8, seed = 1, antenna = 0, blink = false, blinkBegin = 0 }) {
  const bottom = 194, h = bottom - top;
  const rnd = mulberry32(seed);
  let o = `<g>`;
  o += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="#10264a"/>`;
  o += `<rect x="${x + w - side}" y="${top}" width="${side}" height="${h}" fill="#16305c"/>`;
  o += `<rect x="${x}" y="${top}" width="${w}" height="1.5" fill="#5eead4" opacity="0.22"/>`;
  for (let wy = top + 10; wy < bottom - 10; wy += 13)
    for (let wx = x + 5; wx < x + w - side - 4; wx += 9)
      if (rnd() < 0.14)
        o += `<rect x="${wx}" y="${wy}" width="2.5" height="3.5" fill="${rnd() < 0.72 ? "#7dd3fc" : "#fcd34d"}" opacity="${r1(0.16 + rnd() * 0.22)}"/>`;
  if (antenna > 0) {
    const ax = x + Math.round(w / 2) - 1;
    o += `<rect x="${ax}" y="${top - antenna}" width="2" height="${antenna}" fill="#10264a"/>`;
    if (blink)
      o += `<rect x="${ax - 1}" y="${top - antenna - 3}" width="4" height="4" fill="#fb7185"><animate attributeName="opacity" values="0.2;0.95;0.2" dur="2.8s" begin="${blinkBegin}s" repeatCount="indefinite"/></rect>`;
  }
  return o + `</g>`;
}

// ---------- edificio en primer plano (volumen, ventanas y azotea) ----------
function fgBuilding({ x, top, w, side = 10, seed = 1, bottom = 200, antenna = 0, antennaX = null, blinkBegin = 0, lit = 0.18, body = "#081428", sideColor = "#12294a", edge = "#2dd4bf", edgeOpacity = 0.5, roofBand = 0, skipBand = null }) {
  const h = bottom - top;
  const faceW = w - side;
  const rnd = mulberry32(seed);
  let o = `<g>`;
  // cara frontal (oscura: más cerca = más silueta)
  o += `<rect x="${x}" y="${top}" width="${faceW}" height="${h}" fill="${body}"/>`;
  // cara lateral iluminada: da sensación de volumen / profundidad
  if (side > 0) {
    o += `<rect x="${x + faceW}" y="${top}" width="${side}" height="${h}" fill="${sideColor}"/>`;
    o += `<rect x="${x + faceW}" y="${top}" width="1" height="${h}" fill="#ffffff" opacity="0.07"/>`;
  }
  if (roofBand > 0) o += `<rect x="${x}" y="${top}" width="${faceW}" height="${roofBand}" fill="${sideColor}" opacity="0.85"/>`;
  o += `<rect x="${x}" y="${top}" width="${w}" height="2" fill="${edge}" opacity="${edgeOpacity}"/>`;
  // ventanas titilantes
  const winW = 3, winH = 4;
  for (let wy = top + 11; wy < bottom - 10; wy += 12) {
    if (skipBand && wy > skipBand[0] && wy < skipBand[1]) continue;
    for (let wx = x + 5; wx <= x + faceW - 5 - winW; wx += 9) {
      if (rnd() < lit) {
        const warm = rnd() < 0.32;
        const op = r1(0.35 + rnd() * 0.35);
        const col = warm ? "#fcd34d" : "#67e8f9";
        if (rnd() < 0.07) {
          const dur = (3 + rnd() * 2.4).toFixed(1), beg = (rnd() * 3).toFixed(1);
          o += `<rect x="${wx}" y="${wy}" width="${winW}" height="${winH}" fill="${col}" opacity="${op}"><animate attributeName="opacity" values="${op};0.2;${op}" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></rect>`;
        } else {
          o += `<rect x="${wx}" y="${wy}" width="${winW}" height="${winH}" fill="${col}" opacity="${op}"/>`;
        }
      }
    }
  }
  // antena con luz de balizamiento
  if (antenna > 0) {
    const ax = antennaX == null ? x + Math.floor(faceW / 2) : antennaX;
    o += `<rect x="${ax}" y="${top - antenna}" width="2" height="${antenna}" fill="${body}"/>`;
    o += `<rect x="${ax - 1}" y="${top - antenna - 3}" width="4" height="4" fill="#fb7185"><animate attributeName="opacity" values="0.15;1;0.15" dur="2.4s" begin="${blinkBegin}s" repeatCount="indefinite"/></rect>`;
  }
  return o + `</g>`;
}

// =====================================================================
// HEADER: Bosque Cósmico v2 (854x200)
// =====================================================================
function bosqueBannerV2(W = 854, H = 200) {
  const rnd = mulberry32(20261220);
  const TX = 179, TY = 14, TS = 6;
  const NAME = "KEVIN PLEYER", ALIAS = "PRdelta";
  const AS = 4, AY = 64;
  const nameW = (NAME.length * 6 - 1) * TS;
  const aliasW = (ALIAS.length * 6 - 1) * AS;
  const AX = Math.round(TX + (nameW - aliasW) / 2);

  const defs = `<defs>
<linearGradient id="skyBC" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#040a1e"/>
  <stop offset="35%" stop-color="#0a142e"/>
  <stop offset="65%" stop-color="#0f1b3a"/>
  <stop offset="100%" stop-color="#142345"/>
</linearGradient>
<radialGradient id="nebP"><stop offset="0%" stop-color="#14b8a6" stop-opacity="0.18"/><stop offset="55%" stop-color="#0d9488" stop-opacity="0.06"/><stop offset="100%" stop-color="#0d9488" stop-opacity="0"/></radialGradient>
<radialGradient id="nebC"><stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.12"/><stop offset="55%" stop-color="#0284c7" stop-opacity="0.04"/><stop offset="100%" stop-color="#0284c7" stop-opacity="0"/></radialGradient>
<radialGradient id="nebM"><stop offset="0%" stop-color="#f472b6" stop-opacity="0.08"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></radialGradient>
<radialGradient id="moonGlowBC"><stop offset="0%" stop-color="#f2e5b3" stop-opacity="0.4"/><stop offset="55%" stop-color="#f2e5b3" stop-opacity="0.1"/><stop offset="100%" stop-color="#f2e5b3" stop-opacity="0"/></radialGradient>
<radialGradient id="planetGlowBC"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
<radialGradient id="fireGlow"><stop offset="0%" stop-color="#fb923c" stop-opacity="0.4"/><stop offset="45%" stop-color="#f97316" stop-opacity="0.15"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
<linearGradient id="hazeBC" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#14b8a6" stop-opacity="0"/><stop offset="100%" stop-color="#14b8a6" stop-opacity="0.06"/>
</linearGradient>
<linearGradient id="titleBC" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0%" stop-color="#e0f2fe"/><stop offset="35%" stop-color="#a5f3fc"/>
  <stop offset="65%" stop-color="#fce7f3"/><stop offset="100%" stop-color="#e0f2fe"/>
</linearGradient>
<filter id="glowBC" x="-12%" y="-40%" width="124%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter>
<radialGradient id="auroraBC"><stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.16"/><stop offset="55%" stop-color="#14b8a6" stop-opacity="0.06"/><stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/></radialGradient>
<linearGradient id="shineBC" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
  <stop offset="50%" stop-color="#ffffff" stop-opacity="0.85"/>
  <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
</linearGradient>
<clipPath id="titleClipBC">${pixelRects(NAME, TX, TY, TS)}</clipPath>
<linearGradient id="aliasBC" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0%" stop-color="#99f6e4"/><stop offset="50%" stop-color="#5eead4"/><stop offset="100%" stop-color="#7dd3fc"/>
</linearGradient>
</defs>`;

  // --- cielo base ---
  let sky = `<rect width="${W}" height="${H}" fill="url(#skyBC)"/>`;
  sky += `<g><animate attributeName="opacity" values="0.7;1;0.7" dur="13s" repeatCount="indefinite"/><circle cx="140" cy="90" r="140" fill="url(#nebP)"/></g>`;
  sky += `<g><animate attributeName="opacity" values="0.75;1;0.75" dur="17s" begin="1.5s" repeatCount="indefinite"/><circle cx="500" cy="120" r="150" fill="url(#nebC)"/></g>`;
  sky += `<g><animate attributeName="opacity" values="0.7;1;0.7" dur="21s" begin="0.8s" repeatCount="indefinite"/><circle cx="750" cy="65" r="110" fill="url(#nebM)"/></g>`;
  sky += `<g><animateTransform attributeName="transform" type="translate" values="-140,0;140,0;-140,0" dur="26s" repeatCount="indefinite"/><ellipse cx="427" cy="18" rx="320" ry="40" fill="url(#auroraBC)"/></g>`;
  sky += makeStars(rnd, W, 130, 72);

  // --- estrellas fugaces ---
  sky += shootingStar("780,10;560,48;380,90", "8", "2");
  sky += shootingStar("830,66;720,86;610,106", "7.5", "5");
  sky += shootingStar("168,62;92,76;16,90", "9.5", "12");

  // --- luna ---
  sky += `<g><animate attributeName="opacity" values="0.8;1;0.8" dur="7s" repeatCount="indefinite"/><circle cx="100" cy="42" r="50" fill="url(#moonGlowBC)"/></g>`;
  sky += moonPixel(100, 42, 16);

  // --- planeta con anillos (flota suave) ---
  sky += `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-3;0,0" dur="9s" repeatCount="indefinite"/>` +
    `<circle cx="700" cy="100" r="60" fill="url(#planetGlowBC)"/>` +
    planetPixel(700, 100, 26) +
    `</g>`;

  // ================= HORIZONTE: pinos enmarcando + ciudad mínima =================
  let land = `<rect x="0" y="110" width="${W}" height="90" fill="url(#hazeBC)"/>`;

  // colinas base
  land += ridge(192, 22, "#0d1b32", 5151, W);
  land += ridge(200, 18, "#0a1628", 6262, W);

  // --- pinos lejanos (bajos al centro, altos en los bordes para enmarcar) ---
  for (let x = -8; x < W + 12; x += 22 + Math.floor(rnd() * 16)) {
    const isEdge = x < 120 || x > 730;
    const h = isEdge ? 28 + Math.floor(rnd() * 18) : 12 + Math.floor(rnd() * 12);
    const w = isEdge ? 24 + Math.floor(rnd() * 8) : 18 + Math.floor(rnd() * 8);
    land += pine(x, 194, h, w, isEdge ? "#112842" : "#0e1f36", "#0a1628");
  }

  // niebla atmosférica
  land += `<rect x="0" y="160" width="${W}" height="32" fill="#14b8a6" opacity="0.04"/>`;

  // --- torres lejanas con volumen (quedan detrás del nombre) ---
  land += bgTower({ x: 142, top: 64, w: 26, side: 7, seed: 41, antenna: 6 });
  land += bgTower({ x: 214, top: 32, w: 32, side: 8, seed: 42, antenna: 8, blink: true, blinkBegin: 0.4 });
  land += bgTower({ x: 492, top: 26, w: 36, side: 9, seed: 43, antenna: 10, blink: true, blinkBegin: 1.3 });

  // --- ciudad mínima en el horizonte (solo silueta + pocas ventanas) ---
  let cityS = "", cityW = "";
  {
    let x = 140;
    while (x < 700) {
      const bw = 22 + Math.floor(rnd() * 20);
      const bh = 38 + Math.floor(rnd() * 30);
      const top = 194 - bh;
      cityS += `<rect x="${x}" y="${top}" width="${bw}" height="${bh}" fill="#0f223e"/>`;
      // filo superior sutil
      cityS += `<rect x="${x}" y="${top}" width="${bw}" height="1.5" fill="#14b8a6" opacity="0.35"/>`;
      // ventanas muy pocas y tenues
      for (let wy = top + 10; wy < 170; wy += 14)
        for (let wx = x + 6; wx < x + bw - 6; wx += 13)
          if (rnd() < 0.18) cityW += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${rnd() < 0.5 ? "#67e8f9" : "#fcd34d"}" opacity="${r1(0.35 + rnd() * 0.25)}"/>`;
      x += bw + 6 + Math.floor(rnd() * 8);
    }
  }
  land += cityS + cityW;

  // --- pinos frontales (marcos altos a los lados, claro central para fogata) ---
  const CLEAR_X = 548;
  for (let x = -6; x < W + 10; x += 26 + Math.floor(rnd() * 16)) {
    if (Math.abs(x - CLEAR_X) < 42) continue;
    const frame = x < 100 || x > 780;
    const h = frame ? 60 + Math.floor(rnd() * 22) : 22 + Math.floor(rnd() * 16);
    const w = frame ? 32 + Math.floor(rnd() * 10) : 22 + Math.floor(rnd() * 8);
    land += pine(x, 203, h, w, frame ? "#09182a" : "#071220", "#06101e");
  }

  // suelo
  land += `<rect x="0" y="190" width="${W}" height="10" fill="#071220"/>`;

  // --- fogata en el claro ---
  land += campfire(CLEAR_X, 193);

  // --- luciérnagas (pocas, titilantes, sin deriva) ---
  const fFire = [];
  for (let i = 0; i < 10; i++) {
    const x = 20 + Math.floor(rnd() * (W - 40));
    const y = 110 + Math.floor(rnd() * 70);
    fFire.push(firefly(x, y, (2.2 + rnd() * 2.2).toFixed(1), (rnd() * 3.5).toFixed(1)));
  }
  // un par cerca de la fogata
  fFire.push(firefly(CLEAR_X - 18, 162, "2.4", "0.6"));
  fFire.push(firefly(CLEAR_X + 22, 152, "2.6", "1.4"));

  // ================= TÍTULO + CAPAS DE CIUDAD =================
  // 1) Nombre (detrás de torres medias, delante de torres lejanas)
  const nameTitle =
    `<g filter="url(#glowBC)" fill="#67e8f9"><animate attributeName="opacity" values="0.45;0.85;0.45" dur="5s" repeatCount="indefinite"/>${pixelRects(NAME, TX, TY, TS)}</g>` +
    `<g fill="#1e3a5f" transform="translate(3,3)">${pixelRects(NAME, TX, TY, TS)}</g>` +
    `<g fill="url(#titleBC)">${pixelRects(NAME, TX, TY, TS)}</g>` +
    `<g clip-path="url(#titleClipBC)" opacity="0.55"><rect x="-90" y="${TY - 4}" width="64" height="54" fill="url(#shineBC)"><animateTransform attributeName="transform" type="translate" values="0,0;760,0" dur="6.5s" begin="1.2s" repeatCount="indefinite"/></rect></g>`;

  // 2) Torre central que se superpone al nombre (entre KEVIN y PLEYER); el seudónimo va delante
  const midFront = fgBuilding({
    x: 346, top: 38, w: 52, side: 10, seed: 51,
    antenna: 14, antennaX: 367, blinkBegin: 0.2,
    lit: 0.2, body: "#0b1c36", sideColor: "#16325a",
    edge: "#2dd4bf", edgeOpacity: 0.45, skipBand: [60, 98],
  }) +
    // segunda torre: roza la base de la "R" de PLEYER
    fgBuilding({
      x: 592, top: 48, w: 46, side: 9, seed: 53,
      antenna: 12, antennaX: 612, blinkBegin: 1.7,
      lit: 0.18, body: "#0b1c36", sideColor: "#16325a",
      edge: "#2dd4bf", edgeOpacity: 0.45,
    });

  // 3) Seudónimo (delante de la torre central)
  const aliasTitle =
    `<g filter="url(#glowBC)" fill="#5eead4"><animate attributeName="opacity" values="0.35;0.75;0.35" dur="4.5s" begin="0.8s" repeatCount="indefinite"/>${pixelRects(ALIAS, AX, AY, AS)}</g>` +
    `<g fill="#0b2f3a" transform="translate(2,2)">${pixelRects(ALIAS, AX, AY, AS)}</g>` +
    `<g fill="url(#aliasBC)">${pixelRects(ALIAS, AX, AY, AS)}</g>`;

  // 4) Edificio ancho en primer plano: azotea 2 px por debajo de "PRdelta" (sin tapar letras) y con profundidad
  const front = fgBuilding({
    x: 355, top: 94, w: 136, side: 14, seed: 52,
    antenna: 18, antennaX: 482, blinkBegin: 0.9,
    lit: 0.2, body: "#07152b", sideColor: "#12294a",
    edge: "#14b8a6", edgeOpacity: 0.32, roofBand: 3,
  }) +
    // penthouse a la derecha de la azotea (fuera del seudónimo)
    `<rect x="478" y="86" width="13" height="8" fill="#12294a"/>` +
    `<rect x="478" y="86" width="13" height="1.5" fill="#2dd4bf" opacity="0.45"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
${defs}
${sky}
${land}
${nameTitle}
${midFront}
${aliasTitle}
${front}
${fFire.join("")}
</svg>`;
}

// =====================================================================
// FOOTER v2 (854x70)
// =====================================================================
function bosqueFooterV2(W = 854, H = 70) {
  const rnd = mulberry32(7778);

  const defs = `<defs>
<linearGradient id="skyFBC" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#050a1e"/>
  <stop offset="40%" stop-color="#0a142e"/>
  <stop offset="78%" stop-color="#0f1b3a"/>
  <stop offset="100%" stop-color="#142345"/>
</linearGradient>
<radialGradient id="fNebP"><stop offset="0%" stop-color="#14b8a6" stop-opacity="0.2"/><stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/></radialGradient>
<radialGradient id="fNebC"><stop offset="0%" stop-color="#0ea5e9" stop-opacity="0.14"/><stop offset="100%" stop-color="#0ea5e9" stop-opacity="0"/></radialGradient>
<radialGradient id="fPlanetGlow"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.3"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
<radialGradient id="fFireGlow"><stop offset="0%" stop-color="#fb923c" stop-opacity="0.4"/><stop offset="100%" stop-color="#f97316" stop-opacity="0"/></radialGradient>
<radialGradient id="auroraFBC"><stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.16"/><stop offset="60%" stop-color="#14b8a6" stop-opacity="0.05"/><stop offset="100%" stop-color="#14b8a6" stop-opacity="0"/></radialGradient>
</defs>`;

  let o = `<rect width="${W}" height="${H}" fill="url(#skyFBC)"/>`;
  o += `<g><animate attributeName="opacity" values="0.7;1;0.7" dur="11s" repeatCount="indefinite"/><circle cx="140" cy="38" r="90" fill="url(#fNebP)"/></g>`;
  o += `<g><animate attributeName="opacity" values="0.75;1;0.75" dur="15s" begin="1.2s" repeatCount="indefinite"/><circle cx="540" cy="44" r="90" fill="url(#fNebC)"/></g>`;
  o += `<g><animateTransform attributeName="transform" type="translate" values="-120,0;120,0;-120,0" dur="22s" repeatCount="indefinite"/><ellipse cx="427" cy="8" rx="300" ry="26" fill="url(#auroraFBC)"/></g>`;
  o += makeStars(rnd, W, 36, 24);
  o += shootingStar("822,6;700,16;578,26", "6.5", "1.5");
  o += shootingStar("310,4;190,14;70,24", "7.5", "7");

  // mini planeta con anillos
  o += `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-1.5;0,0" dur="7s" repeatCount="indefinite"/>` +
    `<circle cx="792" cy="16" r="22" fill="url(#fPlanetGlow)"/>` +
    planetPixel(792, 16, 7) +
    `</g>`;

  // colina lejana
  o += ridge(70, 10, "#0d1b32", 1213, W);

  // pinos lejanos (bajos en centro)
  for (let x = -6; x < W + 8; x += 20 + Math.floor(rnd() * 12)) {
    const edge = x < 60 || x > 794;
    const h = edge ? 16 + Math.floor(rnd() * 8) : 7 + Math.floor(rnd() * 7);
    const w = edge ? 16 + Math.floor(rnd() * 5) : 12 + Math.floor(rnd() * 5);
    o += pine(x, 69, h, w, edge ? "#112842" : "#0e1f36", "#0a1628");
  }
  o += `<rect x="0" y="62" width="${W}" height="8" fill="#0a1326"/>`;

  // pinos frontales (marcos laterales)
  const GX = 300;
  for (let x = -4; x < W + 8; x += 22 + Math.floor(rnd() * 14)) {
    if (Math.abs(x - GX) < 28) continue;
    const frame = x < 50 || x > 804;
    const h = frame ? 22 + Math.floor(rnd() * 10) : 10 + Math.floor(rnd() * 8);
    const w = frame ? 20 + Math.floor(rnd() * 6) : 16 + Math.floor(rnd() * 6);
    o += pine(x, 71, h, w, frame ? "#09182a" : "#071220", "#06101e");
  }

  // mini fogata
  o += `<circle cx="${GX}" cy="56" r="16" fill="url(#fFireGlow)"><animate attributeName="opacity" values="0.7;1;0.8;1;0.7" dur="1.5s" repeatCount="indefinite"/></circle>` +
    `<rect x="${GX - 5}" y="62" width="10" height="2" fill="#1f2a3a"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-1;0,0;0,-0.5;0,0" dur="0.8s" repeatCount="indefinite"/>` +
    `<rect x="${GX - 1}" y="52" width="2" height="6" fill="#ff8a3c" opacity="0.8"/><rect x="${GX}" y="50" width="1" height="4" fill="#ffd866"/></g>`;

  // luciérnagas
  for (let i = 0; i < 5; i++) {
    const x = 20 + Math.floor(rnd() * (W - 40)), y = 26 + Math.floor(rnd() * 22);
    o += firefly(x, y, (2 + rnd() * 2).toFixed(1), (rnd() * 2.5).toFixed(1));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
${defs}
${o}
</svg>`;
}

fs.writeFileSync("preview/banner-bosque-cosmico.svg", bosqueBannerV2());
fs.writeFileSync("preview/footer-bosque-cosmico.svg", bosqueFooterV2());
console.log("OK: banner " + fs.statSync("preview/banner-bosque-cosmico.svg").size + " bytes, footer " + fs.statSync("preview/footer-bosque-cosmico.svg").size + " bytes");
