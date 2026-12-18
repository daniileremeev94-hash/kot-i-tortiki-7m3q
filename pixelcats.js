/* Пиксельные казуальные котики (рендерер для игры «Кот и Тортики»).
   Окрасы берутся из общего SKINS (data.js): pattern, blaze, patches, earL/earR, tailTipCol и т.д.
   Цельные лапы, пушистый сужающийся хвост, усы с двух сторон, разные типы окраса.
   Позы: бег (6 кадров), прыжок, сидит анфас (меню/превью/облако). */

const CAT_ART_W = 112, CAT_ART_H = 118;
const CAT_XOFF = 4, CAT_YOFF = 27;
const CAT_FOOT_X = 58, CAT_FOOT_Y = 113;

/* ---------- примитивы ---------- */
function aRect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function aEll(g, cx, cy, rx, ry, c) {
  g.fillStyle = c;
  const x0 = Math.round(cx);
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = (y + 0.5 - cy) / ry;
    if (Math.abs(dy) >= 1) continue;
    const w = Math.round(rx * Math.sqrt(1 - dy * dy));
    if (w > 0) g.fillRect(x0 - w, y, 2 * w, 1);
  }
}
function aRR(g, x, y, w, h, r, c) {
  g.fillStyle = c;
  for (let yy = 0; yy < h; yy++) {
    let inset = 0;
    if (yy < r) { const d = r - yy - 0.5; inset = r - Math.sqrt(Math.max(0, r * r - d * d)); }
    else if (yy >= h - r) { const d = yy - (h - r) + 0.5; inset = r - Math.sqrt(Math.max(0, r * r - d * d)); }
    inset = Math.round(inset);
    g.fillRect(Math.round(x + inset), Math.round(y + yy), Math.max(1, Math.round(w - 2 * inset)), 1);
  }
}
function aLine(g, x0, y0, x1, y1, th, c) {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
  g.fillStyle = c;
  const off = Math.floor((th - 1) / 2);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    g.fillRect(Math.round(x0 + (x1 - x0) * t) - off, Math.round(y0 + (y1 - y0) * t) - off, th, th);
  }
}
function aTri(g, ax, ay, lx, rx, by, c) {
  g.fillStyle = c;
  const y0 = Math.round(Math.min(ay, by)), y1 = Math.round(Math.max(ay, by));
  for (let y = y0; y <= y1; y++) {
    const r = (y - ay) / (by - ay || 1);
    const x1 = ax + (lx - ax) * r, x2 = ax + (rx - ax) * r;
    g.fillRect(Math.round(Math.min(x1, x2)), y, Math.max(1, Math.round(Math.abs(x2 - x1)) + 1), 1);
  }
}
/* ---------- Ушки: скруглённые треугольники (как на референсе);
   форма и размер одинаковые для всех поз. Край подрезается по контуру головы ---------- */
function polyMask(poly, x0, y0, x1, y1) {
  const set = new Set();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    if (inside) set.add(x + ',' + y);
  }
  return set;
}
function offsetsR(r) {
  const a = [], R = Math.ceil(r);
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= r * r) a.push([dx, dy]);
  return a;
}
function dilateSet(set, r) {
  const out = new Set(), off = offsetsR(r);
  set.forEach(k => {
    const p = k.split(','), x = +p[0], y = +p[1];
    for (let i = 0; i < off.length; i++) out.add((x + off[i][0]) + ',' + (y + off[i][1]));
  });
  return out;
}
function erodeSet(set, r) {
  const out = new Set(), off = offsetsR(r);
  set.forEach(k => {
    const p = k.split(','), x = +p[0], y = +p[1];
    for (let i = 0; i < off.length; i++) if (!set.has((x + off[i][0]) + ',' + (y + off[i][1]))) return;
    out.add(k);
  });
  return out;
}
/* Круглое ушко-треугольник. (hx,hy,rx,ry) — параметры головы для привязки к макушке и обрезки;
   абсолютные размеры уха от rx/ry не зависят — одинаковые во всех позах. */
function drawRoundEar(g, sk, s, hx, hy, rx, ry, outerCol, innerCol, clip) {
  const O = sk.outline;
  const top = hy - ry;
  // Ухо-«лепесток», слегка наклонённое наружу: широкое скруглённое основание,
  // сужается к чуть острому кончику; рёбра выпуклые.
  const ob = [hx + s * 20.6, top + 8.4];   // наружный нижний угол (на боку головы)
  const ib = [hx + s * 4.2, top + 3.2];    // внутренний угол (на макушке)
  const ap = [hx + s * 16.2, top - 12.6];  // кончик, смещён наружу
  function bez(p0, c, p1, n) {
    const a = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]);
    }
    return a;
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const cOut = [mid(ob, ap)[0] + s * 2.8, mid(ob, ap)[1] + 0.4];   // наружное ребро — выпуклое наружу
  const cIn = [mid(ap, ib)[0] - s * 1.9, mid(ap, ib)[1] - 1.4];    // внутреннее ребро — слегка выпуклое
  const outerCurve = bez(ob, cOut, ap, 12);
  const innerCurve = bez(ap, cIn, ib, 12);
  const poly = outerCurve.concat(innerCurve.slice(1));
  function bbox(pts) { let a = [1e9, 1e9, -1e9, -1e9]; pts.forEach(p => { a[0] = Math.min(a[0], p[0]); a[1] = Math.min(a[1], p[1]); a[2] = Math.max(a[2], p[0]); a[3] = Math.max(a[3], p[1]); }); return a; }
  const bb = bbox(poly);
  const x0 = Math.floor(bb[0]) - 4, y0 = Math.floor(bb[1]) - 4, x1 = Math.ceil(bb[2]) + 4, y1 = Math.ceil(bb[3]) + 4;
  const sharp = polyMask(poly, x0, y0, x1, y1);
  const R = 2.5;
  const core = erodeSet(sharp, R);
  const fillSet = dilateSet(core, R);
  const outSet = dilateSet(core, R + 2.7);
  const clipOk = (x, y) => {
    if (!clip) return true;
    const dx = (x + 0.5 - clip[0]) / clip[2], dy = (y + 0.5 - clip[1]) / clip[3];
    if (dx * dx + dy * dy <= 1) return true;
    if (Math.abs(dx) >= 1) return false;
    const topY = clip[1] - clip[3] * Math.sqrt(1 - dx * dx);
    return (y + 0.5) <= topY;
  };
  function paint(set, col) {
    g.fillStyle = col;
    set.forEach(k => { const p = k.split(','); const x = +p[0], y = +p[1]; if (clipOk(x, y)) g.fillRect(x, y, 1, 1); });
  }
  paint(outSet, O);
  paint(fillSet, outerCol);

  // --- розовая серединка: та же форма, ужатая к центру и чуть сдвинутая к основанию ---
  const cen = [(ob[0] + ib[0] + ap[0]) / 3 + s * 0.3, (ob[1] + ib[1] + ap[1]) / 3 + 0.9];
  const k = 0.74;
  const sc = p => [cen[0] + (p[0] - cen[0]) * k, cen[1] + (p[1] - cen[1]) * k];
  const ob2 = sc(ob), ib2 = sc(ib), ap2 = sc(ap);
  const cOut2 = sc(cOut), cIn2 = sc(cIn);
  const pPoly = bez(ob2, cOut2, ap2, 10).concat(bez(ap2, cIn2, ib2, 10).slice(1));
  const pb = bbox(pPoly);
  const pSharp = polyMask(pPoly, Math.floor(pb[0]) - 3, Math.floor(pb[1]) - 3, Math.ceil(pb[2]) + 3, Math.ceil(pb[3]) + 3);
  const pR = 1.5;
  const pSet = dilateSet(erodeSet(pSharp, pR), pR);
  paint(pSet, innerCol);

  // --- меховые «язычки» у внутреннего края (как на референсе) ---
  [0.24, 0.45, 0.66].forEach(t => {
    const idx = Math.round(t * (innerCurve.length - 1));
    const p = innerCurve[idx];
    const tip = [p[0] + s * 5.2, p[1] - 1.5];
    const pA = innerCurve[Math.max(0, idx - 1)], pB = innerCurve[Math.min(innerCurve.length - 1, idx + 1)];
    const tri = [[pA[0] - s * 0.6, pA[1] - 0.8], tip, [pB[0] - s * 0.6, pB[1] + 0.8]];
    const tb = bbox(tri);
    const tm = polyMask(tri, Math.floor(tb[0]) - 1, Math.floor(tb[1]) - 1, Math.ceil(tb[2]) + 1, Math.ceil(tb[3]) + 1);
    g.fillStyle = outerCol;
    tm.forEach(key => { const q = key.split(','); const x = +q[0], y = +q[1]; if (pSet.has(key) && clipOk(x, y)) g.fillRect(x, y, 1, 1); });
  });
}

function crPoint(pts, u) {
  const n = pts.length;
  const i = Math.min(n - 2, Math.max(0, Math.floor(u)));
  const t = u - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
  const t2 = t * t, t3 = t2 * t;
  const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}

/* ---------- пушистый хвост с плавным сужением (без «шарика») ---------- */
function drawTail3(g, sk, pts, wBase, wTip, tipCol, bands) {
  const O = sk.outline;
  const baseCol = sk.tailCol || sk.fur;
  const N = 36;
  const samples = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const p = crPoint(pts, u * (pts.length - 1));
    const w = wBase + (wTip - wBase) * (u * u * (3 - 2 * u));
    samples.push({ x: p[0], y: p[1], r: w / 2, u });
  }
  samples.forEach(s => aEll(g, s.x, s.y, s.r + 2.6, s.r + 2.6, O));
  samples.forEach(s => aEll(g, s.x, s.y, s.r, s.r, baseCol));
  if (bands) {
    for (const b of bands) {
      const idx = Math.max(2, Math.min(N - 2, Math.round(b * N)));
      const s = samples[idx], prev = samples[idx - 1];
      const ang = Math.atan2(s.y - prev.y, s.x - prev.x);
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      const L = s.r * 0.78;
      aLine(g, s.x - nx * L, s.y - ny * L, s.x + nx * L, s.y + ny * L, 3, sk.stripe);
    }
  }
  if (tipCol) {
    samples.forEach(s => { if (s.u >= 0.86) aEll(g, s.x, s.y, s.r * 0.95, s.r * 0.95, tipCol); });
  }
}

/* ---------- лапки ---------- */
function legShape3(g, x, top, bottom, c, grow) {
  aRR(g, x - 5 - grow, top - grow, 11 + 2 * grow, bottom - top + 1 + grow, 3 + Math.round(grow * 0.6), c);
  aRR(g, x - 6 - grow, bottom - 5 - grow, 13 + 2 * grow, 7 + grow, 3 + Math.round(grow * 0.4), c);
}
function legPaw3(g, sk, x, bottom) {
  aRR(g, x - 6, bottom - 5, 13, 7, 3, sk.sockCol || sk.belly);
  // пальчики
  aRect(g, x - 2, bottom - 4, 1, 3, 'rgba(0,0,0,.20)');
  aRect(g, x + 2, bottom - 4, 1, 3, 'rgba(0,0,0,.20)');
  // цельный U-образный контур подушечки снизу: бока + скруглённый низ
  const O = sk.outline;
  aRect(g, x - 8, bottom - 4, 2, 5, O);
  aRect(g, x - 7, bottom, 3, 2, O);
  aRect(g, x - 5, bottom + 1, 10, 2, O);
  aRect(g, x + 4, bottom, 3, 2, O);
  aRect(g, x + 6, bottom - 4, 2, 5, O);
}
function drawLegFar3(g, sk, x, top, bottom, col) {
  legShape3(g, x, top, bottom, sk.outline, 3);
  legShape3(g, x, top, bottom, col, 0);
  legPaw3(g, sk, x, bottom);
}

/* ---------- узор на теле: пятна с обрезкой по силуэту ---------- */
function drawPatches3(g, sk, part, ox, oy, srx, sry, clipShapes) {
  if (!sk.patches) return;
  for (const p of sk.patches) {
    if (p.part !== part) continue;
    const col = p.color === 'belly' ? sk.belly : p.color;
    const px = ox + p.x * srx, py = oy + p.y * sry;
    const prx = p.rx * srx, pry = p.ry * sry;
    g.fillStyle = col;
    const y0 = Math.floor(py - pry), y1 = Math.ceil(py + pry);
    for (let y = y0; y <= y1; y++) {
      const dy = (y + 0.56 - py) / pry;
      if (Math.abs(dy) >= 1) continue;
      const w = Math.round(prx * Math.sqrt(1 - dy * dy));
      const xa = Math.round(px) - w, xb = Math.round(px) + w - 1;
      for (let x = xa; x <= xb; x++) {
        // точка должна лежать и в пятне, и внутри силуэта (чуть уже заливки, чтобы не залезать на контур)
        let inside = false;
        for (const c of clipShapes) {
          const cx0 = (x + 0.5 - c[0]) / Math.max(1, c[2] - 1.5), cy0 = (y + 0.5 - c[1]) / Math.max(1, c[3] - 1.5);
          if (cx0 * cx0 + cy0 * cy0 <= 1) { inside = true; break; }
        }
        if (inside) g.fillRect(x, y, 1, 1);
      }
    }
  }
}

/* ---------- ГОЛОВА ---------- */
function drawHead3(g, sk, hx, hy, rx, ry, o) {
  o = o || {};
  const O = sk.outline;
  const earOuter = sk.earOuter || sk.fur;
  const earClip = [hx, hy, rx + 3, ry + 3];
  // ушки — скруглённые треугольники, те же, что и в сидячей позе
  drawRoundEar(g, sk, -1, hx, hy, rx, ry, sk.earL || earOuter, sk.ear, earClip);
  drawRoundEar(g, sk, 1, hx, hy, rx, ry, sk.earR || earOuter, sk.ear, earClip);

  // голова с небольшим расширением к щёчкам
  const chL = [hx - rx * 0.42, hy + ry * 0.32, rx * 0.72, ry * 0.68];
  const chR = [hx + rx * 0.42, hy + ry * 0.32, rx * 0.72, ry * 0.68];
  aEll(g, hx, hy, rx + 3, ry + 3, O);
  aEll(g, chL[0], chL[1], chL[2] + 3, chL[3] + 3, O);
  aEll(g, chR[0], chR[1], chR[2] + 3, chR[3] + 3, O);
  aEll(g, hx, hy, rx, ry, sk.fur);
  aEll(g, chL[0], chL[1], chL[2], chL[3], sk.fur);
  aEll(g, chR[0], chR[1], chR[2], chR[3], sk.fur);

  // пятна на голове
  if (sk.pattern === 'patches') drawPatches3(g, sk, 'head', hx, hy, rx, ry, [[hx, hy, rx, ry], [chL[0], chL[1], chL[2], chL[3]], [chR[0], chR[1], chR[2], chR[3]]]);

  // маска сиама
  const mx = hx + rx * 0.30, my = hy + ry * 0.38;
  if (sk.pattern === 'points') {
    aEll(g, mx - 1, my - 1, rx * 0.78, ry * 0.66, sk.furDark);
  }

  // пушистые щёчки-иголочки
  const tuftY = hy + ry * 0.26;
  [[-1, hx - rx - 1], [1, hx + rx + 1]].forEach(([sgn, bx]) => {
    aTri(g, bx + sgn * 6, tuftY - 2, bx - sgn * 2, bx - sgn * 2, tuftY + 5, O);
    aTri(g, bx + sgn * 5, tuftY - 1, bx, bx, tuftY + 3, sk.fur);
  });
  g.save(); g.globalAlpha = 0.14;
  aEll(g, hx - rx * 0.25, hy + ry * 0.62, rx * 0.7, ry * 0.3, sk.furDark);
  g.restore();

  // полосочки на лбу и щеке (только табби)
  if (sk.pattern === 'tabby') {
    const top = hy - ry + 4;
    aLine(g, hx - 6, top, hx - 5, top + 7, 3, sk.stripe);
    aLine(g, hx, top - 1, hx, top + 9, 3, sk.stripe);
    aLine(g, hx + 6, top, hx + 5, top + 7, 3, sk.stripe);
    aLine(g, hx - rx + 3, hy + ry * 0.10, hx - rx + 9, hy + ry * 0.15, 2, sk.stripe);
    aLine(g, hx - rx + 4, hy + ry * 0.30, hx - rx + 9, hy + ry * 0.34, 2, sk.stripe);
  }
  // белая «проточина» на лбу (смокинг)
  if (sk.blaze) {
    aTri(g, hx + rx * 0.14, hy + ry * 0.02, hx - 5, hx + 5, hy - ry * 0.86, sk.belly);
  }

  // мордочка
  aEll(g, mx - 6, my + 1.5, 8, 6.5, sk.muzzle);
  aEll(g, mx + 6, my + 1.5, 8, 6.5, sk.muzzle);
  aEll(g, mx, my + 7, 5.5, 4, sk.muzzle);
  // румянец
  aEll(g, hx - rx * 0.66, hy + ry * 0.34, 4, 2.2, 'rgba(255,120,160,.42)');
  aEll(g, hx + rx * 0.68, hy + ry * 0.34, 4, 2.2, 'rgba(255,120,160,.42)');

  // глазки
  const eyes = [[Math.round(hx - rx * 0.43), Math.round(hy - ry * 0.04)], [Math.round(hx + rx * 0.45), Math.round(hy - ry * 0.07)]];
  const closed = o.blink || o.sleepy;
  if (closed) {
    eyes.forEach(e => {
      const ex = e[0], ey = e[1];
      aRect(g, ex - 4, ey, 3, 2, O); aRect(g, ex + 1, ey, 3, 2, O);
      aRect(g, ex - 2, ey + 1, 1, 2, O); aRect(g, ex + 1, ey + 1, 1, 2, O);
      aRect(g, ex - 1, ey + 2, 2, 2, O);
    });
  } else {
    eyes.forEach(e => {
      const ex = e[0], ey = e[1];
      aRR(g, ex - 3, ey - 5, 7, 10, 3, sk.eye);
      aRect(g, ex - 2, ey - 3, 3, 3, '#ffffff');
      aRect(g, ex + 1, ey + 1, 2, 2, 'rgba(255,255,255,.6)');
    });
  }

  // носик и ротик
  const nx = Math.round(mx), ny = Math.round(my + 1);
  aRect(g, nx - 2, ny - 2, 5, 2, O);
  aRect(g, nx - 1, ny - 1, 3, 1, '#f29ab0');
  aRect(g, nx - 2, ny, 4, 2, '#e87a95');
  aRect(g, nx - 1, ny + 1, 2, 1, '#d76a86');
  aLine(g, nx, ny + 2, nx, ny + 4, 2, O);
  aLine(g, nx - 1, ny + 4, nx - 5, ny + 6, 2, O);
  aLine(g, nx + 1, ny + 4, nx + 5, ny + 6, 2, O);

  // усики — с двух сторон, от краёв щёчек наружу
  const wc = sk.whisker || '#ffffff';
  g.save();
  g.globalAlpha = 0.92;
  const L = 13;
  const rX = hx + rx - 1, lX = hx - rx + 1;
  aLine(g, rX, hy + ry * 0.12, rX + L, hy + ry * 0.02, 2, wc);
  aLine(g, rX + 1, hy + ry * 0.30, rX + L + 2, hy + ry * 0.32, 2, wc);
  aLine(g, rX, hy + ry * 0.48, rX + L - 1, hy + ry * 0.64, 2, wc);
  aLine(g, lX, hy + ry * 0.12, lX - L, hy + ry * 0.02, 2, wc);
  aLine(g, lX - 1, hy + ry * 0.30, lX - L - 2, hy + ry * 0.32, 2, wc);
  aLine(g, lX, hy + ry * 0.48, lX - L + 1, hy + ry * 0.64, 2, wc);
  g.restore();
}

/* ---------- общие детали тела ---------- */
function bodyDetails3(g, sk, o) {
  // o: { bx, by, brx, bry, sx, sy, srx, sry, bob, stripes:[...], bellyX, chest }
  const bob = o.bob || 0;
  if (sk.pattern === 'tabby' && o.stripes) {
    o.stripes.forEach(s => aLine(g, s[0], s[1] + bob, s[2], s[3] + bob, 4, sk.stripe));
  }
  g.save(); g.globalAlpha = 0.12;
  aEll(g, o.bx + 4, o.by + 9 + bob, o.brx - 4, 5, sk.furDark);
  g.restore();
}

/* ---------- ПОЗА: БЕГ (6 кадров, лапы-маятники от плеча/бедра) ---------- */
function limbOutline(g, hipX, hipY, pawX, pawBottom, O) {
  aLine(g, hipX, hipY, pawX, pawBottom - 5, 13, O);
  aEll(g, pawX, pawBottom - 3, 8.6, 5.6, O);
}
function limbFill(g, sk, hipX, hipY, pawX, pawBottom, col) {
  aLine(g, hipX, hipY, pawX, pawBottom - 5, 8, col);
  aEll(g, pawX, pawBottom - 3, 6.8, 4.2, sk.sockCol || sk.belly);
  aRect(g, pawX - 2, pawBottom - 4, 1, 3, 'rgba(0,0,0,.20)');
  aRect(g, pawX + 2, pawBottom - 4, 1, 3, 'rgba(0,0,0,.20)');
}
function drawRun3(g, sk, frame) {
  const O = sk.outline;
  const f = ((Math.floor(frame) % 6) + 6) % 6;
  const bob = [0, -2, -2, 0, -2, -2][f];
  // диагональная рысь: пара 1 = передняя ближняя + задняя дальняя, пара 2 = противоположные
  const S1 = [10, 6, -2, -9, -6, 2], L1 = [0, 0, 1, 4, 7, 4];
  const S2 = [-9, -6, 2, 10, 6, -2], L2 = [4, 7, 4, 0, 0, 1];
  const s1 = S1[f], l1 = L1[f], s2 = S2[f], l2 = L2[f];
  // хвост струится и виляет
  const ty = [0, -2, -3, -1, 1, 0][f];
  const tx = [0, 1, 2, 1, -1, -2][f];
  const ttip = (sk.tailTipCol === null) ? null : (sk.tailTipCol || sk.belly);
  drawTail3(g, sk, [
    [25, 58 + bob],
    [15 + tx * 0.4, 54 + bob + ty * 0.4],
    [8 + tx, 45 + bob + ty],
    [6.5 + tx * 0.6, 34 + bob + ty * 0.8],
    [10 + tx * 0.3, 25 + bob + ty * 0.4],
    [19, 22 + bob + ty * 0.3]
  ], 11, 7, ttip, sk.pattern === 'tabby' ? [0.22, 0.45, 0.66] : null);

  // точки крепления лап (двигаются вместе с телом)
  const hipBF = [34, 64 + bob], hipFF = [63, 64 + bob];   // дальние: задняя, передняя
  const hipBN = [27, 64 + bob], hipFN = [55, 65 + bob];   // ближние: задняя, передняя
  const pawBF = [hipBF[0] + s1, 84 - l1];
  const pawFF = [hipFF[0] + s2, 84 - l2];
  const pawBN = [hipBN[0] + s2, 84 - l2];
  const pawFN = [hipFN[0] + s1, 84 - l1];

  // 1) дальние лапы (полностью, за телом)
  limbOutline(g, hipBF[0], hipBF[1], pawBF[0], pawBF[1], O);
  limbOutline(g, hipFF[0], hipFF[1], pawFF[0], pawFF[1], O);
  limbFill(g, sk, hipBF[0], hipBF[1], pawBF[0], pawBF[1], sk.furDark);
  limbFill(g, sk, hipFF[0], hipFF[1], pawFF[0], pawFF[1], sk.furDark);

  const BX = 40, BY = 58 + bob, BRX = 28, BRY = 17;
  const SX = 54, SY = 55 + bob, SRX = 17, SRY = 15;

  // 2) общий контур: тело + плечо + ближние лапы (слитно, без шва)
  aEll(g, BX, BY, BRX + 3, BRY + 3, O);
  aEll(g, SX, SY, SRX + 3, SRY + 3, O);
  limbOutline(g, hipBN[0], hipBN[1], pawBN[0], pawBN[1], O);
  limbOutline(g, hipFN[0], hipFN[1], pawFN[0], pawFN[1], O);
  // 3) заливка
  aEll(g, BX, BY, BRX, BRY, sk.fur);
  aEll(g, SX, SY, SRX, SRY, sk.fur);
  limbFill(g, sk, hipBN[0], hipBN[1], pawBN[0], pawBN[1], sk.fur);
  limbFill(g, sk, hipFN[0], hipFN[1], pawFN[0], pawFN[1], sk.fur);
  // 4) пятна на теле
  if (sk.pattern === 'patches') drawPatches3(g, sk, 'body', BX, BY, BRX, BRY, [[BX, BY, BRX, BRY], [SX, SY, SRX, SRY]]);
  // 5) полосочки и тень
  bodyDetails3(g, sk, { bx: BX, by: BY, brx: BRX, bry: BRY, stripes: [[27, 49, 30, 57], [37, 47, 39, 56], [47, 47, 48, 55]], bob });
  // 6) грудка и пузико
  aEll(g, 59, 56 + bob, 12, 11, sk.belly);
  aEll(g, 46, 64 + bob, 15, 6, sk.belly);
  // 7) голова с лёгким кивком
  const nod = [0, 0, 1, 0, 0, 1][f];
  drawHead3(g, sk, 61, 33 + bob + nod, 20, 16.5, {});
}

/* ---------- ПОЗА: ПРЫЖОК ---------- */
function drawJump3(g, sk) {
  const O = sk.outline;
  const ttip = (sk.tailTipCol === null) ? null : (sk.tailTipCol || sk.belly);
  drawTail3(g, sk, [[24, 56], [14, 53], [7, 44], [6, 33], [11, 25], [20, 23]], 11, 7, ttip, sk.pattern === 'tabby' ? [0.22, 0.45, 0.66] : null);
  // поджатые дальние лапы
  drawLegFar3(g, sk, 30, 64, 80, sk.furDark);
  drawLegFar3(g, sk, 62, 64, 79, sk.furDark);
  const BX = 42, BY = 58, BRX = 28, BRY = 17;
  const SX = 55, SY = 55, SRX = 17, SRY = 15;
  const legs = [[20, 65, 83], [55, 65, 84]];
  aEll(g, BX, BY, BRX + 3, BRY + 3, O);
  aEll(g, SX, SY, SRX + 3, SRY + 3, O);
  legs.forEach(l => legShape3(g, l[0], l[1], l[2], O, 3));
  aEll(g, BX, BY, BRX, BRY, sk.fur);
  aEll(g, SX, SY, SRX, SRY, sk.fur);
  legs.forEach(l => legShape3(g, l[0], l[1], l[2], sk.fur, 0));
  if (sk.pattern === 'patches') drawPatches3(g, sk, 'body', BX, BY, BRX, BRY, [[BX, BY, BRX, BRY], [SX, SY, SRX, SRY]]);
  bodyDetails3(g, sk, { bx: BX, by: BY, brx: BRX, bry: BRY, stripes: [[29, 49, 32, 57], [39, 47, 41, 56], [49, 47, 50, 55]] });
  aEll(g, 60, 56, 12, 11, sk.belly);
  aEll(g, 48, 64, 15, 6, sk.belly);
  legs.forEach(l => legPaw3(g, sk, l[0], l[2]));
  drawHead3(g, sk, 61, 34, 20, 16.5, {});
}

/* ---------- ГОЛОВА АНФАС (для сидячей позы) ---------- */
function drawHeadFront3(g, sk, hx, hy, rx, ry, o) {
  o = o || {};
  const O = sk.outline;
  const earOuter = sk.earOuter || sk.fur;
  const earClip = [hx, hy, rx + 3, ry + 3];
  // ушки — скруглённые треугольники; те же самые, что и в беге/прыжке (один размер)
  [-1, 1].forEach(s => {
    drawRoundEar(g, sk, s, hx, hy, rx, ry, s < 0 ? (sk.earL || earOuter) : (sk.earR || earOuter), sk.ear, earClip);
  });
  // голова + щёчки
  const chL = [hx - rx * 0.42, hy + ry * 0.32, rx * 0.72, ry * 0.68];
  const chR = [hx + rx * 0.42, hy + ry * 0.32, rx * 0.72, ry * 0.68];
  aEll(g, hx, hy, rx + 3, ry + 3, O);
  aEll(g, chL[0], chL[1], chL[2] + 3, chL[3] + 3, O);
  aEll(g, chR[0], chR[1], chR[2] + 3, chR[3] + 3, O);
  aEll(g, hx, hy, rx, ry, sk.fur);
  aEll(g, chL[0], chL[1], chL[2], chL[3], sk.fur);
  aEll(g, chR[0], chR[1], chR[2], chR[3], sk.fur);

  // пятна
  if (sk.pattern === 'patches') drawPatches3(g, sk, 'head', hx, hy, rx, ry, [[hx, hy, rx, ry], [chL[0], chL[1], chL[2], chL[3]], [chR[0], chR[1], chR[2], chR[3]]]);
  // маска сиама
  if (sk.pattern === 'points') aEll(g, hx, hy + ry * 0.14, rx * 0.80, ry * 0.62, sk.furDark);

  // пушистые щёчки-иголочки
  const tuftY = hy + ry * 0.26;
  [[-1, hx - rx - 1], [1, hx + rx + 1]].forEach(([sgn, bx]) => {
    aTri(g, bx + sgn * 6, tuftY - 2, bx - sgn * 2, bx - sgn * 2, tuftY + 5, O);
    aTri(g, bx + sgn * 5, tuftY - 1, bx, bx, tuftY + 3, sk.fur);
  });
  // тень под подбородком
  g.save(); g.globalAlpha = 0.14;
  aEll(g, hx, hy + ry * 0.66, rx * 0.62, ry * 0.28, sk.furDark);
  g.restore();

  // полосочки (табби): лоб и щёчки
  if (sk.pattern === 'tabby') {
    const top = hy - ry + 5;
    aLine(g, hx - 6, top, hx - 5, top + 8, 3, sk.stripe);
    aLine(g, hx, top - 1, hx, top + 10, 3, sk.stripe);
    aLine(g, hx + 6, top, hx + 5, top + 8, 3, sk.stripe);
    [-1, 1].forEach(s => {
      aLine(g, hx + s * (rx - 3), hy + ry * 0.10, hx + s * (rx - 9), hy + ry * 0.16, 2, sk.stripe);
      aLine(g, hx + s * (rx - 4), hy + ry * 0.32, hx + s * (rx - 9), hy + ry * 0.38, 2, sk.stripe);
    });
  }
  // белая проточина (смокинг)
  if (sk.blaze) {
    aTri(g, hx, hy + ry * 0.06, hx - 5, hx + 5, hy - ry * 0.84, sk.belly);
  }

  // мордочка: две подушечки + подбородок
  const my = hy + ry * 0.40;
  aEll(g, hx - 6.5, my + 1, 8.5, 6.6, sk.muzzle);
  aEll(g, hx + 6.5, my + 1, 8.5, 6.6, sk.muzzle);
  aEll(g, hx, my + 7, 5.8, 4.2, sk.muzzle);
  // румянец
  aEll(g, hx - rx * 0.70, hy + ry * 0.34, 4.5, 2.4, 'rgba(255,120,160,.42)');
  aEll(g, hx + rx * 0.70, hy + ry * 0.34, 4.5, 2.4, 'rgba(255,120,160,.42)');

  // глазки
  const eyeY = Math.round(hy + 0.5);
  const eyes = [[Math.round(hx - rx * 0.44), eyeY], [Math.round(hx + rx * 0.44), eyeY]];
  const closed = o.blink || o.sleepy;
  if (closed) {
    eyes.forEach(e => {
      const ex = e[0], ey = e[1];
      aRect(g, ex - 5, ey, 3, 2, O); aRect(g, ex + 2, ey, 3, 2, O);
      aRect(g, ex - 2, ey + 1, 1, 2, O); aRect(g, ex + 1, ey + 1, 1, 2, O);
      aRect(g, ex - 1, ey + 2, 2, 2, O);
    });
  } else {
    eyes.forEach(e => {
      const ex = e[0], ey = e[1];
      aRR(g, ex - 4, ey - 6, 8, 12, 4, sk.eye);
      aRect(g, ex - 3, ey - 4, 3, 3, '#ffffff');
      aRect(g, ex + 1, ey + 1, 2, 2, 'rgba(255,255,255,.6)');
    });
  }

  // носик и ротик
  const ny = Math.round(my - 1);
  aRect(g, hx - 2, ny - 2, 5, 2, O);
  aRect(g, hx - 1, ny - 1, 3, 1, '#f29ab0');
  aRect(g, hx - 2, ny, 4, 2, '#e87a95');
  aRect(g, hx - 1, ny + 1, 2, 1, '#d76a86');
  aLine(g, hx, ny + 2, hx, ny + 4, 2, O);
  aLine(g, hx - 1, ny + 4, hx - 5, ny + 6, 2, O);
  aLine(g, hx + 1, ny + 4, hx + 5, ny + 6, 2, O);

  // усики с двух сторон
  const wc = sk.whisker || '#ffffff';
  g.save();
  g.globalAlpha = 0.92;
  const L = 13;
  const lX = hx - rx - 1, rX = hx + rx + 1;
  [-1, 1].forEach(s => {
    const bx = s < 0 ? lX : rX;
    aLine(g, bx, hy + ry * 0.12, bx + s * L, hy + ry * 0.02, 2, wc);
    aLine(g, bx + s, hy + ry * 0.30, bx + s * (L + 2), hy + ry * 0.32, 2, wc);
    aLine(g, bx, hy + ry * 0.48, bx + s * (L - 1), hy + ry * 0.64, 2, wc);
  });
  g.restore();
}

/* ---------- ПОЗА: СИДИТ АНФАС (idle/меню/облако) ---------- */
function drawSit3(g, sk, opts) {
  opts = opts || {};
  const O = sk.outline;
  const hx = 54;
  const ttip = (sk.tailTipCol === null) ? null : (sk.tailTipCol || sk.belly);
  // хвост слева, за телом
  drawTail3(g, sk, [[38, 76], [27, 78], [17, 72], [13, 59], [17, 46], [25, 41]], 11, 7.5, ttip, sk.pattern === 'tabby' ? [0.22, 0.45, 0.66] : null);

  const BX = hx, BY = 66, BRX = 17, BRY = 15.5;
  const legs = [[hx - 6, 71, 85], [hx + 6, 71, 85]];
  const hfL = [hx - 19, 82.5, 6.5, 4.5]; // задние лапки (эллипсы)
  const hfR = [hx + 19, 82.5, 6.5, 4.5];
  // контур
  aEll(g, BX, BY, BRX + 3, BRY + 3, O);
  aEll(g, hfL[0], hfL[1], hfL[2] + 3, hfL[3] + 3, O);
  aEll(g, hfR[0], hfR[1], hfR[2] + 3, hfR[3] + 3, O);
  legs.forEach(l => legShape3(g, l[0], l[1], l[2], O, 3));
  // заливка
  aEll(g, BX, BY, BRX, BRY, sk.fur);
  aEll(g, hfL[0], hfL[1], hfL[2], hfL[3], sk.fur);
  aEll(g, hfR[0], hfR[1], hfR[2], hfR[3], sk.fur);
  legs.forEach(l => legShape3(g, l[0], l[1], l[2], sk.fur, 0));
  // пятна на теле
  if (sk.pattern === 'patches') drawPatches3(g, sk, 'body', BX, BY, BRX, BRY, [[BX, BY, BRX, BRY]]);
  // лёгкая тень
  g.save(); g.globalAlpha = 0.12;
  aEll(g, BX, BY + 11, BRX - 3, 5, sk.furDark);
  g.restore();
  // полосочки на боках (табби)
  if (sk.pattern === 'tabby') {
    [-1, 1].forEach(s => {
      aLine(g, BX + s * (BRX - 4), BY - 4, BX + s * (BRX - 8), BY + 3, 3, sk.stripe);
      aLine(g, BX + s * (BRX - 3), BY + 2, BX + s * (BRX - 7), BY + 8, 3, sk.stripe);
    });
  }
  // белая грудка по центру
  aEll(g, BX, BY + 3, 10, 11.5, sk.belly);
  // носочки на лапках
  const sock = sk.sockCol || sk.belly;
  aEll(g, hfL[0], hfL[1], hfL[2] - 1, hfL[3] - 1, sock);
  aEll(g, hfR[0], hfR[1], hfR[2] - 1, hfR[3] - 1, sock);
  aRect(g, hfL[0] - 2, hfL[1], 1, 3, 'rgba(0,0,0,.18)');
  aRect(g, hfR[0] + 2, hfR[1], 1, 3, 'rgba(0,0,0,.18)');
  legs.forEach(l => legPaw3(g, sk, l[0], l[2], true));
  // контур передних лапок, чтобы читалась форма (короткие линии у основания)
  aLine(g, hx, 78, hx, 85, 2, O);
  aLine(g, hx - 12, 78, hx - 12, 84, 2, O);
  aLine(g, hx + 12, 78, hx + 12, 84, 2, O);
  // голова анфас
  drawHeadFront3(g, sk, hx, 35, 24, 20.5, opts);
}

/* ---------- АКСЕССУАРЫ РОСТА (пиксель-арт, поверх головы) ---------- */
function fillPoly3(g, pts, col) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
  const set = polyMask(pts, Math.floor(x0) - 1, Math.floor(y0) - 1, Math.ceil(x1) + 1, Math.ceil(y1) + 1);
  g.fillStyle = col;
  set.forEach(k => { const q = k.split(','); g.fillRect(+q[0], +q[1], 1, 1); });
}
function paintSet3(g, set, col) {
  g.fillStyle = col;
  set.forEach(k => { const q = k.split(','); g.fillRect(+q[0], +q[1], 1, 1); });
}
function drawAcc3(g, acc, sk, hx, hy, rx, ry, tilt) {
  if (!acc || acc === 'none') return;
  const top = hy - ry;
  const O = '#3b2a45';
  if (acc === 'bow') {
    // розовый бантик у правого ушка
    const cx = hx + 14, cy = top + 3;
    const ang = -0.18, ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = p => { const dx = p[0] - cx, dy = p[1] - cy; return [cx + dx * ca - dy * sa, cy + dx * sa + dy * ca]; };
    const loopL = [[cx - 1, cy - 1], [cx - 12, cy - 8], [cx - 15, cy - 4], [cx - 15, cy + 5], [cx - 12, cy + 8], [cx - 1, cy + 2]].map(rot);
    const loopR = [[cx + 1, cy - 1], [cx + 12, cy - 8], [cx + 15, cy - 4], [cx + 15, cy + 5], [cx + 12, cy + 8], [cx + 1, cy + 2]].map(rot);
    const shrink = (pts, k) => pts.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
    fillPoly3(g, loopL, O); fillPoly3(g, loopR, O);
    fillPoly3(g, shrink(loopL, 0.74), '#ff6f9d');
    fillPoly3(g, shrink(loopR, 0.74), '#ff6f9d');
    fillPoly3(g, [[cx - 9, cy - 3], [cx - 4, cy - 1.5], [cx - 4, cy + 0.5], [cx - 9, cy + 0.5]].map(rot), '#ffb3cf');
    fillPoly3(g, [[cx + 9, cy - 3], [cx + 4, cy - 1.5], [cx + 4, cy + 0.5], [cx + 9, cy + 0.5]].map(rot), '#ffb3cf');
    aRR(g, cx - 4, cy - 4, 8, 8, 3, O);
    aRR(g, cx - 2, cy - 2, 4, 4, 1.5, '#ffd0e2');
  } else if (acc === 'chef') {
    // колпак повара: пышные «булочки» сверху + лента
    const puffs = [[-8.5, top - 11.5, 7.6, 7.0], [0.5, top - 15.5, 9.2, 8.4], [9.5, top - 11.5, 7.6, 7.0]];
    puffs.forEach(p => aEll(g, hx + p[0], p[1], p[2] + 2.3, p[3] + 2.3, O));
    aRR(g, hx - 14, top - 7, 28, 11, 4, O);
    puffs.forEach(p => aEll(g, hx + p[0], p[1], p[2], p[3], '#fffdf8'));
    aRR(g, hx - 11.5, top - 4.5, 23, 6.5, 2.8, '#fffdf8');
    aLine(g, hx - 6, top - 1, hx - 6, top + 1, 1.5, '#ddd4e4');
    aLine(g, hx + 2, top - 1, hx + 2, top + 1, 1.5, '#ddd4e4');
    aLine(g, hx - 3, top - 19, hx - 1, top - 14, 1.5, '#e7e0ec');
  } else if (acc === 'crown') {
    // золотая корона: меньше и «надета» на голову — задний ряд зубцов темнее и выглядывает из-за передних,
    // передний ободок изогнут дугой по макушке, под ним тень на шерсти, при беге/прыжке слегка наклонена
    const baseY = top + 3.5;
    const hw = 11.5, hh = 11;
    const t = tilt || 0, ct = Math.cos(t), st = Math.sin(t);
    const T = (lx, ly) => [hx + lx * ct - ly * st, baseY + lx * st + ly * ct];
    const yb = lx => 2.4 * (1 - (lx / hw) * (lx / hw)) + 0.5; // нижний край ободка дугой вниз к середине
    const maskOf = poly => {
      const pts = poly.map(p => T(p[0], p[1]));
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      pts.forEach(p => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
      return polyMask(pts, Math.floor(x0) - 3, Math.floor(y0) - 3, Math.ceil(x1) + 3, Math.ceil(y1) + 3);
    };
    // 1) мягкая тень от короны на шерсти под ободком
    g.fillStyle = 'rgba(59,42,69,.22)';
    for (let lx = -hw + 1; lx <= hw - 1; lx += 1) {
      for (let dy = 2.2; dy <= 3.4; dy += 1) {
        const p = T(lx, yb(lx) + dy);
        g.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1);
      }
    }
    // 2) задний ряд зубцов (темнее, выше и уже)
    const backPts = [[-hw * 0.84, -0.5], [-hw * 0.92, -hh - 3.2], [-hw * 0.44, -hh + 1.2], [0, -hh - 4.6], [hw * 0.44, -hh + 1.2], [hw * 0.92, -hh - 3.2], [hw * 0.84, -0.5]];
    const bkMask = maskOf(backPts);
    paintSet3(g, dilateSet(bkMask, 1.9), O);
    paintSet3(g, bkMask, '#d99a2b');
    // 3) передняя часть: зубцы + изогнутый ободок
    const frontPts = [[-hw, -0.5], [-hw - 0.4, -hh], [-hw * 0.46, -hh + 4.2], [0, -hh - 1], [hw * 0.46, -hh + 4.2], [hw + 0.4, -hh], [hw, -0.5]];
    for (let k = 0; k <= 12; k++) { const lx = hw - 2 * hw * k / 12; frontPts.push([lx, yb(lx)]); }
    const frMask = maskOf(frontPts);
    paintSet3(g, dilateSet(frMask, 2.0), O);
    paintSet3(g, frMask, '#ffd166');
    // 4) блик по верхней кромке ободка и тень у нижней
    for (let lx = -hw + 1.5; lx <= hw - 1.5; lx += 0.5) {
      const rows = [[-3.4, '#ffefb8'], [-2.4, '#ffe08a'], [-0.6, '#e6ac35']];
      for (const r of rows) {
        const p = T(lx, yb(lx) + r[0]);
        const x = Math.round(p[0]), y = Math.round(p[1]);
        if (frMask.has(x + ',' + y)) { g.fillStyle = r[1]; g.fillRect(x, y, 1, 1); }
      }
    }
    // 5) самоцветы на ободке
    [[-6.2, '#ff6f9d'], [0, '#5ecbc0'], [6.2, '#8f7bff']].forEach(q => {
      const p = T(q[0], yb(q[0]) - 1.7);
      aEll(g, p[0], p[1], 2.1, 2.1, O);
      aEll(g, p[0], p[1], 1.15, 1.15, q[1]);
    });
  }
}

/* ---------- ОЖЕРЕЛЬЯ И ОШЕЙНИКИ (слот «шея») ---------- */
function drawNeck3(g, neck, nx, ny, nrx, nry) {
  const O = '#3b2a45';
  if (neck === 'bell') {
    // красный ошейник дугой по груди + золотой бубенчик
    g.save();
    g.lineCap = 'round';
    const arc = (col, lw) => {
      g.strokeStyle = col; g.lineWidth = lw;
      g.beginPath(); g.ellipse(nx, ny, nrx, nry, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke();
    };
    arc(O, 5.8);
    arc('#ff5f7a', 3.2);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(nx, ny - 1.4, nrx - 1.8, nry - 1.2, 0, 0.3 * Math.PI, 0.7 * Math.PI); g.stroke();
    g.restore();
    const bx = nx, by = ny + nry + 1.8;
    aEll(g, bx, by, 4.5, 4.5, O);
    aEll(g, bx, by, 3.1, 3.1, '#ffd166');
    aEll(g, bx - 1, by - 1.1, 1.05, 1.05, 'rgba(255,255,255,.88)');
    aRect(g, bx - 2, by + 0.2, 4, 1.3, '#b9821e');
    aEll(g, bx, by + 2.6, 1.2, 1.2, O);
  } else if (neck === 'pearls') {
    // жемчужное ожерелье по дуге
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.14 + 0.72 * i / (n - 1));
      const px = nx + Math.cos(a) * nrx, py = ny + Math.sin(a) * nry + 0.5;
      const r = (i === 3) ? 2.9 : 2.3;
      aEll(g, px, py, r + 0.95, r + 0.95, O);
    }
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.14 + 0.72 * i / (n - 1));
      const px = nx + Math.cos(a) * nrx, py = ny + Math.sin(a) * nry + 0.5;
      const r = (i === 3) ? 2.9 : 2.3;
      aEll(g, px, py, r, r, '#fff6fb');
      aEll(g, px - r * 0.3, py - r * 0.35, r * 0.4, r * 0.4, '#ffffff');
      g.fillStyle = 'rgba(210,185,220,.7)';
      g.fillRect(Math.round(px + r * 0.2), Math.round(py + r * 0.3), 1, 1);
    }
  }
}

/* ---------- УКРАШЕНИЯ НА ЛАПКЕ (слот «лапка») ---------- */
function drawPaw3(g, paw, px, py) {
  const O = '#3b2a45';
  if (paw === 'ribbon') {
    const bx = px - 5.5, by = py - 5.6;
    // поясок вокруг лапки
    aRR(g, px - 8, py - 6.2, 16, 5.6, 2.5, O);
    aRR(g, px - 6.4, py - 5, 12.8, 3.2, 1.5, '#ff7fa8');
    aRect(g, px - 4.2, py - 4.5, 4, 1.4, '#ffb3cf');
    // бантик сбоку
    fillPoly3(g, [[bx, by], [bx - 6.6, by - 4], [bx - 6.6, by + 3.8], [bx - 0.5, by + 1.6]], O);
    fillPoly3(g, [[bx + 1, by], [bx + 6.8, by - 4], [bx + 6.8, by + 3.8], [bx + 0.5, by + 1.6]], O);
    fillPoly3(g, [[bx, by], [bx - 4.9, by - 2.3], [bx - 4.9, by + 2.3], [bx - 0.4, by + 0.9]], '#ff6f9d');
    fillPoly3(g, [[bx + 0.6, by], [bx + 4.9, by - 2.3], [bx + 4.9, by + 2.3], [bx + 0.4, by + 0.9]], '#ff6f9d');
    aEll(g, bx, by + 0.4, 2.3, 2.3, O);
    aEll(g, bx, by + 0.4, 1.25, 1.25, '#ffd0e2');
  } else if (paw === 'bracelet') {
    // золотой браслет со звёздочкой
    aRR(g, px - 8, py - 6.3, 16, 5.7, 2.5, O);
    aRR(g, px - 6.3, py - 5.1, 12.6, 3.4, 1.6, '#ffd166');
    aRect(g, px - 4.4, py - 4.7, 4.6, 1.2, '#fff0b8');
    const sx = px, sy = py - 1.4;
    const star = [];
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 4;
      const r = i % 2 === 0 ? 4.5 : 1.95;
      star.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]);
    }
    fillPoly3(g, star, O);
    const star2 = star.map(p => [sx + (p[0] - sx) * 0.64, sy + (p[1] - sy) * 0.64]);
    fillPoly3(g, star2, '#ffe066');
    aEll(g, sx, sy, 1.05, 1.05, '#fff8e0');
  }
}

/* ---------- ОТРИСОВКА В БУФЕР ---------- */
function renderCatArt(sk, pose, opts) {
  opts = opts || {};
  const c = document.createElement('canvas');
  c.width = CAT_ART_W; c.height = CAT_ART_H;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.translate(CAT_XOFF, CAT_YOFF);
  const acc = opts.acc || 'none';
  const neck = opts.neck || 'none';
  const paw = opts.paw || 'none';
  if (pose === 'run') {
    const f = ((Math.floor(opts.frame || 0) % 6) + 6) % 6;
    drawRun3(g, sk, f);
    const bob = [0, -2, -2, 0, -2, -2][f];
    const nod = [0, 0, 1, 0, 0, 1][f];
    if (acc !== 'none') drawAcc3(g, acc, sk, 61, 33 + bob + nod, 20, 16.5, 0.09);
    if (neck !== 'none') drawNeck3(g, neck, 58, 50.5 + bob, 13, 5.2);
    if (paw !== 'none') {
      const S1 = [10, 6, -2, -9, -6, 2], L1 = [0, 0, 1, 4, 7, 4];
      drawPaw3(g, paw, 55 + S1[f], 84 - L1[f]);
    }
  } else if (pose === 'jump') {
    drawJump3(g, sk);
    if (acc !== 'none') drawAcc3(g, acc, sk, 61, 34, 20, 16.5, 0.04);
    if (neck !== 'none') drawNeck3(g, neck, 58, 51.5, 13, 5.2);
    if (paw !== 'none') drawPaw3(g, paw, 55, 84);
  } else {
    drawSit3(g, sk, opts);
    if (acc !== 'none') drawAcc3(g, acc, sk, 54, 35, 24, 20.5, 0);
    if (neck !== 'none') drawNeck3(g, neck, 54, 55, 13.5, 5.6);
    if (paw !== 'none') drawPaw3(g, paw, 48, 83.5);
  }
  return c;
}

/* Кэш спрайтов: рендерим в 3× и уменьшаем с качественной фильтрацией —
   так пиксель-арт остаётся ровным при любом масштабе (игра, превью, миниатюры). */
const PC_SPR_SCALE = 3;
const pcSpriteCache = {};
function pcSprite(skinId, pose, opts) {
  opts = opts || {};
  const key = skinId + '|' + pose + '|' + (opts.frame | 0) + '|' + (opts.acc || 'none') + '|' + (opts.neck || 'none') + '|' + (opts.paw || 'none') + '|' + (opts.sleepy ? 's' : '') + (opts.blink ? 'b' : '');
  if (pcSpriteCache[key]) return pcSpriteCache[key];
  const sk = (SKINS[skinId] || SKINS.grey);
  const art = renderCatArt(sk, pose, opts);
  const cv = document.createElement('canvas');
  cv.width = CAT_ART_W * PC_SPR_SCALE; cv.height = CAT_ART_H * PC_SPR_SCALE;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.scale(PC_SPR_SCALE, PC_SPR_SCALE);
  g.drawImage(art, 0, 0);
  pcSpriteCache[key] = cv;
  return cv;
}
