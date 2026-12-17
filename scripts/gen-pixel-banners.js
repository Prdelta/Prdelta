// Generador de banners pixel-art en SVG (city + voxel) para el README de Prdelta
// Uso: node scripts/gen-pixel-banners.js
const fs = require("fs");

// ---------- RNG determinista ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Fuente pixel 5x7 ----------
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

function pixelText(str, x0, y0, s, fill, shadow) {
  let out = "";
  const pitch = 6 * s;
  if (shadow) {
    for (let ci = 0; ci < str.length; ci++) {
      const g = FONT[str[ci].toUpperCase()];
      if (!g) continue;
      for (let r = 0; r < 7; r++)
        for (let c = 0; c < 5; c++)
          if (g[r][c] === "X")
            out += `<rect x="${x0 + ci * pitch + c * s + 3}" y="${y0 + r * s + 3}" width="${s}" height="${s}" fill="${shadow}"/>`;
    }
  }
  for (let ci = 0; ci < str.length; ci++) {
    const g = FONT[str[ci].toUpperCase()];
    if (!g) continue;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++)
        if (g[r][c] === "X")
          out += `<rect x="${x0 + ci * pitch + c * s}" y="${y0 + r * s}" width="${s}" height="${s}" fill="${fill}"/>`;
  }
  return out;
}

// ---------- Estrellas ----------
function stars(rnd, w, maxY, n, prefix) {
  let out = "";
  const colors = ["#f0f6fc", "#f0f6fc", "#d2a8ff", "#ffd866"];
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rnd() * w);
    const y = Math.floor(rnd() * maxY);
    const s = rnd() < 0.25 ? 3 : rnd() < 0.6 ? 2 : 1;
    const col = colors[Math.floor(rnd() * colors.length)];
    const twinkle = rnd() < 0.4;
    let anim = "";
    if (twinkle) {
      const dur = (2 + rnd() * 3).toFixed(1);
      const begin = (rnd() * 3).toFixed(1);
      anim = `<animate attributeName="opacity" values="1;0.15;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>`;
    }
    if (s === 3) {
      // estrella en cruz
      out += `<g>${anim}<rect x="${x - 1}" y="${y}" width="5" height="1" fill="${col}"/><rect x="${x + 1}" y="${y - 2}" width="1" height="5" fill="${col}"/></g>`;
    } else {
      out += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${col}">${anim}</rect>`;
    }
  }
  return out;
}

// ---------- Luna pixel ----------
function pixelMoon(cx, cy, r, glowId) {
  let out = `<circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="#f2e5b3" opacity="0.10"/>`;
  const body = "#f2e5b3", crater = "#d9c68f";
  const unit = 4;
  for (let dy = -r; dy <= r; dy += unit) {
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / unit) * unit;
    if (half <= 0) continue;
    out += `<rect x="${cx - half}" y="${cy + dy}" width="${half * 2}" height="${unit}" fill="${body}"/>`;
  }
  // cráteres
  out += `<rect x="${cx - 12}" y="${cy - 8}" width="8" height="8" fill="${crater}"/>`;
  out += `<rect x="${cx + 4}" y="${cy + 6}" width="12" height="8" fill="${crater}"/>`;
  out += `<rect x="${cx - 2}" y="${cy - 18}" width="8" height="4" fill="${crater}"/>`;
  return out;
}

// ---------- Banner 1: ciudad pixel ----------
function cityBanner(W = 854, H = 200) {
  const rnd = mulberry32(20261217);
  let sky = "";
  sky += `<defs><linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#120e26"/><stop offset="40%" stop-color="#251345"/>
    <stop offset="72%" stop-color="#4c2270"/><stop offset="100%" stop-color="#93407f"/>
  </linearGradient></defs>`;
  sky += `<rect width="${W}" height="${H}" fill="url(#skyC)"/>`;
  sky += stars(rnd, W, 110, 46, "c");
  sky += pixelMoon(742, 46, 26);

  // skyline trasero
  let back = `<g fill="#191036">`;
  let x = -10;
  while (x < W + 10) {
    const bw = 24 + Math.floor(rnd() * 38);
    const bh = 22 + Math.floor(rnd() * 38);
    back += `<rect x="${x}" y="${H - bh}" width="${bw}" height="${bh}"/>`;
    x += bw + 2 + Math.floor(rnd() * 6);
  }
  back += `</g>`;

  // skyline frontal con ventanas
  let front = "", windows = "", blinkers = "";
  x = -6;
  const winColors = ["#ffd866", "#79c0ff", "#ff7b9c", "#d2a8ff"];
  let blinkCount = 0;
  while (x < W + 6) {
    const bw = 30 + Math.floor(rnd() * 46);
    const bh = 26 + Math.floor(rnd() * 56);
    const by = H - bh;
    front += `<rect x="${x}" y="${by}" width="${bw}" height="${bh}" fill="#231648"/>`;
    // antena
    if (rnd() < 0.22 && bh > 45) {
      const ax = x + Math.floor(bw / 2);
      front += `<rect x="${ax}" y="${by - 12}" width="2" height="12" fill="#231648"/>`;
      const bd = (2 + rnd() * 2).toFixed(1);
      front += `<rect x="${ax - 1}" y="${by - 15}" width="4" height="4" fill="#ff5555"><animate attributeName="opacity" values="1;0.1;1" dur="${bd}s" repeatCount="indefinite"/></rect>`;
    }
    // ventanas
    for (let wy = by + 8; wy < H - 10; wy += 13) {
      for (let wx = x + 6; wx < x + bw - 8; wx += 11) {
        if (rnd() < 0.42) {
          const col = winColors[Math.floor(rnd() * winColors.length)];
          if (blinkCount < 9 && rnd() < 0.10) {
            const dur = (3 + rnd() * 4).toFixed(1);
            const begin = (rnd() * 4).toFixed(1);
            blinkers += `<rect x="${wx}" y="${wy}" width="5" height="7" fill="${col}"><animate attributeName="opacity" values="1;0.05;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></rect>`;
            blinkCount++;
          } else {
            windows += `<rect x="${wx}" y="${wy}" width="5" height="7" fill="${col}" opacity="${(0.65 + rnd() * 0.35).toFixed(2)}"/>`;
          }
        }
      }
    }
    x += bw + 3 + Math.floor(rnd() * 8);
  }

  // texto
  const text = pixelText("KEVIN PLEYER", 178, 34, 7, "#f0f6fc", "#4c2889");

  // suelo
  const ground = `<rect x="0" y="${H - 4}" width="${W}" height="4" fill="#0d1117"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
${sky}${back}${front}${windows}${blinkers}${text}${ground}
</svg>`;
}

// ---------- Banner 2: voxel / minecraft ----------
function isoCube(x, y, tW, tH, zH, top, left, right, extra = "") {
  const hw = tW / 2, hh = tH / 2;
  return `<g${extra}>
<polygon points="${x},${y} ${x + hw},${y + hh} ${x},${y + tH} ${x - hw},${y + hh}" fill="${top}"/>
<polygon points="${x - hw},${y + hh} ${x},${y + tH} ${x},${y + tH + zH} ${x - hw},${y + hh + zH}" fill="${left}"/>
<polygon points="${x + hw},${y + hh} ${x},${y + tH} ${x},${y + tH + zH} ${x + hw},${y + hh + zH}" fill="${right}"/>
</g>`;
}

function voxelBanner(W = 854, H = 200) {
  const rnd = mulberry32(777);
  let out = "";
  out += `<defs><linearGradient id="skyV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#100c22"/><stop offset="55%" stop-color="#221244"/>
    <stop offset="100%" stop-color="#5b2a72"/>
  </linearGradient></defs>`;
  out += `<rect width="${W}" height="${H}" fill="url(#skyV)"/>`;
  out += stars(rnd, W, 100, 40, "v");

  // luna cubo isométrica
  const cx = 745, cy = 30, ms = 44, mh = ms / 2;
  out += `<circle cx="${cx}" cy="${cy + ms / 2}" r="${ms}" fill="#f2e5b3" opacity="0.10"/>`;
  out += `<polygon points="${cx},${cy} ${cx + ms},${cy + ms / 2} ${cx},${cy + ms} ${cx - ms},${cy + ms / 2}" fill="#f2e5b3"/>`;
  out += `<polygon points="${cx - ms},${cy + ms / 2} ${cx},${cy + ms} ${cx},${cy + ms + 34} ${cx - ms},${cy + ms / 2 + 34}" fill="#cbb87f"/>`;
  out += `<polygon points="${cx + ms},${cy + ms / 2} ${cx},${cy + ms} ${cx},${cy + ms + 34} ${cx + ms},${cy + ms / 2 + 34}" fill="#a8945f"/>`;

  // terreno isométrico
  const COLS = 26, ROWS = 20, tW = 44, tH = 22, zH = 13;
  const originX = 400, originY = -76;
  const cubes = [];
  const glowTiles = new Set();
  for (let k = 0; k < 6; k++) glowTiles.add(`${Math.floor(rnd() * COLS)},${Math.floor(rnd() * ROWS)}`);
  const treeTiles = new Set();
  for (let k = 0; k < 8; k++) treeTiles.add(`${Math.floor(rnd() * (COLS - 2)) + 1},${Math.floor(rnd() * (ROWS - 2)) + 1}`);

  for (let s = 0; s <= COLS + ROWS - 2; s++) {
    for (let i = Math.max(0, s - ROWS + 1); i <= Math.min(COLS - 1, s); i++) {
      const j = s - i;
      let hgt = 1.6 + 1.5 * Math.sin(i * 0.5 + 2.0) + 1.2 * Math.cos(j * 0.42 + 1.0) + 0.9 * Math.sin((i + j) * 0.33 + 4.0);
      const h = Math.max(1, Math.min(5, Math.round(hgt)));
      const x = originX + (i - j) * (tW / 2);
      const yTop = originY + (i + j) * (tH / 2) - h * zH;
      if (yTop < -70 || yTop > 240) continue;
      const isGlow = glowTiles.has(`${i},${j}`);
      let top, left, right;
      if (isGlow) {
        top = "#58d5f0"; left = "#2b93ab"; right = "#1f6f81";
      } else {
        const v = Math.floor(rnd() * 3);
        top = ["#3f7d49", "#447f4a", "#3a7546"][v];
        left = "#2f5f39"; right = "#274e30";
      }
      let cube = isoCube(x, yTop, tW, tH, h * zH + 8, top, left, right);
      if (isGlow) {
        cube = cube.replace(`<polygon points="${x},${yTop}`, `<animate attributeName="opacity" values="1;0.55;1" dur="2.6s" repeatCount="indefinite"/><polygon points="${x},${yTop}`);
        cube = `<g opacity="0.95">${cube}</g>`;
      }
      cubes.push({ s, svg: cube, i, j, h, x, yTop });
      // árbol
      if (treeTiles.has(`${i},${j}`) && !isGlow) {
        const tx = x, ty = yTop - zH;
        let tree = isoCube(tx, ty, tW * 0.5, tH * 0.5, zH * 0.9, "#7a5230", "#5e3d22", "#4a301b");
        // copa: rhombus tops 3x3
        const leaf = "#2c6e38", leaf2 = "#357a40";
        const lw = tW * 0.45, lh = tH * 0.45;
        const pts = [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]];
        for (const [di, dj] of pts) {
          const lx = tx + (di - dj) * (lw / 2 + 2);
          const ly = ty - tH * 0.9 + (di + dj) * (lh / 2 + 1) - (di === 0 && dj === 0 ? tH * 0.35 : 0);
          tree += `<polygon points="${lx},${ly} ${lx + lw / 2},${ly + lh / 2} ${lx},${ly + lh} ${lx - lw / 2},${ly + lh / 2}" fill="${(di + dj) % 2 === 0 ? leaf : leaf2}"/>`;
        }
        cubes.push({ s: s + 0.01, svg: tree });
      }
    }
  }
  cubes.sort((a, b) => a.s - b.s);
  for (const c of cubes) out += c.svg;

  // texto
  out += pixelText("KEVIN PLEYER", 178, 30, 7, "#f0f6fc", "#3b1d5e");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n${out}\n</svg>`;
}

// ---------- Footer ciudad ----------
function footerCity(W = 854, H = 70) {
  const rnd = mulberry32(4242);
  let out = "";
  out += stars(rnd, W, 30, 14, "fc");
  let back = `<g fill="#191036">`, x = -10;
  while (x < W + 10) {
    const bw = 22 + Math.floor(rnd() * 34), bh = 12 + Math.floor(rnd() * 22);
    back += `<rect x="${x}" y="${H - bh}" width="${bw}" height="${bh}"/>`;
    x += bw + 2 + Math.floor(rnd() * 5);
  }
  back += `</g>`;
  let front = "", win = "";
  x = -6;
  while (x < W + 6) {
    const bw = 26 + Math.floor(rnd() * 40), bh = 10 + Math.floor(rnd() * 26);
    const by = H - bh;
    front += `<rect x="${x}" y="${by}" width="${bw}" height="${bh}" fill="#231648"/>`;
    for (let wy = by + 5; wy < H - 6; wy += 10)
      for (let wx = x + 5; wx < x + bw - 6; wx += 10)
        if (rnd() < 0.3) win += `<rect x="${wx}" y="${wy}" width="4" height="5" fill="#ffd866" opacity="0.85"/>`;
    x += bw + 3 + Math.floor(rnd() * 7);
  }
  out += back + front + win;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n${out}\n</svg>`;
}

// ---------- Footer voxel ----------
function footerVoxel(W = 854, H = 70) {
  let out = "";
  const COLS = 30, ROWS = 8, tW = 56, tH = 28, zH = 9;
  const originX = 427, originY = -40;
  const cubes = [];
  for (let s = 0; s <= COLS + ROWS - 2; s++) {
    for (let i = Math.max(0, s - ROWS + 1); i <= Math.min(COLS - 1, s); i++) {
      const j = s - i;
      const h = 1 + Math.round(0.8 + 0.7 * Math.sin(i * 0.55 + 1.0) + 0.5 * Math.cos(j * 0.8));
      const x = originX + (i - j) * (tW / 2);
      const yTop = originY + (i + j) * (tH / 2) - h * zH;
      if (yTop < -50 || yTop > 110) continue;
      cubes.push({ s, svg: isoCube(x, yTop, tW, tH, h * zH + 6, "#2d1b4e", "#241645", "#1c1038") });
    }
  }
  cubes.sort((a, b) => a.s - b.s);
  for (const c of cubes) out += c.svg;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n${out}\n</svg>`;
}

// ---------- Escribir archivos ----------
fs.writeFileSync("preview/banner-city.svg", cityBanner());
fs.writeFileSync("preview/banner-voxel.svg", voxelBanner());
fs.writeFileSync("preview/footer-city.svg", footerCity());
fs.writeFileSync("preview/footer-voxel.svg", footerVoxel());
console.log("OK: banner-city.svg, banner-voxel.svg, footer-city.svg, footer-voxel.svg");