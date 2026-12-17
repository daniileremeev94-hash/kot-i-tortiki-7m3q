/* ============================================================
   КОТ И ТОРТИКИ — кондитерский раннер
   Часть 1: настройки, профиль, звук, рисование кота и сладостей
   ============================================================ */
'use strict';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const mod = (n, m) => ((n % m) + m) % m;

const VIEW_W = 960, VIEW_H = 540;
const PX_PER_M = 40;
const GRAV = 2200;
const BASE_SPEED = 250;
const BASE_JUMP = 790;
const PLAT_H = 78;
const CAT_HALF = 15;
const START_X = 120;
const START_PLAT_Y = 420;
const LIVES_MAX = 3;

const BUFF_TIME = 15;
const SLIP_TIME = 0.85;
const SLIP_JUMP_AT = 0.3;
const CHAIR_BOUNCE_V = 840;
const CHAIR_AIR_K = 0.30;
const TABLE_W = 96, TABLE_H = 112;
const CHAIR_W = 56, CHAIR_SEAT = 42;
const CUP_W = 36, CUP_H = 40;
const PEEL_W = 46, PEEL_H = 16;

/* ---------------- ПРОФИЛЬ ---------------- */
const LS_KEY = 'cat-cakes-runner-v1';
const CAT_NAME_MAX = 16;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function locFor(obj, lang) { return (obj && (obj[lang] || obj.ru)) || ''; }
function cleanCatName(s) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, CAT_NAME_MAX);
}
function randomCatName(lang) {
  const list = CAT_NAMES[lang] || CAT_NAMES.ru;
  return list[(Math.random() * list.length) | 0];
}
function traitOf(cat) {
  const tr = cat && CAT_TRAITS.find(x => x.id === cat.trait);
  return tr || CAT_TRAITS[0];
}
function defaultCatName(lang) {
  return (I18N[lang] && I18N[lang].pets && I18N[lang].pets.defaultCatName) || I18N.ru.pets.defaultCatName;
}
function makeCat(o, lang) {
  const tr = CAT_TRAITS.some(x => x.id === o.trait) ? o.trait : 'classic';
  return {
    id: String(o.id || 'cat'),
    name: cleanCatName(o.name) || randomCatName(lang),
    skin: SKINS[o.skin] ? o.skin : 'grey',
    trait: tr
  };
}
function makeDefaultProfile() {
  return {
    v: 2,
    lang: 'ru',
    sweets: 15,
    cats: [makeCat({ id: 'milk', name: defaultCatName('ru'), skin: 'grey', trait: 'classic' }, 'ru')],
    activeCat: 'milk',
    upgrades: { speed: 0, jump: 0, magnet: 0 },
    xp: 0,
    best: 0,
    bestSweets: 0,
    sound: true
  };
}

function loadProfile() {
  const def = makeDefaultProfile();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { saved = null; }
  if (!saved || typeof saved !== 'object') return def;
  const p = def;
  p.lang = I18N[saved.lang] ? saved.lang : 'ru';
  p.sweets = Math.max(0, Number(saved.sweets) || 0);
  p.xp = Math.max(0, Number(saved.xp) || 0);
  p.best = Math.max(0, Number(saved.best) || 0);
  p.bestSweets = Math.max(0, Number(saved.bestSweets) || 0);
  p.sound = saved.sound !== false;
  p.upgrades = Object.assign({}, def.upgrades, saved.upgrades || {});
  UPGRADES.forEach(u => {
    p.upgrades[u.id] = clamp(Math.floor(Number(p.upgrades[u.id]) || 0), 0, u.max);
  });

  // Котята: новый формат (v2) или перенос из старой версии со списком питомцев
  let cats = [];
  if (Array.isArray(saved.cats) && saved.cats.length) {
    const used = {};
    saved.cats.forEach((c, i) => {
      if (!c || typeof c !== 'object') return;
      let id = typeof c.id === 'string' && c.id ? c.id.slice(0, 40) : 'cat' + i + '-' + Math.random().toString(36).slice(2, 6);
      if (used[id]) id = id + '-' + i;
      used[id] = true;
      cats.push(makeCat({ id, name: c.name, skin: c.skin, trait: c.trait }, p.lang));
    });
  } else if (saved.pets && typeof saved.pets === 'object') {
    const traitMap = { milk: 'classic', pudding: 'racer', eclair: 'jumper', marmalade: 'lucky', nochka: 'allround' };
    LEGACY_PETS.forEach(lp => {
      const s = saved.pets[lp.id];
      if (lp.id !== 'milk' && !(s && s.owned)) return;
      cats.push(makeCat({
        id: lp.id,
        name: locFor(lp.name, p.lang),
        skin: (s && s.skin) || lp.defaultSkin,
        trait: traitMap[lp.id] || 'classic'
      }, p.lang));
    });
  }
  if (!cats.length) cats = [makeCat({ id: 'milk', name: defaultCatName(p.lang), skin: 'grey', trait: 'classic' }, p.lang)];
  p.cats = cats;
  const wantActive = saved.activeCat || saved.activePet;
  p.activeCat = cats.some(c => c.id === wantActive) ? wantActive : cats[0].id;
  return p;
}

let profile = loadProfile();
function saveProfile() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(profile)); } catch (e) { /* ignore */ }
}

/* ---------------- ПЕРЕВОДЫ ---------------- */
function t(key, vars) {
  const lang = I18N[profile.lang] ? profile.lang : 'ru';
  let s = key.split('.').reduce((o, k) => (o && o[k] != null ? o[k] : null), I18N[lang]);
  if (s == null) s = key.split('.').reduce((o, k) => (o && o[k] != null ? o[k] : null), I18N.ru);
  if (s == null) s = key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return s;
}
const skinName = skin => locFor(skin.name, profile.lang);
function loc(obj) { return locFor(obj, profile.lang); }

/* ---------------- УРОВЕНЬ И ХАРАКТЕРИСТИКИ ---------------- */
function xpNeed(level) { return 50 + (level - 1) * 35; }
function levelInfo(xp) {
  let level = 1, rem = Math.max(0, xp);
  while (rem >= xpNeed(level)) { rem -= xpNeed(level); level++; }
  return { level, cur: rem, need: xpNeed(level) };
}
function stageOf(level) {
  let st = STAGES[0];
  for (const s of STAGES) if (level >= s.min) st = s;
  return st;
}
function upgradeCost(def, lvl) { return def.base + lvl * def.step; }
function adoptCost() { return 60 + 50 * Math.max(0, profile.cats.length - 1); }
function getActiveCat() {
  return profile.cats.find(c => c.id === profile.activeCat) || profile.cats[0];
}
function activeSkinId() {
  const c = getActiveCat();
  return c && SKINS[c.skin] ? c.skin : 'grey';
}
function rollTrait() {
  const pool = CAT_TRAITS.filter(x => x.weight > 0);
  const total = pool.reduce((s, x) => s + x.weight, 0);
  let r = Math.random() * total;
  for (const x of pool) { r -= x.weight; if (r <= 0) return x.id; }
  return pool[0].id;
}

function effectiveStats(upOverrides) {
  const cat = getActiveCat();
  const tr = traitOf(cat);
  const up = upOverrides || profile.upgrades;
  const speedMul = tr.base.speed * (1 + up.speed * 0.042);
  const jumpMul = tr.base.jump * (1 + up.jump * 0.035);
  const speed = BASE_SPEED * speedMul;
  const jumpV = BASE_JUMP * jumpMul;
  const airTime = 2 * jumpV / GRAV;
  const reachPx = speed * airTime;
  const magnet = 30 + up.magnet * 11;
  const luck = tr.base.luck;
  const lvl = levelInfo(profile.xp);
  return {
    cat, trait: tr, level: lvl.level, speedMul, jumpMul, speed, jumpV,
    reachM: reachPx / PX_PER_M,
    kmh: speed / PX_PER_M * 3.6,
    magnet,
    magnetM: magnet / PX_PER_M,
    luck
  };
}

/* ---------------- ЗВУК (Web Audio, без файлов) ---------------- */
let actx = null;
function ensureAudio() {
  if (!profile.sound) return;
  try {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
    }
    if (actx.state === 'suspended') actx.resume();
  } catch (e) { /* ignore */ }
}
function tone(freq, dur, type, vol, delay, slideTo) {
  if (!actx || !profile.sound) return;
  try {
    const t0 = actx.currentTime + (delay || 0);
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.1), t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  } catch (e) { /* ignore */ }
}
function sfxClick() { ensureAudio(); tone(660, 0.07, 'sine', 0.07); }
function sfxJump() { ensureAudio(); tone(430, 0.14, 'triangle', 0.11, 0, 780); }
function sfxLand() { ensureAudio(); tone(150, 0.07, 'sine', 0.07); }
function sfxCollect(v) {
  ensureAudio();
  const bases = { 1: [880], 2: [880, 1175], 3: [784, 988, 1319], 5: [659, 880, 1047, 1319] };
  (bases[v] || bases[1]).forEach((f, i) => tone(f, 0.12, 'sine', 0.085, i * 0.055));
}
function sfxHurt() { ensureAudio(); tone(360, 0.28, 'sawtooth', 0.09, 0, 110); }
function sfxBuy() { ensureAudio(); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.09, i * 0.06)); }
function sfxLevelUp() { ensureAudio(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, i * 0.08)); }
function sfxGameOver() { ensureAudio(); [440, 392, 330, 262].forEach((f, i) => tone(f, 0.26, 'triangle', 0.1, i * 0.13)); }
function sfxBuff() { ensureAudio(); [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.055)); }
function sfxSlip() { ensureAudio(); tone(760, 0.32, 'sine', 0.085, 0, 210); }
function sfxSpring() { ensureAudio(); tone(320, 0.16, 'triangle', 0.1, 0, 900); }
function sfxCrash() { ensureAudio(); tone(190, 0.22, 'square', 0.07, 0, 70); tone(120, 0.2, 'sawtooth', 0.06, 0.03, 60); }

/* ---------------- РИСОВАНИЕ: БАЗА ---------------- */
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}
function topFrostPath(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h);
  c.beginPath();
  c.moveTo(x, y + h);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h);
  c.closePath();
}

/* ---------------- РИСОВАНИЕ: КОТ ---------------- */
function drawCat(c, cx, footY, scale, skin, o) {
  o = o || {};
  const t = o.t || 0, phase = o.phase || 0;
  const run = !!o.running, air = !!o.airborne;
  const ole = skin.outline || '#3b2f4a';

  c.save();
  c.translate(cx, footY);
  if (o.rot) c.rotate(o.rot);
  c.scale(scale * (o.squashX || 1), scale * (o.squashY || 1));
  c.lineJoin = 'round';
  c.lineCap = 'round';

  function outline(w) { c.strokeStyle = ole; c.lineWidth = w; c.stroke(); }

  // тень
  if (o.shadow !== false) {
    c.save();
    c.globalAlpha = air ? 0.08 : 0.15;
    c.fillStyle = '#3b2a45';
    c.beginPath();
    c.ellipse(0, 3, 24, 6.5, 0, 0, 6.283);
    c.fill();
    c.restore();
  }

  // хвост
  const wag = Math.sin(run ? phase * 0.9 : t * 2.1);
  let c1x, c1y, c2x, c2y, tx, ty;
  if (air) {
    c1x = -30; c1y = -22; c2x = -42; c2y = -34; tx = -46; ty = -46;
  } else if (run) {
    c1x = -30; c1y = -26; c2x = -40; c2y = -30; tx = -46; ty = -35 + wag * 5;
  } else {
    c1x = -30; c1y = -22; c2x = -42; c2y = -34; tx = -38 + wag * 4; ty = -54;
  }
  c.beginPath();
  c.moveTo(-15, -26);
  c.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
  c.strokeStyle = ole; c.lineWidth = 11.5; c.stroke();
  c.strokeStyle = skin.fur; c.lineWidth = 7; c.stroke();

  // лапы
  function pawPos(hipX, off, isBack) {
    if (air) return isBack ? [hipX - (isBack ? 14 : 5), -1 - (isBack ? 7 : 3)] : [hipX + (isBack ? 4 : 11), -1 - (isBack ? 4 : 10)];
    if (!run) return [hipX, -1.5];
    const sw = Math.sin(phase + off) * 8;
    const lift = Math.max(0, Math.cos(phase + off)) * 6;
    return [hipX + sw, -1.5 - lift];
  }
  function leg(hipX, hipY, paw, col) {
    c.beginPath();
    c.moveTo(hipX, hipY);
    c.lineTo(paw[0], paw[1]);
    c.strokeStyle = ole; c.lineWidth = 9.2; c.stroke();
    c.strokeStyle = col; c.lineWidth = 5.2; c.stroke();
    c.beginPath();
    c.ellipse(paw[0] + 1.2, paw[1] + 0.4, 4.4, 3.3, 0, 0, 6.283);
    c.fillStyle = skin.belly; c.fill();
    c.strokeStyle = ole; c.lineWidth = 1.7; c.stroke();
  }

  // задние лапы (дальние)
  leg(-9, -18, pawPos(-9, 0, true), skin.furDark);
  leg(-1, -18, pawPos(-1, Math.PI, true), skin.furDark);

  // туловище
  c.save();
  c.translate(-2, -25);
  c.rotate(-0.08);
  c.beginPath();
  c.ellipse(0, 0, 21, 15, 0, 0, 6.283);
  c.fillStyle = skin.fur; c.fill();
  outline(2.4);
  c.restore();

  // животик
  c.beginPath();
  c.ellipse(-3, -20, 13.5, 9.5, -0.08, 0, 6.283);
  c.fillStyle = skin.belly; c.fill();

  // полосочки на спинке
  if (!skin.mask) {
    c.strokeStyle = skin.stripe; c.lineWidth = 3.6;
    c.beginPath(); c.moveTo(-16, -34); c.quadraticCurveTo(-15, -31, -13, -29);
    c.moveTo(-10, -37); c.quadraticCurveTo(-9, -33, -8, -30);
    c.moveTo(-3, -38); c.quadraticCurveTo(-2.5, -34, -2, -31);
    c.stroke();
  }

  // передние лапы
  leg(4, -19, pawPos(4, Math.PI, false), skin.fur);
  leg(11, -19, pawPos(11, 0, false), skin.fur);

  // голова
  const hx = 10, hy = -47;
  const earOuter = skin.earOuter || skin.fur;
  function ear(pts, inPts) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    c.lineTo(pts[1][0], pts[1][1]);
    c.lineTo(pts[2][0], pts[2][1]);
    c.closePath();
    c.fillStyle = earOuter; c.fill(); outline(2.4);
    c.beginPath();
    c.moveTo(inPts[0][0], inPts[0][1]);
    c.lineTo(inPts[1][0], inPts[1][1]);
    c.lineTo(inPts[2][0], inPts[2][1]);
    c.closePath();
    c.fillStyle = skin.ear; c.fill();
  }
  ear([[-5, -55], [-2, -71], [7, -60]], [[-2.5, -58], [-1.5, -66], [3.5, -60]]);
  ear([[13, -60], [22, -71], [25, -55]], [[16.5, -60], [21, -66], [22.5, -57]]);

  c.beginPath();
  c.arc(hx, hy, 17, 0, 6.283);
  c.fillStyle = skin.fur; c.fill();
  outline(2.4);

  // полосочки на лбу
  c.strokeStyle = skin.stripe; c.lineWidth = 3.1;
  c.beginPath();
  c.moveTo(hx - 5, hy - 15); c.lineTo(hx - 4, hy - 9);
  c.moveTo(hx, hy - 16); c.lineTo(hx, hy - 9);
  c.moveTo(hx + 5, hy - 15); c.lineTo(hx + 4, hy - 9);
  c.stroke();

  // мордочка
  c.beginPath();
  c.ellipse(hx, hy + 6, 9, 7, 0, 0, 6.283);
  c.fillStyle = skin.muzzle || skin.belly; c.fill();

  // глазки
  const blinking = o.blink || Math.sin(t * 1.8 + 1.2) > 0.972;
  const eyes = [[hx - 6.5, hy - 2], [hx + 6.5, hy - 2]];
  if (blinking) {
    c.strokeStyle = ole; c.lineWidth = 1.8;
    eyes.forEach(e => { c.beginPath(); c.moveTo(e[0] - 3, e[1]); c.lineTo(e[0] + 3, e[1]); c.stroke(); });
  } else {
    eyes.forEach(e => {
      c.beginPath();
      c.ellipse(e[0], e[1], 3.1, 4.3, 0, 0, 6.283);
      c.fillStyle = skin.eye; c.fill();
      c.beginPath();
      c.arc(e[0] + 1.1, e[1] - 1.5, 1.35, 0, 6.283);
      c.fillStyle = '#fff'; c.fill();
    });
  }

  // очки
  if (skin.glasses) {
    c.fillStyle = 'rgba(255,255,255,.18)';
    c.strokeStyle = ole; c.lineWidth = 2.6;
    eyes.forEach(e => {
      c.beginPath(); c.arc(e[0], e[1], 8.4, 0, 6.283); c.fill(); c.stroke();
    });
    c.beginPath();
    c.moveTo(eyes[0][0] + 8.4, eyes[0][1]);
    c.lineTo(eyes[1][0] - 8.4, eyes[1][1]);
    c.moveTo(eyes[0][0] - 8.4, eyes[0][1] - 0.5);
    c.lineTo(hx - 16.5, hy - 7);
    c.stroke();
  }

  // носик и ротик
  c.beginPath();
  c.moveTo(hx - 2.6, hy + 3.4);
  c.lineTo(hx + 2.6, hy + 3.4);
  c.lineTo(hx, hy + 6.4);
  c.closePath();
  c.fillStyle = skin.nose; c.fill();
  c.strokeStyle = ole; c.lineWidth = 1.3; c.stroke();
  c.beginPath();
  c.moveTo(hx, hy + 6.5);
  c.quadraticCurveTo(hx - 1, hy + 9.6, hx - 4.2, hy + 9);
  c.moveTo(hx, hy + 6.5);
  c.quadraticCurveTo(hx + 1, hy + 9.6, hx + 4.2, hy + 9);
  c.strokeStyle = ole; c.lineWidth = 1.6; c.stroke();

  // усики
  c.strokeStyle = skin.whisker || 'rgba(255,255,255,.9)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(hx - 7, hy + 5); c.lineTo(hx - 22, hy + 1);
  c.moveTo(hx - 7, hy + 8); c.lineTo(hx - 21, hy + 10);
  c.moveTo(hx + 7, hy + 5); c.lineTo(hx + 22, hy + 1);
  c.moveTo(hx + 7, hy + 8); c.lineTo(hx + 21, hy + 10);
  c.stroke();

  // аксессуар роста
  const acc = o.accessory || 'none';
  if (acc === 'bow') {
    c.save();
    c.translate(hx + 10, hy - 18);
    c.rotate(0.25);
    c.fillStyle = '#ff6f9d'; c.strokeStyle = ole; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-9, -6); c.lineTo(-9, 6); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(9, -6); c.lineTo(9, 6); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, 3.2, 0, 6.283); c.fillStyle = '#ffd0e2'; c.fill(); c.stroke();
    c.restore();
  } else if (acc === 'chef') {
    c.fillStyle = '#fff'; c.strokeStyle = ole; c.lineWidth = 2.2;
    [[-7, -26, 7], [1, -29, 8.5], [8, -25, 6.5]].forEach(p => {
      c.beginPath(); c.arc(hx + p[0], hy + p[1], p[2], 0, 6.283); c.fill(); c.stroke();
    });
    rr(c, hx - 10, hy - 25, 20, 9, 4); c.fillStyle = '#fff'; c.fill(); c.stroke();
  } else if (acc === 'crown') {
    c.beginPath();
    c.moveTo(hx - 11, hy - 19);
    c.lineTo(hx - 12, hy - 31);
    c.lineTo(hx - 5, hy - 25);
    c.lineTo(hx, hy - 34);
    c.lineTo(hx + 5, hy - 25);
    c.lineTo(hx + 12, hy - 31);
    c.lineTo(hx + 11, hy - 19);
    c.closePath();
    c.fillStyle = '#ffd166'; c.fill(); c.strokeStyle = ole; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = '#ff6f9d'; c.beginPath(); c.arc(hx - 5, hy - 22, 1.7, 0, 6.283); c.fill();
    c.fillStyle = '#5ecbc0'; c.beginPath(); c.arc(hx, hy - 23.5, 1.8, 0, 6.283); c.fill();
    c.fillStyle = '#8f7bff'; c.beginPath(); c.arc(hx + 5, hy - 22, 1.7, 0, 6.283); c.fill();
  }

  // звёздочки-кружки над головой, пока котик скользит на кожуре
  if (o.slip > 0) {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const a = t * 7 + i * 2.094;
      const px = hx + Math.cos(a) * 21;
      const py = hy - 29 + Math.sin(a) * 5.5;
      c.fillStyle = '#ffd166';
      starPath(c, px, py, 4.8, 2.3, 5);
      c.fill();
      c.strokeStyle = ole; c.lineWidth = 1.2; c.stroke();
    }
  }

  c.restore();
}

/* ---------------- РИСОВАНИЕ: ПРЕВЬЮ ---------------- */
function drawPreview(canvas, skinId, level, time) {
  const c = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  const skin = SKINS[skinId] || SKINS.grey;
  const st = stageOf(level);
  // мягкий блик на фоне
  c.save();
  const grd = c.createRadialGradient(w / 2, h * 0.5, 4, w / 2, h * 0.5, w * 0.52);
  grd.addColorStop(0, 'rgba(255,255,255,.85)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = grd;
  c.fillRect(0, 0, w, h);
  c.restore();
  const scale = Math.min(w / 180, h / 180) * 1.72 * st.scale;
  drawCat(c, w / 2 + 4, h - 20, scale, skin, {
    t: time * 0.6, phase: time * 9, running: true, accessory: st.acc, shadow: true
  });
}

/* ---------------- РИСОВАНИЕ: СЛАДОСТИ ---------------- */
function drawSweet(c, sx, sy, type, time, phase) {
  const bob = Math.sin(time * 3.2 + phase) * 4;
  const y = sy + bob;
  const S = SWEET_TYPES[type] || SWEET_TYPES.candy;
  const ole = '#3b2a45';
  c.save();
  c.translate(sx, y);
  // сияние
  const grd = c.createRadialGradient(0, 0, 2, 0, 0, S.r + 10);
  grd.addColorStop(0, 'rgba(255,246,180,.55)');
  grd.addColorStop(1, 'rgba(255,246,180,0)');
  c.fillStyle = grd;
  c.beginPath(); c.arc(0, 0, S.r + 10, 0, 6.283); c.fill();
  c.lineJoin = 'round'; c.lineCap = 'round';

  if (type === 'candy') {
    c.fillStyle = '#ff9fc5'; c.strokeStyle = ole; c.lineWidth = 2.2;
    // обёртка
    c.beginPath(); c.moveTo(-12, 0); c.lineTo(-21, -7); c.lineTo(-19, 0); c.lineTo(-21, 7); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(12, 0); c.lineTo(21, -7); c.lineTo(19, 0); c.lineTo(21, 7); c.closePath(); c.fill(); c.stroke();
    // конфета
    c.beginPath(); c.arc(0, 0, 12.5, 0, 6.283); c.fillStyle = '#ff7fa8'; c.fill(); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(-3, -2, 7, -1.1, 1.6); c.stroke();
    c.beginPath(); c.arc(3, 2, 7, 0.4, 3.1); c.stroke();
  } else if (type === 'lollipop') {
    c.strokeStyle = '#fffaf0'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 8); c.lineTo(0, 21); c.stroke();
    c.strokeStyle = ole; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(2.2, 8); c.lineTo(2.2, 21); c.stroke();
    c.beginPath(); c.arc(0, -1, 14, 0, 6.283); c.fillStyle = '#8fe3cf'; c.fill(); c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath();
    for (let a = 0; a < 10; a += 0.25) {
      const rad = 2 + a * 1.05, ang = a * 1.7;
      const px = Math.cos(ang) * rad, py = -1 + Math.sin(ang) * rad;
      if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
  } else if (type === 'macaron') {
    c.strokeStyle = ole; c.lineWidth = 2.2;
    // нижняя половинка
    rr(c, -14, 1, 28, 9, 5); c.fillStyle = '#c9b6ff'; c.fill(); c.stroke();
    // крем
    rr(c, -12, -3, 24, 6, 3); c.fillStyle = '#fff6e6'; c.fill();
    c.strokeStyle = 'rgba(59,42,69,.35)'; c.lineWidth = 1.4; c.stroke();
    // верхняя половинка
    c.beginPath();
    c.moveTo(-14, 0); c.quadraticCurveTo(-15, -13, 0, -13); c.quadraticCurveTo(15, -13, 14, 0); c.closePath();
    c.fillStyle = '#dccfff'; c.fill(); c.strokeStyle = ole; c.lineWidth = 2.2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)';
    c.beginPath(); c.ellipse(-5, -8, 4, 2, -0.4, 0, 6.283); c.fill();
  } else {
    // пончик
    c.strokeStyle = ole; c.lineWidth = 2.2;
    c.beginPath();
    c.arc(0, 0, 14, 0, 6.283);
    c.arc(0, 0, 5, 0, 6.283, true);
    c.fillStyle = '#f3c68f'; c.fill('evenodd'); c.stroke();
    c.beginPath();
    c.arc(0, -0.5, 13, Math.PI * 0.92, Math.PI * 2.08);
    c.quadraticCurveTo(11, 3, 8, 0);
    c.quadraticCurveTo(4, 4, 0, 1);
    c.quadraticCurveTo(-4, 4, -8, 0);
    c.quadraticCurveTo(-11, 3, -13, 0);
    c.closePath();
    c.fillStyle = '#ff9fc5'; c.fill();
    c.strokeStyle = ole; c.lineWidth = 2; c.stroke();
    const cols = ['#fff', '#ffe066', '#8fe3cf', '#8f7bff'];
    for (let i = 0; i < 5; i++) {
      const a = -0.4 + i * 0.55;
      c.save();
      c.translate(Math.cos(a + 0.9) * 8.2, -3 + Math.sin(a + 0.9) * 4.4);
      c.rotate(a * 2);
      c.fillStyle = cols[i % cols.length];
      rr(c, -2.4, -1.1, 4.8, 2.2, 1.1); c.fill();
      c.restore();
    }
  }
  // звёздочка-блик
  c.fillStyle = '#fff';
  c.globalAlpha = 0.75 + 0.25 * Math.sin(time * 5 + phase);
  c.beginPath();
  const sx0 = -S.r + 2, sy0 = -S.r - 2;
  c.moveTo(sx0, sy0 - 4); c.lineTo(sx0 + 1.2, sy0 - 1.2); c.lineTo(sx0 + 4, sy0); c.lineTo(sx0 + 1.2, sy0 + 1.2);
  c.lineTo(sx0, sy0 + 4); c.lineTo(sx0 - 1.2, sy0 + 1.2); c.lineTo(sx0 - 4, sy0); c.lineTo(sx0 - 1.2, sy0 - 1.2);
  c.closePath(); c.fill();
  c.restore();
}

/* ---------------- РИСОВАНИЕ: КЕКСИК-БОНУС ×2 ---------------- */
function drawCupcakeBonus(c, sx, baseY, w, h, wob) {
  const ole = '#3b2a45';
  const cx = sx + w / 2;
  c.save();
  c.translate(cx, baseY);
  c.rotate(Math.sin(wob) * 0.05);
  c.lineJoin = 'round'; c.lineCap = 'round';

  // золотое сияние
  const glow = c.createRadialGradient(0, -40, 4, 0, -40, 66);
  glow.addColorStop(0, 'rgba(255,225,120,.62)');
  glow.addColorStop(1, 'rgba(255,225,120,0)');
  c.fillStyle = glow;
  c.beginPath(); c.arc(0, -40, 66, 0, 6.283); c.fill();

  // тень
  c.fillStyle = 'rgba(59,42,69,.15)';
  c.beginPath(); c.ellipse(0, 2, 20, 5, 0, 0, 6.283); c.fill();

  const bw = 34, bh = 22;
  // обёртка
  c.beginPath();
  c.moveTo(-bw / 2, 0); c.lineTo(bw / 2, 0); c.lineTo(bw / 2 - 4, -bh); c.lineTo(-bw / 2 + 4, -bh); c.closePath();
  c.fillStyle = '#7fd8cf'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(-8, -2); c.lineTo(-5, -bh + 2);
  c.moveTo(0, -2); c.lineTo(0, -bh + 2);
  c.moveTo(8, -2); c.lineTo(5, -bh + 2);
  c.stroke();

  // крем-шапочка
  c.beginPath();
  c.moveTo(-bw / 2 + 1, -bh + 1);
  c.quadraticCurveTo(-bw / 2 - 5, -bh - 10, -8, -bh - 12);
  c.quadraticCurveTo(-7, -bh - 21, 1, -bh - 19);
  c.quadraticCurveTo(10, -bh - 22, 12, -bh - 12);
  c.quadraticCurveTo(bw / 2 + 5, -bh - 8, bw / 2 - 1, -bh + 1);
  c.closePath();
  c.fillStyle = '#ffd9e8'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();

  // глазки-бусинки, улыбка и румянец
  c.fillStyle = ole;
  c.beginPath(); c.arc(-6.5, -bh - 4, 1.7, 0, 6.283); c.fill();
  c.beginPath(); c.arc(6.5, -bh - 4, 1.7, 0, 6.283); c.fill();
  c.strokeStyle = ole; c.lineWidth = 1.6;
  c.beginPath(); c.arc(0, -bh - 3.5, 3.4, 0.25, Math.PI - 0.25); c.stroke();
  c.fillStyle = 'rgba(255,120,150,.5)';
  c.beginPath(); c.ellipse(-11, -bh - 1.5, 3, 2, 0, 0, 6.283); c.fill();
  c.beginPath(); c.ellipse(11, -bh - 1.5, 3, 2, 0, 0, 6.283); c.fill();

  // вишенка
  c.beginPath(); c.arc(1, -bh - 25, 5.6, 0, 6.283);
  c.fillStyle = '#ff5c7c'; c.fill(); c.strokeStyle = ole; c.lineWidth = 2.2; c.stroke();
  c.beginPath(); c.arc(-1, -bh - 27, 1.7, 0, 6.283); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
  c.strokeStyle = '#4f7a3a'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(1, -bh - 30); c.quadraticCurveTo(4, -bh - 36, 8, -bh - 34); c.stroke();

  // бейдж ×2
  const bob = Math.sin(wob * 1.3) * 2;
  c.save();
  c.translate(21, -66 + bob);
  c.rotate(0.12);
  c.fillStyle = '#ffd166'; c.strokeStyle = ole; c.lineWidth = 2.4;
  c.beginPath(); c.arc(0, 0, 15, 0, 6.283); c.fill(); c.stroke();
  c.fillStyle = ole;
  c.font = '900 14px Nunito, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('×2', 0, 1);
  c.restore();

  c.restore();
}

/* ---------------- РИСОВАНИЕ: БАНАНОВАЯ КОЖУРА ---------------- */
function drawBanana(c, sx, baseY, w, time) {
  const ole = '#3b2a45';
  const cx = sx + w / 2;
  c.save();
  c.translate(cx, baseY);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(59,42,69,.15)';
  c.beginPath(); c.ellipse(0, 2, 22, 5, 0, 0, 6.283); c.fill();

  function flap(x0, y0, cpx, cpy, x1, y1) {
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cpx, cpy, x1, y1);
    c.strokeStyle = ole; c.lineWidth = 10; c.stroke();
    c.strokeStyle = '#ffd94a'; c.lineWidth = 6.2; c.stroke();
    c.beginPath(); c.arc(x1, y1, 3.4, 0, 6.283);
    c.fillStyle = '#8a5a2b'; c.fill();
    c.strokeStyle = ole; c.lineWidth = 1.6; c.stroke();
  }
  // три отогнутых лепестка кожуры
  flap(-4, -5, -13, -10, -21, -18);
  flap(0, -6, -3, -17, 3, -26);
  flap(4, -5, 13, -9, 20, -15);

  // лежащая серединка кожуры
  c.beginPath();
  c.moveTo(-23, -2);
  c.quadraticCurveTo(-11, -12, 0, -7);
  c.quadraticCurveTo(11, -12, 23, -2);
  c.quadraticCurveTo(11, 2, 0, 0);
  c.quadraticCurveTo(-11, 2, -23, -2);
  c.closePath();
  c.fillStyle = '#ffd94a'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-13, -4.5); c.quadraticCurveTo(-6, -8, 0, -5.5); c.stroke();
  c.restore();
}

/* ---------------- РИСОВАНИЕ: СТУЛ-ТРАМПЛИН ---------------- */
function drawChair(c, sx, baseY, w, anim) {
  const ole = '#3b2a45';
  const cx = sx + w / 2;
  c.save();
  c.translate(cx, baseY);
  const bounce = Math.min(0.28, anim || 0);
  const sq = 1 - bounce * 0.55;
  c.lineJoin = 'round'; c.lineCap = 'round';
  // тень
  c.fillStyle = 'rgba(59,42,69,.15)';
  c.beginPath(); c.ellipse(0, 2, 28, 5.5, 0, 0, 6.283); c.fill();

  // спинка слева
  rr(c, -27, -64 * sq, 13, 36 * sq, 6);
  c.fillStyle = '#8fe3cf'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-23.5, -56 * sq); c.lineTo(-17.5, -56 * sq);
  c.moveTo(-23.5, -47 * sq); c.lineTo(-17.5, -47 * sq);
  c.stroke();

  // ножки
  c.fillStyle = '#58b7a6'; c.strokeStyle = ole; c.lineWidth = 2.4;
  rr(c, -22, -34, 9, 34, 3); c.fill(); c.stroke();
  rr(c, 13, -34, 9, 34, 3); c.fill(); c.stroke();

  // сиденье
  const seatY = -CHAIR_SEAT + (1 - sq) * 30;
  rr(c, -28, seatY, 56, 12, 6);
  c.fillStyle = '#8fe3cf'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-20, seatY + 4); c.lineTo(-6, seatY + 4); c.stroke();
  c.fillStyle = '#ffe066';
  starPath(c, 12, seatY + 6, 4.2, 2, 5); c.fill();
  c.strokeStyle = ole; c.lineWidth = 1.2; c.stroke();

  // искорки при отскоке
  if (bounce > 0.02) {
    c.globalAlpha = Math.min(1, bounce / 0.2);
    c.fillStyle = '#ffe066'; c.strokeStyle = ole; c.lineWidth = 1.4;
    [[-30, -52], [30, -46], [24, -70]].forEach(q => {
      starPath(c, q[0], q[1], 5, 2.3, 4); c.fill(); c.stroke();
    });
  }
  c.restore();
}

/* ---------------- РИСОВАНИЕ: СТОЛ (НЕ ПЕРЕПРЫГНУТЬ) ---------------- */
function drawTable(c, sx, baseY, w, h, time) {
  const ole = '#3b2a45';
  c.save();
  c.translate(sx, baseY);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const W = w;
  // тень
  c.fillStyle = 'rgba(59,42,69,.16)';
  c.beginPath(); c.ellipse(W / 2, 2, 54, 6, 0, 0, 6.283); c.fill();

  // задняя перекладина
  c.fillStyle = '#b97b46'; c.strokeStyle = ole; c.lineWidth = 2.4;
  rr(c, 14, -34, W - 28, 8, 3); c.fill(); c.stroke();

  // ножки
  c.fillStyle = '#c98a51'; c.strokeStyle = ole; c.lineWidth = 2.6;
  rr(c, 12, -76, 11, 76, 4); c.fill(); c.stroke();
  rr(c, W - 23, -76, 11, 76, 4); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(16, -68); c.lineTo(16, -10); c.stroke();
  c.beginPath(); c.moveTo(W - 19, -68); c.lineTo(W - 19, -10); c.stroke();

  // скатерть-фартук
  const ay = -88;
  c.beginPath();
  c.moveTo(6, ay);
  c.lineTo(W - 6, ay);
  c.lineTo(W - 6, ay + 14);
  for (let i = 0; i < 5; i++) {
    const x1 = W - 6 - (i + 0.5) * ((W - 12) / 5);
    c.quadraticCurveTo(x1 + 4, ay + 27, x1 - (W - 12) / 10, ay + 14);
  }
  c.lineTo(6, ay + 14);
  c.closePath();
  c.fillStyle = '#ffd0e2'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const lx = 18 + i * 20;
    c.beginPath(); c.moveTo(lx, ay + 4); c.lineTo(lx, ay + 14); c.stroke();
  }

  // столешница
  rr(c, 0, -h, W, 17, 7);
  c.fillStyle = '#e0a061'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.8; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(10, -h + 5); c.lineTo(44, -h + 5); c.stroke();
  rr(c, 0, -h + 12, W, 5, 2.5);
  c.fillStyle = 'rgba(140,84,40,.35)'; c.fill();

  // маленький тортик на столе
  const ty = -h;
  c.fillStyle = '#fff'; c.strokeStyle = ole; c.lineWidth = 1.8;
  c.beginPath(); c.ellipse(10, ty - 1, 14, 3.4, 0, 0, 6.283); c.fill(); c.stroke();
  rr(c, 0, ty - 15, 20, 14, 4);
  c.fillStyle = '#f6d79f'; c.fill(); c.stroke();
  rr(c, -1, ty - 21, 22, 8, 4);
  c.fillStyle = '#ff9fc5'; c.fill(); c.stroke();
  c.fillStyle = '#ff5c7c';
  c.beginPath(); c.arc(10, ty - 25, 3.6, 0, 6.283); c.fill(); c.stroke();

  // кружок с восклицательным знаком: стол не перепрыгнуть!
  c.save();
  c.translate(W - 15, -62);
  c.fillStyle = '#fff'; c.strokeStyle = ole; c.lineWidth = 2.2;
  c.beginPath(); c.arc(0, 0, 11, 0, 6.283); c.fill(); c.stroke();
  c.fillStyle = '#e0486f';
  c.font = '900 16px Nunito, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('!', 0, 1);
  c.restore();

  c.restore();
}

/* ---------------- РИСОВАНИЕ: ПРЕДМЕТ НА ПЛАТФОРМЕ ---------------- */
function drawProp(c, p, cam, time) {
  if (p.hit) return;
  const sx = p.x - cam;
  if (sx + p.w < -60 || sx > VIEW_W + 60) return;
  if (p.kind === 'cupcake') drawCupcakeBonus(c, sx, p.y, p.w, p.h, p.wob + time * 2.4);
  else if (p.kind === 'peel') drawBanana(c, sx, p.y, p.w, p.wob + time);
  else if (p.kind === 'chair') drawChair(c, sx, p.y, p.w, p.anim);
  else if (p.kind === 'table') drawTable(c, sx, p.y, p.w, p.h, time);
}

/* ============================================================
   Часть 2: движок — мир, физика, генерация платформ, отрисовка сцены
   ============================================================ */
const cv = $('game');
const ctx = cv.getContext('2d');
let dpr = 1;

const game = {
  state: 'menu',
  time: 0,
  cameraX: 0,
  cat: { x: START_X, y: START_PLAT_Y, vy: 0, grounded: true, platform: null, phase: 0, coyote: 0 },
  speed: BASE_SPEED, jumpV: BASE_JUMP, magnet: 30, luck: 1, stage: STAGES[0],
  platforms: [], sweets: [], props: [], particles: [], texts: [],
  lastPlat: null, lastSafe: null,
  dist: 0, runSweets: 0, lives: LIVES_MAX, invuln: 0, shake: 0, jumpBuffer: 0,
  buffX2: 0, slip: 0, chairBoost: false,
  xpGain: 0, levelBefore: 1, runActive: false
};

function setupCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(VIEW_W * dpr);
  cv.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
setupCanvas();
addEventListener('resize', setupCanvas);

/* ---------------- ГЕНЕРАЦИЯ МИРА ---------------- */
function makePlatform(x, w, y, extra) {
  const p = Object.assign({ x, w, y, style: 0, pores: [], sprinkles: [], drips: [] }, extra || {});
  const np = Math.max(3, Math.floor(w / 24));
  for (let i = 0; i < np; i++) p.pores.push({ x: rand(12, w - 12), y: rand(48, PLAT_H - 8), r: rand(1.4, 2.9) });
  const ns = Math.max(4, Math.floor(w / 34));
  for (let i = 0; i < ns; i++) p.sprinkles.push({ x: rand(14, w - 14), y: rand(9, 21), c: pick(SPRINKLE_COLORS), r: rand(0, 3.14), l: rand(5, 9) });
  const nd = Math.max(2, Math.round(w / 85));
  for (let i = 0; i < nd; i++) p.drips.push({ x: clamp(w * (i + 0.5) / nd + rand(-14, 14), 18, w - 18), r: rand(7.5, 11) });
  return p;
}

let sweetSeq = 0;
function addSweet(x, y, type) {
  game.sweets.push({ x, y, type: SWEET_TYPES[type] ? type : 'candy', phase: rand(0, 6.28), got: false, id: sweetSeq++ });
}
function pickSweetType() {
  const r = Math.random();
  if (r < 0.10) return 'donut';
  if (r < 0.27) return 'macaron';
  if (r < 0.52) return 'lollipop';
  return 'candy';
}

let propSeq = 0;
function addProp(kind, x, y, w, h) {
  const p = { id: propSeq++, kind, x, y, w, h, hit: false, wob: rand(0, 6.28), cool: 0, anim: 0 };
  game.props.push(p);
  return p;
}

function addNextPlatform() {
  const prev = game.lastPlat;
  const d = Math.max(0, (prev.x + prev.w - START_X) / PX_PER_M);
  const diff = clamp(d / 550, 0, 1);
  const maxJumpH = game.jumpV * game.jumpV / (2 * GRAV);
  const upMax = Math.min(0.52 * maxJumpH, 50 + 38 * diff);
  const r = Math.random();
  let dyUp;
  if (r < 0.42) dyUp = rand(10, upMax);
  else if (r < 0.78) dyUp = -rand(10, 92);
  else dyUp = rand(-18, 18);
  const newY = clamp(prev.y - dyUp, 262, 444);

  const dy = prev.y - newY; // >0 — следующая платформа выше
  const disc = game.jumpV * game.jumpV - 2 * GRAV * dy;
  const tAir = (game.jumpV + Math.sqrt(Math.max(0, disc))) / GRAV;
  const effReach = game.speed * tAir;
  const frac = rand(0.34 + 0.08 * diff, 0.54 + 0.10 * diff);
  const gap = clamp(effReach * frac, 52, 240);
  const width = rand(300 - 100 * diff, 370 - 100 * diff);
  const x = prev.x + prev.w + gap;

  let style = (Math.random() * ICINGS.length) | 0;
  if (style === prev.style) style = (style + 1 + ((Math.random() * (ICINGS.length - 1)) | 0)) % ICINGS.length;
  const p = makePlatform(x, width, newY, { style });
  game.platforms.push(p);
  game.lastPlat = p;

  // Предметы на платформе: стол, стул-трамплин, кексик ×2, банановая кожура
  const propsOn = [];
  function putProp(kind, px, w, h) {
    const pr = addProp(kind, px, newY, w, h);
    propsOn.push({ kind, cx: px + w / 2, half: w / 2 });
    return pr;
  }
  function isFree(cx, half, margin) {
    return propsOn.every(q => Math.abs(cx - q.cx) >= half + q.half + margin);
  }
  function randPos(minOff, maxOff, w) {
    const a = x + minOff, b = x + width - maxOff - w;
    return b < a ? x + (width - w) / 2 : rand(a, b);
  }

  let tableProp = null;
  // Стол: высокий, перепрыгнуть нельзя — редкий, но обидный
  if (d > 150 && width >= 290 && Math.random() < 0.08 + 0.05 * diff) {
    const tx = randPos(100, 20, TABLE_W);
    tableProp = putProp('table', tx, TABLE_W, TABLE_H);
  }
  // Стул-трамплин: запрыгнул — и он сам подбрасывает
  if (d > 40 && !tableProp && propsOn.length < 2 && Math.random() < 0.34) {
    // подбираем место так, чтобы после отскока котик гарантированно приземлился на эту же платформу
    const chairAirT = (CHAIR_BOUNCE_V + Math.sqrt(CHAIR_BOUNCE_V * CHAIR_BOUNCE_V + 2 * GRAV * CHAIR_SEAT)) / GRAV;
    const chairDist = game.speed * chairAirT * CHAIR_AIR_K;
    const cxMin = x + 72;
    const cxMax = Math.min(x + width - 74 - CHAIR_W, x + width - 65 - chairDist);
    if (cxMax >= cxMin) {
      const cx = rand(cxMin, cxMax);
      if (isFree(cx + CHAIR_W / 2, CHAIR_W / 2, 62)) putProp('chair', cx, CHAIR_W, CHAIR_SEAT);
    }
  }
  // Кексик-бонус ×2 сладостей — пореже
  let cupcakeProp = null;
  if (d > 55 && propsOn.length < 2 && Math.random() < 0.15 + 0.08 * diff) {
    const bx = randPos(72, 72, CUP_W);
    if (isFree(bx + CUP_W / 2, CUP_W / 2, 58)) cupcakeProp = putProp('cupcake', bx, CUP_W, CUP_H);
  }
  // Банановая кожура: на ней котик подскальзывается (не у самого края, чтобы успеть выровняться)
  if (d > 45 && !tableProp && propsOn.length < 2 && Math.random() < 0.22 + 0.10 * diff) {
    const bx = randPos(72, 130, PEEL_W);
    if (isFree(bx + PEEL_W / 2, PEEL_W / 2, 62)) putProp('peel', bx, PEEL_W, PEEL_H);
  }

  // сладости на платформе
  const count = width > 315 ? 3 : 2;
  const startX = x + rand(46, 72);
  const step = Math.min(52, Math.max(30, (width - 95) / Math.max(1, count - 1)));
  for (let i = 0; i < count; i++) {
    const sx = startX + i * step;
    if (tableProp && sx > tableProp.x - 26 && sx < tableProp.x + TABLE_W + 26) continue;
    addSweet(sx, newY - 34, pickSweetType());
  }

  // сладости над пропастью
  if (gap > 58) {
    const n = 3;
    for (let i = 0; i < n; i++) {
      const tt = (i + 1) / (n + 1);
      const sx = prev.x + prev.w + gap * tt;
      const sy = prev.y + (newY - prev.y) * tt - 54 - Math.sin(Math.PI * tt) * 44;
      addSweet(sx, sy, i === 1 ? 'lollipop' : 'candy');
    }
  }
  // пончик-приз над кексиком
  if (cupcakeProp) {
    addSweet(cupcakeProp.x + CUP_W / 2, newY - 92, 'donut');
  }
}

function generateAhead() {
  const limit = game.cameraX + VIEW_W + 700;
  let guard = 0;
  while (game.lastPlat.x + game.lastPlat.w < limit && guard++ < 50) addNextPlatform();
}

function pruneWorld() {
  const cam = game.cameraX;
  while (game.platforms.length > 2 && game.platforms[0].x + game.platforms[0].w < cam - 360) game.platforms.shift();
  game.sweets = game.sweets.filter(s => !s.got && s.x > cam - 120);
  game.props = game.props.filter(p => !p.hit && p.x + p.w > cam - 180);
}

/* ---------------- ЧАСТИЦЫ ---------------- */
function addSparkBurst(x, y, color, n, speed) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.283), sp = rand(60, speed || 260);
    game.particles.push({
      kind: Math.random() < 0.45 ? 'star' : 'dot',
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 380,
      life: rand(0.45, 0.95), max: 1, size: rand(2.5, 5.5), color, rot: rand(0, 6.28), vr: rand(-8, 8)
    });
  }
}
function addEmojiBurst(x, y, chars, n) {
  for (let i = 0; i < n; i++) {
    const a = rand(-Math.PI, 0), sp = rand(100, 300);
    game.particles.push({
      kind: 'emoji', ch: pick(chars), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, g: 520,
      life: rand(0.8, 1.4), max: 1.4, size: rand(15, 24), rot: rand(-0.4, 0.4), vr: rand(-3, 3)
    });
  }
}
function spawnDust(x, y, n) {
  for (let i = 0; i < n; i++) {
    game.particles.push({
      kind: 'dot', x: x + rand(-8, 8), y: y - rand(0, 4), vx: rand(-70, 70), vy: rand(-90, -20), g: 260,
      life: rand(0.25, 0.45), max: 0.45, size: rand(2.5, 5), color: 'rgba(255,255,255,.9)', rot: 0, vr: 0
    });
  }
}
function addText(x, y, str, color) {
  game.texts.push({ x, y, str, color: color || '#ff5c8a', life: 0.9, max: 0.9 });
}

function updateFx(dt) {
  for (const p of game.particles) {
    p.life -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
  }
  game.particles = game.particles.filter(p => p.life > 0);
  for (const tx of game.texts) { tx.life -= dt; tx.y -= 46 * dt; }
  game.texts = game.texts.filter(tx => tx.life > 0);
}

/* ---------------- ЗАБЕГ ---------------- */
function startRun() {
  if (!profile.cats.some(c => c.id === profile.activeCat)) profile.activeCat = profile.cats[0].id;
  const st = effectiveStats();
  closeNameModal();
  game.state = 'playing';
  game.cameraX = 0;
  game.platforms = []; game.sweets = []; game.props = []; game.particles = []; game.texts = [];
  game.speed = st.speed; game.jumpV = st.jumpV; game.magnet = st.magnet; game.luck = st.luck;
  game.stage = stageOf(st.level);
  game.dist = 0; game.runSweets = 0; game.lives = LIVES_MAX; game.invuln = 0; game.shake = 0; game.jumpBuffer = 0;
  game.buffX2 = 0; game.slip = 0; game.chairBoost = false;
  game.xpGain = 0; game.levelBefore = st.level; game.runActive = true;

  const first = makePlatform(-140, 620, START_PLAT_Y, { style: 0 });
  game.platforms.push(first);
  game.lastPlat = first;
  game.lastSafe = first;
  const cat = game.cat;
  cat.x = START_X; cat.y = START_PLAT_Y; cat.vy = 0; cat.grounded = true; cat.platform = first; cat.coyote = 0; cat.phase = 0;
  game.cameraX = cat.x - 260;
  addSweet(230, START_PLAT_Y - 34, 'lollipop');
  addSweet(292, START_PLAT_Y - 34, 'candy');
  addSweet(354, START_PLAT_Y - 34, 'donut');
  generateAhead();
  hideOverlays();
  $('hud').classList.remove('hidden');
  updateHud();
}

function doJump() {
  const c = game.cat;
  if (game.state !== 'playing') return;
  if (game.slip > SLIP_JUMP_AT) {
    // на кожуре лапки разъезжаются — прыжок случится, как только котик выровняется
    game.jumpBuffer = Math.max(game.jumpBuffer, game.slip - SLIP_JUMP_AT + 0.035);
    return;
  }
  if (c.grounded || c.coyote > 0) {
    c.vy = -game.jumpV;
    c.grounded = false;
    c.coyote = 0;
    c.platform = null;
    game.jumpBuffer = 0;
    sfxJump();
    spawnDust(c.x, c.y, 6);
    game.particles.push({ kind: 'star', x: c.x, y: c.y, vx: 0, vy: -30, g: 0, life: 0.3, max: 0.3, size: 6, color: '#ffe066', rot: 0, vr: 4 });
  } else {
    game.jumpBuffer = 0.13;
  }
}

function collectSweet(s) {
  s.got = true;
  const base = SWEET_TYPES[s.type].value;
  const x2 = game.buffX2 > 0;
  const gain = Math.max(1, Math.round(base * game.luck * (x2 ? 2 : 1)));
  game.runSweets += gain;
  profile.sweets += gain;
  saveProfile();
  updateWallet();
  updateHud();
  sfxCollect(base);
  addText(s.x, s.y - 12, '+' + gain, x2 ? '#e08a00' : SWEET_TYPES[s.type].color);
  addSparkBurst(s.x, s.y, x2 ? '#ffd166' : SWEET_TYPES[s.type].color, x2 ? 10 : 7, 190);
}

function activateBuff(c, p) {
  game.buffX2 = BUFF_TIME;
  sfxBuff();
  addText(c.x, c.y - 82, t('fx.x2'), '#e08a00');
  addSparkBurst(p.x + p.w / 2, p.y - p.h / 2, '#ffd166', 12, 240);
  addEmojiBurst(c.x, c.y - 30, ['🍰', '✨', '🍬'], 5);
  updateHud();
}

function triggerSlip(c, p) {
  game.slip = SLIP_TIME;
  sfxSlip();
  addText(c.x, c.y - 64, t('fx.slip'), '#c2701d');
  addEmojiBurst(c.x, c.y - 22, ['🍌', '💫'], 4);
  spawnDust(c.x, c.y, 5);
}

function bounceOnChair(c, p) {
  const top = p.y - p.h;
  c.y = Math.min(c.y, top);
  c.vy = -CHAIR_BOUNCE_V;
  c.grounded = false;
  c.platform = null;
  c.coyote = 0;
  game.jumpBuffer = 0;
  game.chairBoost = true;
  p.cool = 1.2;
  p.anim = 0.28;
  sfxSpring();
  spawnDust(c.x, c.y, 5);
  addText(c.x, c.y - 62, t('fx.boing'), '#2aa79b');
  game.particles.push({ kind: 'star', x: c.x, y: c.y, vx: 0, vy: -50, g: 0, life: 0.35, max: 0.35, size: 7, color: '#ffe066', rot: 0, vr: 5 });
}

function hurt(reason) {
  if (game.state !== 'playing') return;
  game.lives--;
  game.shake = 0.34;
  const c = game.cat;
  addSparkBurst(c.x, c.y - 24, '#ff7fa8', 10, 240);
  if (reason === 'table') {
    sfxCrash(); sfxHurt();
    addEmojiBurst(c.x + 18, c.y - 48, ['🍽️', '💥', '😿'], 5);
    addText(c.x, c.y - 86, '−1 ❤', '#e0486f');
  } else {
    sfxHurt();
    addEmojiBurst(c.x, c.y - 26, ['💥', '🍬', '🐾'], 5);
  }
  game.invuln = 2.0;
  updateHud();
  if (game.lives <= 0) { endRun(); return; }
  if (reason === 'table') {
    // котик спотыкается о стол, но продолжает бег
    game.slip = 0;
    game.jumpBuffer = 0;
    return;
  }
  // возвращаем котика на последнюю безопасную платформу
  let plat = game.lastSafe;
  if (!plat || game.platforms.indexOf(plat) === -1) plat = game.platforms[0];
  for (const p of game.props) {
    if (p.y === plat.y && p.x > plat.x - 20 && p.x < plat.x + plat.w + 20) p.hit = true;
  }
  c.x = plat.x + plat.w - Math.min(150, plat.w * 0.45);
  c.y = plat.y; c.vy = 0; c.grounded = true; c.platform = plat; c.coyote = 0;
  game.cameraX = c.x - 260;
  game.jumpBuffer = 0;
  game.slip = 0;
  game.chairBoost = false;
  pruneWorld();
}

function endRun() {
  game.state = 'over';
  game.runActive = false;
  game.jumpBuffer = 0;
  const xpGain = Math.floor(game.dist / 3) + game.runSweets * 2;
  game.xpGain = xpGain;
  profile.xp += xpGain;
  const newLevel = levelInfo(profile.xp).level;
  const leveledUp = newLevel > game.levelBefore;
  const isRecord = game.dist > profile.best;
  if (isRecord) profile.best = game.dist;
  if (game.runSweets > profile.bestSweets) profile.bestSweets = game.runSweets;
  saveProfile();
  updateWallet();
  $('hud').classList.add('hidden');
  showGameOver({ xpGain, leveledUp, newLevel, isRecord });
  if (leveledUp) sfxLevelUp(); else sfxGameOver();
}

function updatePlaying(dt) {
  const c = game.cat;
  if (game.invuln > 0) game.invuln = Math.max(0, game.invuln - dt);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  if (game.buffX2 > 0) game.buffX2 = Math.max(0, game.buffX2 - dt);
  if (game.slip > 0) game.slip = Math.max(0, game.slip - dt);

  const prevX = c.x, prevY = c.y;
  let slipK = 1;
  if (game.slip > 0) slipK = 0.5 + 0.5 * (1 - clamp(game.slip / 0.35, 0, 1));
  const airK = game.chairBoost ? CHAIR_AIR_K : 1;
  c.x += game.speed * slipK * airK * dt;
  c.phase += dt * (9 + game.speed / 50) * slipK * airK;

  if (!c.grounded) {
    c.vy += GRAV * dt;
    c.y += c.vy * dt;
    c.coyote = Math.max(0, c.coyote - dt);
  } else if (c.platform) {
    const plat = c.platform;
    if (c.x > plat.x + plat.w) {
      c.grounded = false; c.platform = null; c.coyote = 0.09; c.vy = 0;
    } else {
      c.y = plat.y; c.vy = 0;
    }
  }

  if (game.jumpBuffer > 0) {
    game.jumpBuffer -= dt;
    if ((c.grounded || c.coyote > 0) && game.slip <= SLIP_JUMP_AT) doJump();
  }

  if (!c.grounded) {
    for (const plat of game.platforms) {
      // приземление: центр кота над платформой, падаем сверху
      if (c.x >= plat.x && c.x <= plat.x + plat.w && c.vy >= 0 && prevY <= plat.y + 0.5 && c.y >= plat.y) {
        c.y = plat.y; c.vy = 0; c.grounded = true; c.platform = plat; c.coyote = 0;
        game.lastSafe = plat;
        game.chairBoost = false;
        if (game.jumpBuffer > 0 && game.slip <= SLIP_JUMP_AT) { doJump(); }
        else { spawnDust(c.x, c.y, 5); sfxLand(); }
        break;
      }
      // удар боком о платформу
      if (prevX + CAT_HALF <= plat.x + 2 && c.x + CAT_HALF > plat.x &&
          c.y > plat.y + 9 && c.y - 38 < plat.y + PLAT_H - 6) {
        hurt('fall');
        if (game.state !== 'playing') return;
        break;
      }
    }
  } else if (c.platform) {
    game.lastSafe = c.platform;
  }

  if (c.y > VIEW_H + 90) { hurt('fall'); if (game.state !== 'playing') return; }

  game.cameraX = c.x - 260;
  game.dist = Math.max(game.dist, Math.floor((c.x - START_X) / PX_PER_M));
  generateAhead();

  // магнит и сбор сладостей
  const cx = c.x, cy = c.y - 22;
  const pullR = game.magnet + 62;
  for (const s of game.sweets) {
    if (s.got) continue;
    const dx = cx - s.x, dy = cy - s.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < pullR * pullR && d2 > 1) {
      const d = Math.sqrt(d2);
      if (d < pullR * 0.92 && d > game.magnet * 0.6) {
        const sp = 380 * dt;
        s.x += dx / d * Math.min(sp, d);
        s.y += dy / d * Math.min(sp, d);
      }
    }
    const nd = Math.hypot(cx - s.x, cy - s.y);
    if (nd < game.magnet + (SWEET_TYPES[s.type].r || 14) * 0.35) collectSweet(s);
  }

  // предметы на платформах: кексик ×2, кожура, стул, стол
  for (const p of game.props) {
    if (p.hit) continue;
    if (p.cool > 0) p.cool = Math.max(0, p.cool - dt);
    if (p.anim > 0) p.anim = Math.max(0, p.anim - dt);
    const top = p.y - p.h;
    if (p.kind === 'cupcake') {
      if (c.x + CAT_HALF > p.x - 4 && c.x - CAT_HALF < p.x + p.w + 4 && c.y > top - 8 && c.y - 38 < p.y + 6) {
        p.hit = true;
        activateBuff(c, p);
      }
    } else if (p.kind === 'peel') {
      if (c.grounded && c.platform && Math.abs(c.y - p.y) < 2 && game.slip <= 0.25 &&
          c.x + CAT_HALF > p.x + 3 && c.x - CAT_HALF < p.x + p.w - 3) {
        p.hit = true;
        triggerSlip(c, p);
      }
    } else if (p.kind === 'chair') {
      if (p.cool <= 0 && c.vy >= -40 && c.x + CAT_HALF > p.x + 5 && c.x - CAT_HALF < p.x + p.w - 5 &&
          c.y > top - 10 && c.y - 34 < p.y + 2) {
        bounceOnChair(c, p);
      }
    } else if (p.kind === 'table') {
      // стол высокий: перепрыгнуть нельзя, удар отнимает жизнь
      if (c.x + CAT_HALF > p.x + 8 && c.x - CAT_HALF < p.x + p.w - 8 && c.y > p.y - 500) {
        p.hit = true;
        if (game.invuln <= 0) {
          addEmojiBurst(p.x + p.w / 2, p.y - p.h * 0.6, ['🪵', '💥'], 4);
          hurt('table');
          if (game.state !== 'playing') return;
        }
      }
    }
  }

  updateFx(dt);
  pruneWorld();
  updateHud();
}

/* ---------------- ФОН ---------------- */
const HILL_COLS = [['#ffe0ec', '#fff3f8'], ['#dff7ee', '#f3fdf9'], ['#ece4ff', '#f8f4ff']];
const HILLS_BG = [0, 1, 2, 1, 0, 2];

function drawCloud(c, x, y, s) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = 'rgba(255,255,255,.8)';
  c.beginPath();
  c.arc(0, 0, 26, 0, 6.283);
  c.arc(28, 6, 20, 0, 6.283);
  c.arc(-28, 8, 18, 0, 6.283);
  c.arc(8, -14, 20, 0, 6.283);
  c.fill();
  c.restore();
}

function drawBgLolli(c, x, baseY, r, cols) {
  c.save();
  c.globalAlpha = 0.5;
  c.strokeStyle = '#fffaf2';
  c.lineWidth = 10;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, baseY); c.lineTo(x, baseY - 150); c.stroke();
  const cy = baseY - 150 - r + 10;
  c.beginPath(); c.arc(x, cy, r, 0, 6.283); c.fillStyle = cols[0]; c.fill();
  c.strokeStyle = cols[1]; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath();
  for (let i = 0; i <= 26; i++) {
    const a = i * 0.42, rad = (i / 26) * (r - 7);
    const px = x + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
  c.restore();
}

function drawHill(c, x, baseY, rw, rh, pair) {
  c.save();
  c.globalAlpha = 0.62;
  c.fillStyle = pair[0];
  c.beginPath();
  c.ellipse(x, baseY, rw, rh, 0, Math.PI, Math.PI * 2);
  c.closePath();
  c.fill();
  c.globalAlpha = 0.8;
  c.fillStyle = pair[1];
  c.beginPath();
  c.ellipse(x - rw * 0.12, baseY - rh * 0.42, rw * 0.52, rh * 0.22, -0.12, Math.PI, Math.PI * 2);
  c.closePath();
  c.fill();
  c.restore();
}

function drawBackground(c, cam) {
  const time = game.time;
  const sky = c.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#fff4e2');
  sky.addColorStop(0.45, '#ffe6ef');
  sky.addColorStop(1, '#e6faf3');
  c.fillStyle = sky;
  c.fillRect(0, 0, VIEW_W, VIEW_H);

  // солнышко-зефирка
  const sun = c.createRadialGradient(805, 92, 8, 805, 92, 210);
  sun.addColorStop(0, 'rgba(255,240,180,.85)');
  sun.addColorStop(0.4, 'rgba(255,225,190,.4)');
  sun.addColorStop(1, 'rgba(255,225,190,0)');
  c.fillStyle = sun;
  c.fillRect(560, 0, 400, 330);
  c.fillStyle = 'rgba(255,252,225,.85)';
  c.beginPath(); c.arc(805, 92, 46, 0, 6.283); c.fill();

  // облака
  const offC = -mod(cam * 0.07 + time * 5, 340) - 140;
  for (let i = 0; i < 5; i++) {
    const x = offC + i * 340, y = 62 + (i % 3) * 54;
    drawCloud(c, x, y, 0.8 + (i % 2) * 0.35);
  }

  // большие леденцы на заднем плане
  const pal = [['#ffb7d3', '#ffffff'], ['#a9efdd', '#ffffff'], ['#d6c8ff', '#ffffff'], ['#ffe19a', '#ffffff']];
  const offL = -mod(cam * 0.17, 470) - 470;
  for (let i = 0; i < 4; i++) {
    drawBgLolli(c, offL + i * 470 + 140, 560, 46, pal[i % 4]);
  }

  // зефирные холмы
  const offH = -mod(cam * 0.24, 420) - 420;
  for (let i = 0; i < 4; i++) {
    const idx = i % HILLS_BG.length;
    drawHill(c, offH + i * 420 + 120 + (idx % 2) * 60, 565, 235, 155 + (idx % 3) * 16, HILL_COLS[HILLS_BG[idx]]);
  }

  // парящая посыпка
  c.save();
  for (let i = 0; i < 14; i++) {
    const x = mod(i * 173.7 - cam * 0.42, VIEW_W + 120) - 60;
    const y = 46 + mod(i * 97.3, 340) + Math.sin(time * 1.2 + i) * 7;
    const rot = i * 0.7 + time * 0.12;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = 0.5;
    c.fillStyle = SPRINKLE_COLORS[i % SPRINKLE_COLORS.length];
    rr(c, -9, -2.6, 18, 5.2, 2.6);
    c.fill();
    c.restore();
  }
  c.restore();

  // кремовое море внизу
  const offF = -mod(cam * 0.72, 150) - 150;
  for (let i = 0; i < 9; i++) {
    const x = offF + i * 150 + Math.sin(time * 1.3 + i) * 5;
    c.fillStyle = '#fff8ee';
    c.beginPath(); c.arc(x, 553, 52, 0, 6.283); c.fill();
    c.fillStyle = '#ffe7f0';
    c.beginPath(); c.arc(x + 68, 560, 40, 0, 6.283); c.fill();
    c.fillStyle = '#fff8ee';
    c.beginPath(); c.arc(x + 118, 556, 34, 0, 6.283); c.fill();
  }
  c.save();
  for (let i = 0; i < 16; i++) {
    const x = mod(i * 113 - cam * 0.72, VIEW_W + 60) - 30;
    const y = 514 + (i % 3) * 12;
    c.save();
    c.translate(x, y);
    c.rotate(i * 0.9);
    c.globalAlpha = 0.75;
    c.fillStyle = SPRINKLE_COLORS[i % SPRINKLE_COLORS.length];
    rr(c, -4.5, -1.8, 9, 3.6, 1.8);
    c.fill();
    c.restore();
  }
  c.restore();
}

/* ---------------- ОТРИСОВКА ПЛАТФОРМЫ ---------------- */
function drawPlatform(c, p, cam) {
  const ic = ICINGS[p.style % ICINGS.length];
  const sx = p.x - cam, y = p.y, w = p.w, h = PLAT_H;
  const ole = '#3b2a45';
  if (sx + w < -30 || sx > VIEW_W + 30) return;
  c.save();
  // тень
  c.fillStyle = 'rgba(95,60,90,.13)';
  rr(c, sx + 4, y + 17, w, h - 10, 18); c.fill();

  // бисквит
  const bg = c.createLinearGradient(0, y + 14, 0, y + h);
  bg.addColorStop(0, ic.sponge);
  bg.addColorStop(1, ic.spongeDark);
  rr(c, sx, y + 14, w, h - 14, 18);
  c.fillStyle = bg; c.fill();
  c.save();
  rr(c, sx, y + 14, w, h - 14, 18); c.clip();
  // поры бисквита
  c.fillStyle = 'rgba(150,95,50,.18)';
  for (const q of p.pores) { c.beginPath(); c.arc(sx + q.x, y + q.y, q.r, 0, 6.283); c.fill(); }
  // кремовая прослойка
  c.fillStyle = ic.cream;
  c.fillRect(sx, y + 42, w, 12);
  c.fillStyle = 'rgba(255,145,170,.65)';
  for (let k = 0; k < Math.floor(w / 42); k++) {
    const bx = sx + 22 + ((k * 97 + 13) % Math.max(1, w - 44));
    c.beginPath(); c.ellipse(bx, y + 48, 3.6, 2.1, 0.25, 0, 6.283); c.fill();
  }
  c.restore();
  // контур бисквита
  rr(c, sx, y + 14, w, h - 14, 18);
  c.strokeStyle = ole; c.lineWidth = 3; c.stroke();

  // потёки глазури (снизу)
  for (const d of p.drips) {
    c.beginPath(); c.arc(sx + d.x, y + 30, d.r, 0, 6.283);
    c.fillStyle = ic.top; c.fill();
    c.strokeStyle = ole; c.lineWidth = 3; c.stroke();
  }
  // верхний слой глазури
  topFrostPath(c, sx, y, w, 32, 16);
  c.fillStyle = ic.top; c.fill();
  // блик
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(sx + 16, y + 6.5); c.lineTo(sx + Math.min(w * 0.38, 78), y + 6.5); c.stroke();
  // посыпка
  for (const s of p.sprinkles) {
    c.save();
    c.translate(sx + s.x, y + s.y);
    c.rotate(s.r);
    c.fillStyle = s.c;
    rr(c, -s.l / 2, -1.9, s.l, 3.8, 1.9); c.fill();
    c.restore();
  }
  // контур верхней глазури
  c.beginPath();
  c.moveTo(sx, y + 33);
  c.lineTo(sx, y + 16);
  c.quadraticCurveTo(sx, y, sx + 16, y);
  c.lineTo(sx + w - 16, y);
  c.quadraticCurveTo(sx + w, y, sx + w, y + 16);
  c.lineTo(sx + w, y + 33);
  c.strokeStyle = ole; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
  c.restore();
}

/* ---------------- ОТРИСОВКА ЧАСТИЦ ---------------- */
function drawFx(c, cam) {
  for (const p of game.particles) {
    const a = clamp(p.life / (p.max || 1), 0, 1);
    const x = p.x - cam;
    if (x < -40 || x > VIEW_W + 40) continue;
    c.save();
    c.globalAlpha = Math.min(1, a * 1.6);
    c.translate(x, p.y);
    if (p.kind === 'emoji') {
      c.rotate(p.rot);
      c.font = p.size + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(p.ch, 0, 0);
    } else if (p.kind === 'star') {
      c.rotate(p.rot);
      c.fillStyle = p.color;
      starPath(c, 0, 0, p.size, p.size * 0.45, 4);
      c.fill();
    } else {
      c.fillStyle = p.color;
      c.beginPath(); c.arc(0, 0, p.size, 0, 6.283); c.fill();
    }
    c.restore();
  }
  for (const tx of game.texts) {
    const a = clamp(tx.life / tx.max, 0, 1);
    c.save();
    c.globalAlpha = Math.min(1, a * 1.8);
    c.font = '900 22px Nunito, sans-serif';
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.strokeStyle = '#fffaf4';
    c.strokeText(tx.str, tx.x - cam, tx.y);
    c.fillStyle = tx.color;
    c.fillText(tx.str, tx.x - cam, tx.y);
    c.restore();
  }
}
function starPath(c, x, y, R, r, n) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const ang = -Math.PI / 2 + i * Math.PI / n;
    const rad = i % 2 === 0 ? R : r;
    const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
}

/* ---------------- СЦЕНЫ ---------------- */
const IDLE_PLATS = [
  makePlatform(-90, 620, 424, { style: 0 }),
  makePlatform(610, 250, 356, { style: 1 }),
  makePlatform(940, 280, 408, { style: 4 })
];
const IDLE_SWEETS = [
  { x: 560, y: 316, type: 'lollipop', phase: 0.4 },
  { x: 738, y: 292, type: 'macaron', phase: 1.7 },
  { x: 1010, y: 344, type: 'donut', phase: 3.1 }
];

function drawIdleScene(c) {
  drawPlatform(c, IDLE_PLATS[0], 0);
  drawPlatform(c, IDLE_PLATS[1], 0);
  drawPlatform(c, IDLE_PLATS[2], 0);
  IDLE_SWEETS.forEach(s => drawSweet(c, s.x, s.y, s.type, game.time, s.phase));
  const st = stageOf(levelInfo(profile.xp).level);
  const skin = SKINS[activeSkinId()] || SKINS.grey;
  drawCat(c, 268, 424, 1.35 * st.scale, skin, {
    t: game.time, phase: game.time * 11, running: true, accessory: st.acc, shadow: true
  });
}

function drawGameWorld(c) {
  const cam = game.cameraX;
  for (const p of game.platforms) drawPlatform(c, p, cam);
  for (const s of game.sweets) {
    if (s.got) continue;
    const sx = s.x - cam;
    if (sx > -40 && sx < VIEW_W + 40) drawSweet(c, sx, s.y, s.type, game.time, s.phase);
  }
  for (const p of game.props) drawProp(c, p, cam, game.time);
  // котик
  const cat = game.cat;
  const skin = SKINS[activeSkinId()] || SKINS.grey;
  const st = game.stage || STAGES[0];
  let alpha = 1;
  if (game.invuln > 0 && Math.floor(game.invuln * 14) % 2 === 0) alpha = 0.4;
  const slipping = game.slip > 0;
  c.save();
  c.globalAlpha = alpha;
  drawCat(c, cat.x - cam, cat.y, st.scale, skin, {
    t: game.time, phase: cat.phase, running: cat.grounded, airborne: !cat.grounded, vy: cat.vy, accessory: st.acc, shadow: true,
    rot: slipping ? Math.sin(game.time * 22) * 0.22 * clamp(game.slip / 0.3, 0, 1) : 0,
    slip: game.slip
  });
  c.restore();
  drawFx(c, cam);
}

function drawFrame() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  const active = game.state !== 'menu';
  ctx.save();
  if (game.shake > 0 && game.state === 'playing') {
    ctx.translate(rand(-1, 1) * game.shake * 9, rand(-1, 1) * game.shake * 7);
  }
  if (!active) {
    drawBackground(ctx, game.time * 14);
    drawIdleScene(ctx);
  } else {
    drawBackground(ctx, game.cameraX);
    drawGameWorld(ctx);
  }
  ctx.restore();
}

/* ============================================================
   Часть 3: интерфейс, вкладки меню, переводы, ввод, игровой цикл
   ============================================================ */
let currentTab = 'home';

function updateWallet() {
  $('walletVal').textContent = profile.sweets;
}

function updateHud() {
  $('hudSweets').textContent = game.runSweets;
  $('hudDist').textContent = game.dist;
  $('hudPetName').textContent = getActiveCat().name;
  $('hudLvl').textContent = levelInfo(profile.xp).level;
  const livesEl = $('hudLives');
  if (livesEl.childElementCount !== LIVES_MAX) {
    livesEl.innerHTML = Array.from({ length: LIVES_MAX }, () => '<span class="life">❤️</span>').join('');
  }
  Array.from(livesEl.children).forEach((el, i) => el.classList.toggle('lost', i >= game.lives));
  const buffEl = $('hudBuff');
  const buffOn = game.state === 'playing' && game.buffX2 > 0;
  buffEl.classList.toggle('hidden', !buffOn);
  if (buffOn) $('hudBuffTime').textContent = Math.ceil(game.buffX2) + ' ' + t('secShort');
}

function renderStatic() {
  document.documentElement.lang = profile.lang;
  document.title = t('brand') + ' 🍰';
  $('brandName').textContent = t('brand');
  $('brandTag').textContent = t('tagline');
  $('walletBox').title = t('walletTitle');
  $('soundBtn').textContent = profile.sound ? '🔊' : '🔇';
  $('soundBtn').title = t('soundTitle');
  document.querySelectorAll('#langSwitch button').forEach(b => b.classList.toggle('on', b.dataset.lang === profile.lang));
  document.querySelectorAll('#tabs button').forEach(b => { b.textContent = t('tabs.' + b.dataset.tab); });
  $('rotateHint').textContent = t('rotate');
  $('desktopHint').textContent = t('home.controlJump') + ': ' + t('home.controlJumpKeys') + ' · ' + t('home.controlPause') + ': ' + t('home.controlPauseKeys');
  $('hudUnit').textContent = t('mShort');
  $('pauseTitle').textContent = t('pause.title');
  $('pauseSub').textContent = t('pause.sub');
  $('resumeBtn').textContent = t('pause.resume');
  $('pauseRestartBtn').textContent = t('pause.restart');
  $('pauseMenuBtn').textContent = t('pause.menu');
  $('overTitle').textContent = t('over.title');
  $('overDistLabel').textContent = t('over.distLabel');
  $('overSweetsLabel').textContent = t('over.sweetsLabel');
  $('overXpLabel').textContent = t('over.xpLabel');
  $('againBtn').textContent = t('over.again');
  $('overMenuBtn').textContent = t('over.menu');
}

function previewCanvas(skinId, level, size) {
  return '<canvas class="preview" width="' + size + '" height="' + size + '" data-skin="' + skinId + '" data-level="' + level + '"></canvas>';
}

function homeHTML() {
  const st = effectiveStats();
  const li = levelInfo(profile.xp);
  const stage = stageOf(li.level);
  const cat = getActiveCat();
  const skinId = activeSkinId();
  return '' +
    '<div class="home">' +
      '<div class="preview-box">' + previewCanvas(skinId, li.level, 260) + '</div>' +
      '<div class="home-info">' +
        '<h1>' + t('home.heroTitle') + '</h1>' +
        '<p class="sub">' + t('home.heroSub') + '</p>' +
        '<div class="home-meta">' +
          '<span class="pill lilac">' + t('home.levelLabel') + ': ' + li.level + '</span>' +
          '<span class="pill">' + esc(cat.name) + ' · ' + t('stages.' + stage.key) + '</span>' +
          '<span class="pill gold">🏆 ' + t('home.best') + ': ' + profile.best + ' ' + t('mShort') + '</span>' +
        '</div>' +
        '<div class="controls-box">' +
          '<div class="row"><b>' + t('home.controlsTitle') + '</b></div>' +
          '<div class="row"><b>' + t('home.controlJump') + '</b><span>' + t('home.controlJumpKeys') + '</span></div>' +
          '<div class="row"><b>' + t('home.controlPause') + '</b><span>' + t('home.controlPauseKeys') + '</span></div>' +
        '</div>' +
        '<div class="tips">' +
          '<span>' + t('home.tipCollect') + '</span>' +
          '<span>' + t('home.tipUpgrade') + '</span>' +
          '<span>' + t('home.tipPets') + '</span>' +
          '<span>' + t('home.tipCupcake') + '</span>' +
          '<span>' + t('home.tipFurniture') + '</span>' +
        '</div>' +
        '<div class="home-actions">' +
          '<button type="button" class="btn btn-primary btn-big" data-act="play">' + t('home.play') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function upgradesHTML() {
  const li = levelInfo(profile.xp);
  const stage = stageOf(li.level);
  const pct = Math.round(clamp(li.cur / li.need, 0, 1) * 100);
  let html = '' +
    '<div class="section-head"><h2>' + t('up.title') + '</h2><p class="sub">' + t('up.sub') + '</p></div>' +
    '<div class="growth">' +
      '<div class="growth-badge"><span>LVL</span><b>' + li.level + '</b></div>' +
      '<div class="growth-info">' +
        '<div class="g-title">' + t('up.growth') + '<span class="stage">' + t('stages.' + stage.key) + '</span></div>' +
        '<div class="xp-track"><div class="xp-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="xp-text">' + t('up.xpToNext', { cur: li.cur, need: li.need }) + '</div>' +
      '</div>' +
    '</div>' +
    '<div class="up-list">';
  const curStats = effectiveStats();
  for (const def of UPGRADES) {
    const lvl = profile.upgrades[def.id];
    const maxed = lvl >= def.max;
    const cost = upgradeCost(def, lvl);
    const nextUp = Object.assign({}, profile.upgrades);
    if (!maxed) nextUp[def.id] = lvl + 1;
    const nextStats = effectiveStats(nextUp);
    let name, desc, nowStr, nextStr, icoCls = '';
    if (def.id === 'speed') {
      name = t('up.speedName'); desc = t('up.speedDesc');
      nowStr = t('up.kmh', { v: Math.round(curStats.kmh) });
      nextStr = t('up.kmh', { v: Math.round(nextStats.kmh) });
    } else if (def.id === 'jump') {
      name = t('up.jumpName'); desc = t('up.jumpDesc'); icoCls = 'jump';
      nowStr = t('up.reach', { v: curStats.reachM.toFixed(1) });
      nextStr = t('up.reach', { v: nextStats.reachM.toFixed(1) });
    } else {
      name = t('up.magnetName'); desc = t('up.magnetDesc'); icoCls = 'magnet';
      nowStr = t('up.radius', { v: curStats.magnetM.toFixed(2) });
      nextStr = t('up.radius', { v: nextStats.magnetM.toFixed(2) });
    }
    const canBuy = !maxed && profile.sweets >= cost;
    const btn = maxed
      ? '<button type="button" class="btn btn-sm" disabled>' + t('up.maxed') + '</button>'
      : '<button type="button" class="btn btn-sm ' + (canBuy ? 'btn-primary' : '') + '" data-act="buy-up" data-up="' + def.id + '"' + (canBuy ? '' : ' disabled') + '>' + t('up.buy', { cost }) + '</button>';
    const poor = (!maxed && !canBuy) ? '<span class="up-poor">' + t('pets.poor', { n: cost - profile.sweets }) + '</span>' : '';
    html += '' +
      '<div class="up-card">' +
        '<div class="up-ico ' + icoCls + '">' + def.icon + '</div>' +
        '<div class="up-main">' +
          '<div class="up-title">' + name + '<span class="lvl-badge">' + t('up.levelShort', { n: lvl, max: def.max }) + '</span></div>' +
          '<div class="up-desc">' + desc + '</div>' +
          '<div class="up-stat"><span class="now">' + t('up.now') + ': ' + nowStr + '</span><span class="arrow">→</span><span class="next">' + t('up.next') + ': ' + (maxed ? '—' : nextStr) + '</span></div>' +
        '</div>' +
        '<div class="up-buy">' + btn + poor + '</div>' +
      '</div>';
  }
  html += '</div>';
  return html;
}

function traitBarsHTML(trait) {
  let bars = '';
  for (const k of ['speed', 'jump', 'luck']) {
    let dots = '';
    for (let i = 1; i <= 5; i++) dots += '<i class="' + (i <= trait.rating[k] ? 'on' : '') + '"></i>';
    bars += '<div class="bar-row"><span class="lbl">' + t('stats.' + k) + '</span><span class="dots">' + dots + '</span></div>';
  }
  return bars;
}

function petsHTML() {
  const lvl = levelInfo(profile.xp).level;
  const cost = adoptCost();
  const can = profile.sweets >= cost;
  let html = '<div class="section-head"><h2>' + t('pets.title') + '</h2><p class="sub">' + t('pets.sub') + '</p></div>';
  html += '' +
    '<div class="adopt-card">' +
      '<div class="adopt-ico">🐱</div>' +
      '<div class="adopt-main">' +
        '<div class="adopt-title">' + t('pets.adoptTitle') + '</div>' +
        '<div class="adopt-desc">' + t('pets.adoptDesc') + '</div>' +
      '</div>' +
      '<div class="adopt-buy">' +
        '<button type="button" class="btn btn-sm ' + (can ? 'btn-primary' : '') + '" data-act="adopt-open"' + (can ? '' : ' disabled') + '>' + t('pets.adopt', { cost }) + '</button>' +
        (can ? '' : '<span class="up-poor">' + t('pets.poor', { n: cost - profile.sweets }) + '</span>') +
      '</div>' +
    '</div>';
  html += '<div class="pets-grid">';
  for (const cat of profile.cats) {
    const active = profile.activeCat === cat.id;
    const tr = traitOf(cat);
    const skinId = SKINS[cat.skin] ? cat.skin : 'grey';
    const nameEsc = esc(cat.name);
    const idAttr = esc(cat.id);
    let actions = '';
    if (!active) actions += '<button type="button" class="btn btn-sm btn-primary" data-act="select-cat" data-cat="' + idAttr + '">' + t('pets.choose') + '</button>';
    actions += '<button type="button" class="btn btn-sm btn-alt" data-act="rename-cat" data-cat="' + idAttr + '">' + t('pets.rename') + '</button>';
    actions += '<button type="button" class="btn btn-sm btn-alt" data-act="cat-skins" data-cat="' + idAttr + '">' + t('pets.skinsBtn') + '</button>';
    html += '' +
      '<div class="pet-card ' + (active ? 'active' : '') + '">' +
        '<div class="pet-thumb"><div class="preview-box">' + previewCanvas(skinId, lvl, 220) + '</div></div>' +
        '<div class="pet-info">' +
          '<div class="pet-name">' + nameEsc + (active ? '<span class="pet-tag">' + t('pets.active') + '</span>' : '') + '</div>' +
          '<div class="trait-line"><span class="trait-tag">' + esc(loc(tr.name)) + '</span></div>' +
          '<div class="pet-desc">' + esc(loc(tr.desc)) + '</div>' +
          '<div class="bars">' + traitBarsHTML(tr) + '</div>' +
          '<div class="pet-actions">' + actions + '</div>' +
        '</div>' +
      '</div>';
  }
  html += '</div>';
  return html;
}

function skinsHTML() {
  const cat = getActiveCat();
  const curSkin = activeSkinId();
  const lvl = levelInfo(profile.xp).level;
  let html = '<div class="section-head"><h2>' + t('skins.title') + '</h2><p class="sub">' + t('skins.sub', { pet: esc(cat.name) }) + '</p></div><div class="skins-grid">';
  for (const sid of SKIN_ORDER) {
    const sk = SKINS[sid];
    const on = sid === curSkin;
    html += '' +
      '<div class="skin-card ' + (on ? 'on' : '') + '">' +
        '<div class="preview-box">' + previewCanvas(sid, lvl, 200) + '</div>' +
        '<div class="skin-name">' + skinName(sk) + '</div>' +
        (on
          ? '<button type="button" class="btn btn-sm btn-alt" disabled>✓ ' + t('skins.applied') + '</button>'
          : '<button type="button" class="btn btn-sm btn-primary" data-act="wear-skin" data-skin="' + sid + '">' + t('skins.apply') + '</button>') +
      '</div>';
  }
  html += '</div>';
  return html;
}

function renderMenu() {
  renderStatic();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === currentTab));
  const panel = $('panel');
  if (currentTab === 'upgrades') panel.innerHTML = upgradesHTML();
  else if (currentTab === 'pets') panel.innerHTML = petsHTML();
  else if (currentTab === 'skins') panel.innerHTML = skinsHTML();
  else panel.innerHTML = homeHTML();
  panel.scrollTop = 0;
  updateWallet();
}

/* ---------------- ОВЕРЛЕИ ---------------- */
function blurActive() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') document.activeElement.blur();
}

function hideOverlays() {
  ['ovMenu', 'ovPause', 'ovOver', 'ovName'].forEach(id => $(id).classList.add('hidden'));
}

function openMenu(tab) {
  blurActive();
  closeNameModal();
  game.state = 'menu';
  game.runActive = false;
  game.platforms = []; game.sweets = []; game.props = []; game.particles = []; game.texts = [];
  if (tab) currentTab = tab;
  $('ovPause').classList.add('hidden');
  $('ovOver').classList.add('hidden');
  $('ovMenu').classList.remove('hidden');
  $('hud').classList.add('hidden');
  renderMenu();
}

/* ---------------- МОДАЛКА ИМЕНИ КОТЁНКА ---------------- */
let nameModal = null; // { mode: 'adopt' | 'rename', catId }

function closeNameModal() {
  nameModal = null;
  $('ovName').classList.add('hidden');
  blurActive();
}

function openNameModal(mode, catId) {
  const isAdopt = mode === 'adopt';
  nameModal = { mode, catId: catId || null };
  $('nameEmoji').textContent = isAdopt ? '🐱' : '✏️';
  $('nameTitle').textContent = isAdopt ? t('pets.nameTitle') : t('pets.renameTitle');
  $('nameSub').textContent = isAdopt ? t('pets.nameSub', { cost: adoptCost() }) : t('pets.renameSub');
  $('nameOkBtn').textContent = isAdopt ? t('pets.adoptConfirm') : t('pets.renameSave');
  $('nameCancelBtn').textContent = t('common.cancel');
  const inp = $('nameInput');
  const cat = isAdopt ? null : profile.cats.find(c => c.id === catId);
  inp.value = cat ? cat.name : '';
  inp.placeholder = randomCatName(profile.lang);
  $('ovName').classList.remove('hidden');
  setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { /* ignore */ } }, 30);
}

function submitNameModal() {
  if (!nameModal) return;
  const cleaned = cleanCatName($('nameInput').value);
  if (nameModal.mode === 'adopt') {
    const cost = adoptCost();
    if (profile.sweets < cost) { closeNameModal(); renderMenu(); return; }
    profile.sweets -= cost;
    const id = 'cat-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const skin = SKIN_ORDER[(Math.random() * SKIN_ORDER.length) | 0];
    const cat = makeCat({
      id,
      name: cleaned || randomCatName(profile.lang),
      skin,
      trait: rollTrait()
    }, profile.lang);
    profile.cats.push(cat);
    profile.activeCat = cat.id;
    saveProfile();
    closeNameModal();
    sfxLevelUp();
    updateWallet();
    renderMenu();
  } else {
    const cat = profile.cats.find(c => c.id === nameModal.catId);
    if (cat && cleaned) {
      cat.name = cleaned;
      saveProfile();
    }
    closeNameModal();
    sfxClick();
    renderMenu();
  }
}

function pauseGame() {
  if (game.state !== 'playing') return;
  blurActive();
  game.state = 'paused';
  $('ovPause').classList.remove('hidden');
}

function resumeGame() {
  if (game.state !== 'paused') return;
  blurActive();
  game.state = 'playing';
  $('ovPause').classList.add('hidden');
  ensureAudio();
  lastFrame = performance.now();
}

function showGameOver(data) {
  blurActive();
  $('overEmoji').textContent = data.isRecord ? '🏆' : '🙀';
  $('overDist').textContent = game.dist + ' ' + t('mShort');
  $('overSweets').textContent = game.runSweets + ' 🍬';
  $('overXp').textContent = '+' + data.xpGain;
  $('overRecord').classList.toggle('hidden', !data.isRecord);
  const lu = $('overLevelUp');
  if (data.leveledUp) {
    lu.textContent = t('over.levelUp', { lvl: data.newLevel });
    lu.classList.remove('hidden');
  } else {
    lu.classList.add('hidden');
  }
  $('ovOver').classList.remove('hidden');
}

/* ---------------- СОБЫТИЯ ---------------- */
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('button[data-tab]');
  if (!b) return;
  currentTab = b.dataset.tab;
  sfxClick();
  renderMenu();
});

$('panel').addEventListener('click', e => {
  const btn = e.target.closest('[data-act]');
  if (!btn || btn.disabled) return;
  const act = btn.dataset.act;
  if (act === 'play') {
    ensureAudio();
    sfxClick();
    startRun();
  } else if (act === 'buy-up') {
    const def = UPGRADES.find(u => u.id === btn.dataset.up);
    if (!def) return;
    const lvl = profile.upgrades[def.id];
    if (lvl >= def.max) return;
    const cost = upgradeCost(def, lvl);
    if (profile.sweets < cost) return;
    profile.sweets -= cost;
    profile.upgrades[def.id] = lvl + 1;
    saveProfile();
    sfxBuy();
    updateWallet();
    renderMenu();
  } else if (act === 'adopt-open') {
    if (profile.sweets < adoptCost()) return;
    openNameModal('adopt', null);
  } else if (act === 'select-cat') {
    const id = btn.dataset.cat;
    if (profile.cats.some(c => c.id === id)) {
      profile.activeCat = id;
      saveProfile();
      sfxClick();
      renderMenu();
    }
  } else if (act === 'rename-cat') {
    const id = btn.dataset.cat;
    if (profile.cats.some(c => c.id === id)) openNameModal('rename', id);
  } else if (act === 'cat-skins') {
    const id = btn.dataset.cat;
    if (profile.cats.some(c => c.id === id)) {
      profile.activeCat = id;
      saveProfile();
      sfxClick();
      currentTab = 'skins';
      renderMenu();
    }
  } else if (act === 'wear-skin') {
    const sid = btn.dataset.skin;
    const cat = getActiveCat();
    if (SKINS[sid] && cat) {
      cat.skin = sid;
      saveProfile();
      sfxClick();
      renderMenu();
    }
  }
});

$('nameForm').addEventListener('submit', e => {
  e.preventDefault();
  submitNameModal();
});
$('nameCancelBtn').addEventListener('click', () => { sfxClick(); closeNameModal(); });
$('ovName').addEventListener('click', e => {
  if (e.target === $('ovName')) { sfxClick(); closeNameModal(); }
});

$('langSwitch').addEventListener('click', e => {
  const b = e.target.closest('button[data-lang]');
  if (!b) return;
  if (!I18N[b.dataset.lang]) return;
  profile.lang = b.dataset.lang;
  saveProfile();
  sfxClick();
  renderStatic();
  if (game.state === 'menu') renderMenu();
  updateHud();
});

$('soundBtn').addEventListener('click', () => {
  profile.sound = !profile.sound;
  saveProfile();
  $('soundBtn').textContent = profile.sound ? '🔊' : '🔇';
  if (profile.sound) { ensureAudio(); sfxClick(); }
});

$('pauseBtn').addEventListener('click', () => { pauseGame(); });
$('resumeBtn').addEventListener('click', () => { resumeGame(); });
$('pauseRestartBtn').addEventListener('click', () => { ensureAudio(); sfxClick(); startRun(); });
$('pauseMenuBtn').addEventListener('click', () => { sfxClick(); openMenu('home'); });
$('againBtn').addEventListener('click', () => { ensureAudio(); sfxClick(); startRun(); });
$('overMenuBtn').addEventListener('click', () => { sfxClick(); openMenu('home'); });

function onJumpPress(e) {
  if (e) {
    if (e.cancelable) e.preventDefault();
  }
  if (game.state === 'playing') {
    ensureAudio();
    doJump();
  }
}

addEventListener('keydown', e => {
  const k = e.code;
  const isJump = k === 'Space' || k === 'ArrowUp' || k === 'KeyW';
  const activeTag = document.activeElement && document.activeElement.tagName;
  const typing = activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

  if (typing || nameModal) {
    if (k === 'Escape' && nameModal) { e.preventDefault(); closeNameModal(); }
    return;
  }

  if (isJump) {
    if (game.state === 'playing') { onJumpPress(e); return; }
    if (game.state === 'menu') {
      if (activeTag === 'BUTTON') return; // пусть кнопка нажмётся сама
      e.preventDefault();
      ensureAudio();
      startRun();
      return;
    }
    if (game.state === 'paused') {
      if (k === 'Space') { e.preventDefault(); resumeGame(); }
      return;
    }
    if (game.state === 'over') {
      if (activeTag === 'BUTTON') return;
      e.preventDefault();
      ensureAudio();
      startRun();
      return;
    }
  }
  if (k === 'Escape' || k === 'KeyP') {
    if (game.state === 'playing') { e.preventDefault(); pauseGame(); }
    else if (game.state === 'paused') { e.preventDefault(); resumeGame(); }
  }
});

$('stageWrap').addEventListener('pointerdown', e => {
  if (e.target.closest('button')) return;
  if (game.state === 'playing') onJumpPress(e);
});

document.addEventListener('pointerdown', () => { ensureAudio(); }, { once: true, passive: true });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'playing') pauseGame();
});

/* ---------------- ИГРОВОЙ ЦИКЛ ---------------- */
let lastFrame = performance.now();

function loop(now) {
  const dt = Math.min(0.045, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  game.time += dt;

  if (game.state === 'playing') {
    updatePlaying(dt);
  } else if (game.state === 'menu') {
    updateFx(dt);
  }

  drawFrame();

  if (game.state === 'menu') {
    const canvases = document.querySelectorAll('#panel canvas.preview');
    for (const cnv of canvases) {
      if (!cnv.offsetParent) continue;
      drawPreview(cnv, cnv.dataset.skin, Number(cnv.dataset.level) || 1, game.time);
    }
  }

  requestAnimationFrame(loop);
}

/* ---------------- СТАРТ ---------------- */
renderStatic();
openMenu('home');
updateWallet();
updateHud();
requestAnimationFrame(loop);


