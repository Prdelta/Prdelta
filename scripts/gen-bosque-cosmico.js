// Fusión P5 (espacio profundo) + P6 (bosque con luciérnagas) = "Bosque cósmico"
// Header 854x200 + footer 854x70, animados con SMIL.
// Uso: node scripts/gen-bosque-cosmico.js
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
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
};
function pixelRects(str, x0, y0, s) {
  let out = "";
  const pitch = 6 * s;
  for (let ci = 0; ci < str.length; ci++) {
    const g = FONT[str[ci].toUpperCase()];
    if (!g) continue;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++)
        if (g[r][c] === "X")
          out += `<rect x="${x0 + ci * pitch + c * s}" y="${y0 + r * s}" width="${s}" height="${s}"/>`;
  }
  return out;
}

// ---------- estrellas ----------
function makeStars(rnd, W, maxY, n) {
  let out = "";
  const cols = ["#ffffff", "#ffffff", "#cfe9ff", "#ffe9a8", "#e9d5ff"];
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * maxY);
    const k = rnd();
    const col = cols[Math.floor(rnd() * cols.length)];
    const dur = (2 + rnd() * 3.4).toFixed(1), beg = (rnd() * 4).toFixed(1);
    const anim = `<animate attributeName="opacity" values="1;${r1(0.12 + rnd() * 0.25)};1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>`;
    if (k > 0.94) {
      out += `<g><animate attributeName="opacity" values="1;0.35;1" dur="${(2.4 + rnd() * 2).toFixed(1)}s" begin="${beg}s" repeatCount="indefinite"/>` +
        `<rect x="${x - 2}" y="${y}" width="7" height="1" fill="${col}"/><rect x="${x}" y="${y - 2}" width="1" height="7" fill="${col}"/></g>`;
    } else if (k > 0.72) {
      out += `<rect x="${x}" y="${y}" width="2" height="2" fill="${col}">${rnd() < 0.7 ? anim : ""}</rect>`;
    } else {
      out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}" opacity="${r1(0.5 + rnd() * 0.5)}">${anim}</rect>`;
    }
  }
  return out;
}

// ---------- luna pixel ----------
function moonPixel(cx, cy, r) {
  let out = "";
  for (let dy = -r; dy <= r; dy += 4) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 4) * 4;
    if (half <= 0) continue;
    out += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="4" fill="#f2e5b3"/>`;
    if (dy > r * 0.3) out += `<rect x="${cx + half - 8}" y="${cy + dy}" width="8" height="4" fill="#dcc994"/>`;
  }
  out += `<rect x="${cx - 8}" y="${cy - 6}" width="6" height="8" fill="#dcc994"/>`;
  out += `<rect x="${cx + 2}" y="${cy + 6}" width="6" height="4" fill="#dcc994"/>`;
  out += `<rect x="${cx + 8}" y="${cy - 10}" width="4" height="4" fill="#dcc994"/>`;
  return out;
}

// ---------- planeta con anillos ----------
function planetPixel(cx, cy, r, withRing) {
  let o = "";
  const ringCol = "#d2a8ff";
  if (withRing) {
    o += `<rect x="${cx - r * 2.1}" y="${cy - 10}" width="${r * 4.2}" height="4" fill="${ringCol}" opacity="0.55"/>`;
    o += `<rect x="${cx - r * 1.85}" y="${cy - 5}" width="${r * 3.7}" height="3" fill="${ringCol}" opacity="0.45"/>`;
  }
  const bands = ["#a5d8ff", "#8ccbff", "#6bb6f2", "#a5d8ff", "#5ea8e6", "#4a90d4", "#3a7ac0"];
  for (let dy = -r; dy <= r; dy += 4) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 4) * 4;
    if (half <= 0) continue;
    const t = (dy + r) / (2 * r);
    const col = bands[Math.min(bands.length - 1, Math.floor(t * bands.length))];
    o += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="4" fill="${col}"/>`;
  }
  // brillo superior izquierdo
  o += `<rect x="${cx - r * 0.55}" y="${cy - r * 0.62}" width="${Math.max(4, Math.round(r * 0.3 / 4) * 4)}" height="4" fill="#e6f5ff" opacity="0.85"/>`;
  if (withRing) {
    o += `<rect x="${cx - r * 1.75}" y="${cy + 4}" width="${r * 3.5}" height="4" fill="${ringCol}" opacity="0.85"/>`;
    o += `<rect x="${cx - r * 2.05}" y="${cy + 10}" width="${r * 4.1}" height="4" fill="${ringCol}" opacity="0.6"/>`;
  }
  return o;
}

// ---------- colina pixel ----------
function ridge(baseY, amp, color, seed, W, step = 4) {
  const rnd = mulberry32(seed);
  const f1 = 0.010 + rnd() * 0.006, f2 = 0.030 + rnd() * 0.014;
  const p1 = rnd() * 6.28, p2 = rnd() * 6.28;
  let out = `<g fill="${color}">`;
  for (let x = 0; x < W; x += step) {
    const h = amp * (0.55 + 0.45 * Math.sin(x * f1 + p1)) * (0.7 + 0.3 * Math.sin(x * f2 + p2));
    const hh = Math.max(4, Math.round(h / 4) * 4);
    out += `<rect x="${x}" y="${baseY - hh}" width="${step}" height="${hh + 4}"/>`;
  }
  return out + `</g>`;
}

// ---------- pino pixel ----------
function pine(x, gy, h, w, color, trunk = "#0c1626") {
  let out = `<rect x="${x - 2}" y="${gy - 5}" width="4" height="7" fill="${trunk}"/>`;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    const rw = Math.max(4, Math.round((w * (r + 1)) / rows / 2) * 2);
    const rh = Math.ceil(h / rows);
    out += `<rect x="${x - rw / 2}" y="${gy - h + r * rh}" width="${rw}" height="${rh + 1}" fill="${color}"/>`;
  }
  return out;
}

// ---------- luciérnaga ----------
function firefly(x, y, dur, begin, drift) {
  const sz = 3;
  const core = `<rect x="${x}" y="${y}" width="${sz + 4}" height="${sz + 4}" fill="#ffd866" opacity="0.16"/>` +
    `<rect x="${x + 2}" y="${y + 2}" width="${sz}" height="${sz}" fill="#ffe07a">` +
    `<animate attributeName="opacity" values="0.1;1;0.1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`;
  if (!drift) return core;
  const { dx, dy, d } = drift;
  return `<g><animateTransform attributeName="transform" type="translate" values="0,0;${dx},${-dy};${dx * 0.3},${-dy * 1.7};${-dx * 0.6},${-dy * 0.9};0,0" dur="${d}s" begin="${begin}s" repeatCount="indefinite"/>${core}</g>`;
}

// ---------- pino de fuego (campamento) ----------
function campfire(cx, baseY) {
  const fl = `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0;0,-1;0,0" dur="0.7s" repeatCount="indefinite"/>` +
    `<rect x="${cx - 4}" y="${baseY - 16}" width="8" height="16" fill="#ff8a3c"/>` +
    `<rect x="${cx - 2}" y="${baseY - 20}" width="5" height="14" fill="#ffd866"/>` +
    `<rect x="${cx}" y="${baseY - 12}" width="2" height="8" fill="#fff3c4"/>` +
    `</g>`;
  return `<g>` +
    `<circle cx="${cx}" cy="${baseY - 8}" r="40" fill="url(#fireGlow)"><animate attributeName="opacity" values="0.8;1;0.85;1;0.8" dur="1.4s" repeatCount="indefinite"/></circle>` +
    `<rect x="${cx - 14}" y="${baseY - 4}" width="28" height="4" fill="#3a2418"/>` +
    `<rect x="${cx - 9}" y="${baseY - 8}" width="18" height="4" fill="#4a2e1c"/>` +
    fl +
    // chispas subiendo
    `<rect x="${cx - 3}" y="${baseY - 26}" width="2" height="2" fill="#ffd866"><animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="0.2s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0,0;-3,-14;-2,-24" dur="2.4s" begin="0.2s" repeatCount="indefinite"/></rect>` +
    `<rect x="${cx + 2}" y="${baseY - 24}" width="2" height="2" fill="#ffb347"><animate attributeName="opacity" values="0;1;0" dur="2.8s" begin="1.1s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0,0;4,-15;3,-26" dur="2.8s" begin="1.1s" repeatCount="indefinite"/></rect>` +
    `<rect x="${cx}" y="${baseY - 30}" width="3" height="3" fill="#8b8fb3" opacity="0.3"><animate attributeName="opacity" values="0.35;0.15;0" dur="3.6s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0,0;4,-14;7,-26" dur="3.6s" repeatCount="indefinite"/></rect>` +
    `</g>`;
}

// =====================================================================
// HEADER: Bosque cósmico (854x200)
// =====================================================================
function bosqueBanner(W = 854, H = 200) {
  const rnd = mulberry32(20261219);

  const defs = `<defs>
<linearGradient id="skyBC" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#050820"/><stop offset="34%" stop-color="#0d1236"/>
  <stop offset="64%" stop-color="#191350"/><stop offset="100%" stop-color="#2b1b63"/>
</linearGradient>
<radialGradient id="nebP"><stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.34"/><stop offset="55%" stop-color="#7c3aed" stop-opacity="0.12"/><stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/></radialGradient>
<radialGradient id="nebC"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="55%" stop-color="#38bdf8" stop-opacity="0.08"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
<radialGradient id="nebM"><stop offset="0%" stop-color="#f472b6" stop-opacity="0.16"/><stop offset="100%" stop-color="#f472b6" stop-opacity="0"/></radialGradient>
<radialGradient id="moonGlowBC"><stop offset="0%" stop-color="#f2e5b3" stop-opacity="0.45"/><stop offset="55%" stop-color="#f2e5b3" stop-opacity="0.12"/><stop offset="100%" stop-color="#f2e5b3" stop-opacity="0"/></radialGradient>
<radialGradient id="planetGlowBC"><stop offset="0%" stop-color="#7cc4ff" stop-opacity="0.32"/><stop offset="100%" stop-color="#7cc4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="fireGlow"><stop offset="0%" stop-color="#ffb347" stop-opacity="0.5"/><stop offset="45%" stop-color="#ff8a3c" stop-opacity="0.2"/><stop offset="100%" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient>
<linearGradient id="hazeBC" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0"/><stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.14"/>
</linearGradient>
<linearGradient id="titleBC" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0%" stop-color="#ffffff"/><stop offset="40%" stop-color="#dbeafe"/>
  <stop offset="70%" stop-color="#f3e8ff"/><stop offset="100%" stop-color="#ffffff"/>
</linearGradient>
<filter id="glowBC" x="-15%" y="-45%" width="130%" height="190%"><feGaussianBlur stdDeviation="2.8"/></filter>
</defs>`;

  let sky = `<rect width="${W}" height="${H}" fill="url(#skyBC)"/>`;
  sky += `<circle cx="170" cy="98" r="160" fill="url(#nebP)"/>`;
  sky += `<circle cx="520" cy="128" r="175" fill="url(#nebC)"/>`;
  sky += `<circle cx="742" cy="72" r="135" fill="url(#nebM)"/>`;
  sky += makeStars(rnd, W, 136, 96);

  // estrella fugaz (de derecha a izquierda, como en P5)
  sky += `<g opacity="0">` +
    `<animateTransform attributeName="transform" type="translate" values="770,12;600,50;450,84" dur="5.6s" begin="1.4s" repeatCount="indefinite"/>` +
    `<animate attributeName="opacity" values="0;0;1;0.95;0;0" keyTimes="0;0.05;0.14;0.3;0.42;1" dur="5.6s" begin="1.4s" repeatCount="indefinite"/>` +
    `<rect x="0" y="0" width="4" height="4" fill="#ffffff"/><rect x="6" y="2" width="4" height="3" fill="#bfe6ff" opacity="0.7"/>` +
    `<rect x="12" y="4.5" width="4" height="2.5" fill="#bfe6ff" opacity="0.45"/><rect x="18" y="7" width="4" height="2" fill="#bfe6ff" opacity="0.25"/>` +
    `</g>`;

  // luna (P6)
  sky += `<g><animate attributeName="opacity" values="0.8;1;0.8" dur="6s" repeatCount="indefinite"/><circle cx="104" cy="44" r="56" fill="url(#moonGlowBC)"/></g>`;
  sky += moonPixel(104, 44, 18);

  // planeta con anillos (P5), flotando suave
  sky += `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-4;0,0" dur="8s" repeatCount="indefinite"/>` +
    `<circle cx="712" cy="106" r="66" fill="url(#planetGlowBC)"/>` +
    planetPixel(712, 106, 30, true) +
    `</g>`;

  // cohete (P5) ascendiendo despacio
  const rocket = `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-9;0,0" dur="4.4s" repeatCount="indefinite"/>` +
    `<rect x="155" y="150" width="6" height="12" fill="#ff9d4c" opacity="0.8"><animate attributeName="opacity" values="0.85;0.3;0.85" dur="0.32s" repeatCount="indefinite"/></rect>` +
    `<rect x="157" y="158" width="2" height="6" fill="#ffd866"><animate attributeName="opacity" values="0.9;0.25;0.9" dur="0.22s" repeatCount="indefinite"/></rect>` +
    `<rect x="150" y="140" width="4" height="10" fill="#ff5e8a"/><rect x="162" y="140" width="4" height="10" fill="#ff5e8a"/>` +
    `<rect x="152" y="120" width="12" height="26" fill="#e8f0ff"/>` +
    `<rect x="154" y="114" width="8" height="6" fill="#ff5e8a"/><rect x="156" y="110" width="4" height="4" fill="#ff5e8a"/>` +
    `<rect x="155" y="126" width="6" height="6" fill="#58d5f0"/><rect x="156" y="127" width="3" height="3" fill="#c9f7ff"/>` +
    `<rect x="149" y="146" width="3" height="8" fill="#ff5e8a"/><rect x="164" y="146" width="3" height="8" fill="#ff5e8a"/>` +
    `</g>`;
  sky += rocket;

  // colinas y bosque
  let land = `<rect x="0" y="120" width="${W}" height="80" fill="url(#hazeBC)"/>`;
  land += ridge(190, 26, "#15183c", 5151, W);
  land += ridge(200, 22, "#0f132f", 6262, W);

  // pinos lejanos
  for (let x = -8; x < W + 12; x += 24 + Math.floor(rnd() * 20)) {
    const h = 24 + Math.floor(rnd() * 28), w = 20 + Math.floor(rnd() * 12);
    land += pine(x, 190, h, w, rnd() < 0.5 ? "#1a2946" : "#172442", "#0e1a30");
  }
  // niebla entre capas
  land += `<rect x="0" y="160" width="${W}" height="26" fill="#8b5cf6" opacity="0.07"/>`;

  // pinos frontales (con claro para la fogata)
  const CLEAR_X = 548;
  for (let x = -6; x < W + 10; x += 30 + Math.floor(rnd() * 22)) {
    if (Math.abs(x - CLEAR_X) < 36) continue;
    const h = 46 + Math.floor(rnd() * 42), w = 30 + Math.floor(rnd() * 16);
    land += pine(x, 202, h, w, rnd() < 0.5 ? "#0c1c30" : "#0a172a", "#081324");
  }
  // suelo
  land += `<rect x="0" y="188" width="${W}" height="12" fill="#0a1528"/>`;
  // campamento
  land += campfire(CLEAR_X, 190);

  // luciérnagas (P6): estáticas titilando + algunas a la deriva
  const fFire = [];
  for (let i = 0; i < 16; i++) {
    const x = 14 + Math.floor(rnd() * (W - 28));
    const y = 112 + Math.floor(rnd() * 74);
    fFire.push(firefly(x, y, (1.8 + rnd() * 2.6).toFixed(1), (rnd() * 3).toFixed(1), null));
  }
  for (let i = 0; i < 8; i++) {
    const x = 40 + Math.floor(rnd() * (W - 80));
    const y = 108 + Math.floor(rnd() * 58);
    fFire.push(firefly(x, y, (2.2 + rnd() * 2.2).toFixed(1), (rnd() * 3).toFixed(1), { dx: 8 + Math.floor(rnd() * 10), dy: 8 + Math.floor(rnd() * 10), d: (6 + rnd() * 4).toFixed(1) }));
  }
  // un par de luciérnagas extra cerca de la fogata
  fFire.push(firefly(CLEAR_X - 22, 164, "2.2", "0.4", { dx: 8, dy: 10, d: "7" }));
  fFire.push(firefly(CLEAR_X + 26, 152, "2.6", "1.2", null));

  // título
  const TX = 214, TY = 14, TS = 6;
  const title =
    `<g filter="url(#glowBC)" fill="#8b8cff"><animate attributeName="opacity" values="0.5;0.85;0.5" dur="4.6s" repeatCount="indefinite"/>${pixelRects("KEVIN PLEYER", TX, TY, TS)}</g>` +
    `<g fill="#271a5c" transform="translate(3,3)">${pixelRects("KEVIN PLEYER", TX, TY, TS)}</g>` +
    `<g fill="url(#titleBC)">${pixelRects("KEVIN PLEYER", TX, TY, TS)}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
${defs}
${sky}
${land}
${fFire.join("")}
${title}
</svg>`;
}

// =====================================================================
// FOOTER: Bosque cósmico (854x70)
// =====================================================================
function bosqueFooter(W = 854, H = 70) {
  const rnd = mulberry32(7777);
  const defs = `<defs>
<linearGradient id="skyFBC" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0%" stop-color="#060921"/><stop offset="42%" stop-color="#0f1238"/>
  <stop offset="78%" stop-color="#1d1552"/><stop offset="100%" stop-color="#2f1c66"/>
</linearGradient>
<radialGradient id="fNebP"><stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.3"/><stop offset="100%" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
<radialGradient id="fNebC"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>
<radialGradient id="fPlanetGlow"><stop offset="0%" stop-color="#7cc4ff" stop-opacity="0.4"/><stop offset="100%" stop-color="#7cc4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="fFireGlow"><stop offset="0%" stop-color="#ffb347" stop-opacity="0.5"/><stop offset="100%" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient>
</defs>`;

  let o = `<rect width="${W}" height="${H}" fill="url(#skyFBC)"/>`;
  o += `<circle cx="160" cy="44" r="120" fill="url(#fNebP)"/>`;
  o += `<circle cx="560" cy="52" r="120" fill="url(#fNebC)"/>`;
  o += makeStars(rnd, W, 40, 34);

  // mini planeta con anillos a la derecha
  o += `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-2;0,0" dur="6s" repeatCount="indefinite"/>` +
    `<circle cx="792" cy="18" r="24" fill="url(#fPlanetGlow)"/>` +
    planetPixel(792, 18, 8, true) +
    `</g>`;

  // colina lejana + pinos lejanos
  o += ridge(70, 12, "#16193d", 1213, W);
  for (let x = -6; x < W + 8; x += 20 + Math.floor(rnd() * 16)) {
    const h = 16 + Math.floor(rnd() * 16), w = 16 + Math.floor(rnd() * 8);
    o += pine(x, 69, h, w, rnd() < 0.5 ? "#1b2a48" : "#182542", "#0e1a30");
  }
  o += `<rect x="0" y="62" width="${W}" height="8" fill="#0a1326"/>`;

  // pinos frontales con claro para fogata
  const GX = 300;
  for (let x = -4; x < W + 8; x += 24 + Math.floor(rnd() * 18)) {
    if (Math.abs(x - GX) < 26) continue;
    const h = 24 + Math.floor(rnd() * 20), w = 24 + Math.floor(rnd() * 10);
    o += pine(x, 71, h, w, rnd() < 0.5 ? "#0c1c30" : "#0a172a", "#081324");
  }
  // mini fogata
  o += `<circle cx="${GX}" cy="58" r="18" fill="url(#fFireGlow)"><animate attributeName="opacity" values="0.8;1;0.85;1;0.8" dur="1.4s" repeatCount="indefinite"/></circle>` +
    `<rect x="${GX - 6}" y="62" width="12" height="2" fill="#3a2418"/>` +
    `<g><animateTransform attributeName="transform" type="translate" values="0,0;0,-1;0,0;0,-0.5;0,0" dur="0.7s" repeatCount="indefinite"/>` +
    `<rect x="${GX - 2}" y="54" width="4" height="8" fill="#ff8a3c"/><rect x="${GX - 1}" y="52" width="3" height="6" fill="#ffd866"/></g>`;

  // luciérnagas
  for (let i = 0; i < 7; i++) {
    const x = 20 + Math.floor(rnd() * (W - 40)), y = 30 + Math.floor(rnd() * 26);
    const args = [(1.8 + rnd() * 2.2).toFixed(1), (rnd() * 2.5).toFixed(1), i < 3 ? { dx: 6 + Math.floor(rnd() * 6), dy: 6 + Math.floor(rnd() * 5), d: (6 + rnd() * 3).toFixed(1) } : null];
    o += firefly(x, y, args[0], args[1], args[2]);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
${defs}
${o}
</svg>`;
}

fs.writeFileSync("preview/banner-bosque-cosmico.svg", bosqueBanner());
fs.writeFileSync("preview/footer-bosque-cosmico.svg", bosqueFooter());
console.log("OK: banner-bosque-cosmico.svg (" + fs.statSync("preview/banner-bosque-cosmico.svg").size + " bytes), footer-bosque-cosmico.svg (" + fs.statSync("preview/footer-bosque-cosmico.svg").size + " bytes)");
