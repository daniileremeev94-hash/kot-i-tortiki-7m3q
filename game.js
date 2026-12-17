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
const POUF_BOUNCE_V = 840;
const POUF_AIR_K = 0.30;
const TABLE_W = 116, TABLE_H = 180;
const CHAIR_W = 56, CHAIR_SEAT = 60;
const POUF_W = 64, POUF_H = 34;
const CUP_W = 36, CUP_H = 40;
const PEEL_W = 54, PEEL_H = 18;
const CLOUD_Y = 505;
const RESCUE_FALL = 0.26;
const RESCUE_REST = 1.15;
const RESCUE_LIFT = 0.55;
const VASE_SWEETS = 15;

/* ---------------- ПРОФИЛЬ ---------------- */
const LS_KEY = 'cat-cakes-runner-v1';
const PROFILE_V = 3;
const CAT_NAME_MAX = 16;

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function locFor(obj, lang) { return (obj && (obj[lang] || obj.ru)) || ''; }

/* --- Контроль имён и ников: только буквы/цифры/пробел/дефис, без мата --- */
const NAME_BAD_ROOTS = [
  // русский
  'хуй', 'хуе', 'хуё', 'хуи', 'хер', 'пизд', 'пизж', 'ебал', 'ебат', 'ебан', 'ебаш', 'ебет', 'ебёт', 'ебу', 'ёбан', 'ёбн',
  'бля', 'бляд', 'блят', 'сука', 'сучк', 'мудак', 'мудил', 'мудоз', 'залуп', 'гандон', 'гондон', 'долбоеб', 'дроч', 'говн',
  'манда', 'шлюх', 'мразь', 'ублюд', 'нахуй', 'нахуя', 'похуй', 'охуе', 'ахуе', 'заеб', 'уеб', 'уёб', 'сран', 'педик',
  'пидор', 'пидар', 'гомик', 'чмо', 'гитлер', 'нацист', 'фашист',
  'дебил', 'идиот', 'кретин', 'дурак', 'тупиц', 'додик',
  // english
  'fuck', 'fuk', 'phuck', 'shit', 'bitch', 'cunt', 'asshole', 'dick', 'cock', 'pussy', 'whore', 'slut', 'bastard',
  'nigger', 'nigga', 'faggot', 'retard', 'motherfuck', 'dumbass', 'wank', 'jizz', 'piss', 'porn', 'hitler', 'nazi', 'kkk',
  // español
  'pendej', 'mierda', 'puta', 'puto', 'cabron', 'joder', 'jodid', 'verga', 'zorra', 'chinga', 'culero', 'culiao',
  'maricon', 'gilipollas', 'coño', 'polla'
];
function squashName(s) {
  const leet = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '6': 'g', '7': 't', '8': 'b', '@': 'a', '$': 's' };
  let x = String(s || '').normalize('NFC').toLowerCase().replace(/ё/g, 'е');
  x = x.replace(/[01345678@$]/g, ch => leet[ch] || ch);
  x = x.replace(/[^a-z\u0430-\u044f]/g, '');
  x = x.replace(/(.)\1+/g, '$1');
  return x;
}
/* Гомоглифы для ловли мата в смешанной раскладке («хyй», «cyka», «fиck») */
const HOMO_LAT2RU = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у' };
const HOMO_RU2LAT = { а: 'a', в: 'b', с: 'c', е: 'e', и: 'u', н: 'h', к: 'k', м: 'm', о: 'o', р: 'p', т: 't', х: 'x', у: 'y' };
function toRuLook(x) { return x.replace(/[abcehkmoptxy]/g, ch => HOMO_LAT2RU[ch] || ch); }
function toLatLook(x) { return x.replace(/[авсенкмортхуи]/g, ch => HOMO_RU2LAT[ch] || ch); }
const NAME_BAD_SQUASHED = NAME_BAD_ROOTS.map(squashName).filter(b => b.length >= 3);
/* Отдельные обидные слова, которые нельзя ловить подстрокой («лох» внутри «Лохматый») */
const NAME_BAD_WORDS = ['лох', 'лошар', 'лошара', 'лошпед', 'чмо', 'даун', 'дурак', 'дура', 'идиот', 'дебил', 'кретин', 'тупица', 'лохушка'];
function isBadWord(raw) {
  const words = String(raw || '').normalize('NFC').toLowerCase().replace(/ё/g, 'е').split(/[\s'\-]+/);
  return words.some(w => {
    const x = squashName(w);
    return x && NAME_BAD_WORDS.some(b => x === b || ((b === 'лошар' || b === 'лошпед') && x.startsWith(b)));
  });
}

/* Оставляет в строке только буквы, цифры, пробел, дефис и апостроф; режет до 16 символов */
function filterNameInput(s) {
  let x = String(s == null ? '' : s).normalize('NFC')
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\ufeff]/g, '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[^\p{L}\p{N} '\-]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s'\-]+/, '')
    .replace(/[\s'\-]+$/, '')
    .replace(/-{2,}/g, '-')
    .replace(/'{2,}/g, "'")
    .replace(/ +/g, ' ');
  if (x.length > CAT_NAME_MAX) x = x.slice(0, CAT_NAME_MAX).replace(/[\s'\-]+$/, '');
  return x;
}
function cleanCatName(s) {
  return filterNameInput(s).trim();
}
function isBadName(name) {
  if (isBadWord(name)) return true;
  const compact = squashName(name);
  if (!compact) return false;
  const variants = [compact, toRuLook(compact), toLatLook(compact)];
  return variants.some(v => NAME_BAD_SQUASHED.some(b => v.includes(b)));
}
/* Строгая проверка имени/ника. Возвращает { ok, value, key } — key это ключ ошибки i18n */
function validateName(raw, opts) {
  opts = opts || {};
  let s = String(raw == null ? '' : raw).normalize('NFC').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
  if (!s) return opts.allowEmpty ? { ok: true, value: '', key: null } : { ok: false, value: '', key: 'name.errEmpty' };
  if (/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\ufeff]/.test(s) || !/^[\p{L}\p{N} '\-]+$/u.test(s)) {
    return { ok: false, value: filterNameInput(s), key: 'name.errChars' };
  }
  const value = s.replace(/^['\-]+|['\-]+$/g, '').replace(/\s+/g, ' ').trim();
  if (value.length > CAT_NAME_MAX) return { ok: false, value: value.slice(0, CAT_NAME_MAX), key: 'name.errLong' };
  const letters = value.replace(/[^\p{L}]/gu, '');
  if (letters.length < 2) return { ok: false, value, key: 'name.errShort' };
  if (isBadName(value)) return { ok: false, value, key: 'name.errBad' };
  return { ok: true, value, key: null };
}
/* Возвращает ключ ошибки i18n или null, если имя допустимо */
function nameProblem(raw, opts) {
  const r = validateName(raw, opts);
  return r.ok ? null : r.key;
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
  const cleaned = cleanCatName(o.name);
  return {
    id: String(o.id || 'cat'),
    name: (cleaned && !nameProblem(cleaned)) ? cleaned : randomCatName(lang),
    skin: SKINS[o.skin] ? o.skin : 'grey',
    trait: tr
  };
}
function sanitizeBoard(arr) {
  const out = [];
  if (!Array.isArray(arr)) return out;
  for (const e of arr) {
    if (!e || typeof e !== 'object') continue;
    const n = cleanCatName(e.n);
    const d = Math.floor(Number(e.d));
    if (nameProblem(n) || !isFinite(d) || d <= 0) continue;
    out.push({ n, d: Math.min(999999, d), t: Number(e.t) || 0 });
  }
  out.sort((a, b) => b.d - a.d || a.t - b.t);
  return out.slice(0, 60);
}
function makeDefaultProfile() {
  return {
    v: PROFILE_V,
    lang: 'ru',
    nick: '',
    sweets: 15,
    cats: [makeCat({ id: 'milk', name: defaultCatName('ru'), skin: 'grey', trait: 'classic' }, 'ru')],
    activeCat: 'milk',
    upgrades: { speed: 0, sweet: 0, magnet: 0 },
    xp: 0,
    best: 0,
    bestSweets: 0,
    board: [],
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
  p.nick = (typeof saved.nick === 'string' && !nameProblem(saved.nick)) ? cleanCatName(saved.nick) : '';
  p.board = sanitizeBoard(saved.board);

  // Прокачка: скорость, множитель сладостей, магнит. Старые уровни прыжка переносим в сладости.
  const rawUp = (saved.upgrades && typeof saved.upgrades === 'object') ? saved.upgrades : {};
  p.upgrades = { speed: 0, sweet: 0, magnet: 0 };
  for (const u of UPGRADES) p.upgrades[u.id] = clamp(Math.floor(Number(rawUp[u.id]) || 0), 0, u.max);
  if (rawUp.sweet == null && rawUp.jump != null) {
    const sweetDef = UPGRADES.find(u => u.id === 'sweet');
    p.upgrades.sweet = clamp(Math.floor(Number(rawUp.jump) || 0), 0, sweetDef ? sweetDef.max : 10);
  }

  // Котята: новый формат (v2+) или перенос из старой версии со списком питомцев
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
  profile.v = PROFILE_V;
  try { localStorage.setItem(LS_KEY, JSON.stringify(profile)); } catch (e) { /* ignore */ }
}
/* Записать результат забега в локальный рейтинг */
function recordScore() {
  if (!profile.nick || game.dist <= 0) return;
  profile.board.push({ n: profile.nick, d: game.dist, t: Date.now() });
  profile.board.sort((a, b) => b.d - a.d || a.t - b.t);
  profile.board = profile.board.slice(0, 60);
}
/* Лучший результат каждого ника, топ-N */
function bestByPlayer(n) {
  const map = new Map();
  for (const e of (profile.board || [])) {
    const prev = map.get(e.n);
    if (!prev || e.d > prev.d) map.set(e.n, e);
  }
  return Array.from(map.values()).sort((a, b) => b.d - a.d || a.t - b.t).slice(0, n || 10);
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
  const speedMul = tr.base.speed * (1 + (Number(up.speed) || 0) * 0.042);
  // Прыжок от прокачки не зависит — только талант котёнка
  const jumpMul = tr.base.jump;
  const sweetMul = 1 + (Number(up.sweet) || 0) * 0.06;
  const speed = BASE_SPEED * speedMul;
  const jumpV = BASE_JUMP * jumpMul;
  const airTime = 2 * jumpV / GRAV;
  const reachPx = speed * airTime;
  const magnet = 30 + (Number(up.magnet) || 0) * 11;
  const luck = tr.base.luck * sweetMul;
  const lvl = levelInfo(profile.xp);
  return {
    cat, trait: tr, level: lvl.level, speedMul, jumpMul, sweetMul, speed, jumpV,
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
function sfxCloud() { ensureAudio(); tone(520, 0.16, 'sine', 0.075, 0, 760); tone(780, 0.2, 'sine', 0.06, 0.09, 1040); }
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
  // тень
  c.fillStyle = 'rgba(59,42,69,.2)';
  c.beginPath(); c.ellipse(0, 2, 29, 6, 0, 0, 6.283); c.fill();
  // пульсирующее предупреждающее кольцо
  const pulse = 0.5 + 0.3 * Math.sin(time * 5);
  c.strokeStyle = 'rgba(255,150,40,' + pulse.toFixed(2) + ')';
  c.lineWidth = 3;
  c.beginPath(); c.ellipse(0, 1, 34, 8.5, 0, 0, 6.283); c.stroke();

  // лепестки кожуры с коричневыми кончиками
  function flap(x0, y0, cpx, cpy, x1, y1, tw) {
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cpx, cpy, x1, y1);
    c.strokeStyle = ole; c.lineWidth = 13 * tw; c.stroke();
    c.strokeStyle = '#ffd93d'; c.lineWidth = 8.2 * tw; c.stroke();
    c.strokeStyle = 'rgba(255,250,200,.8)'; c.lineWidth = 2 * tw; c.stroke();
    c.beginPath(); c.arc(x1, y1, 4.2 * tw, 0, 6.283);
    c.fillStyle = '#8a5a2b'; c.fill();
    c.strokeStyle = ole; c.lineWidth = 2; c.stroke();
  }
  flap(-7, -6, -20, -14, -30, -24, 0.92);
  flap(7, -6, 20, -13, 29, -22, 0.92);
  flap(0, -7, -4, -22, 4, -36, 1.0);

  // серединка кожуры
  c.beginPath();
  c.moveTo(-28, -1);
  c.quadraticCurveTo(-16, -15, 0, -11);
  c.quadraticCurveTo(16, -15, 28, -1);
  c.quadraticCurveTo(14, 4, 0, 2);
  c.quadraticCurveTo(-14, 4, -28, -1);
  c.closePath();
  c.fillStyle = '#ffe04f'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.8; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(-18, -4); c.quadraticCurveTo(-9, -10.5, 0, -7.5); c.stroke();
  c.strokeStyle = 'rgba(180,120,30,.45)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(0, -2.5, 12, 0); c.stroke();
  c.fillStyle = '#8a5a2b';
  [[-6, -12.5], [5, -11.5], [13, -7.5]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], 1.5, 0, 6.283); c.fill(); });

  // предупреждающий треугольник «!»
  const bob = Math.sin(time * 3.2) * 2.4;
  c.save();
  c.translate(21, -42 + bob);
  c.rotate(0.12);
  c.fillStyle = '#fff3c9'; c.strokeStyle = ole; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(0, -12); c.lineTo(12, 9); c.lineTo(-12, 9); c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#d9480f';
  c.font = '900 15px Nunito, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('!', 0, 3);
  c.restore();
  c.restore();
}

/* ---------------- РИСОВАНИЕ: ПУФИК-ТРАМПЛИН ---------------- */
function drawPouf(c, sx, baseY, w, anim) {
  const ole = '#3b2a45';
  const cx = sx + w / 2;
  c.save();
  c.translate(cx, baseY);
  const bounce = clamp(anim || 0, 0, 0.28);
  const sq = 1 - bounce * 0.65;
  c.lineJoin = 'round'; c.lineCap = 'round';
  // тень
  c.fillStyle = 'rgba(59,42,69,.18)';
  c.beginPath(); c.ellipse(0, 2, 32, 6, 0, 0, 6.283); c.fill();

  // деревянные ножки
  c.fillStyle = '#b9814f'; c.strokeStyle = ole; c.lineWidth = 2.2;
  rr(c, -24, -7, 10, 7, 3); c.fill(); c.stroke();
  rr(c, 14, -7, 10, 7, 3); c.fill(); c.stroke();

  c.save();
  c.scale(1, sq);
  // мягкое тело пуфика
  rr(c, -28, -28, 56, 24, 10);
  c.fillStyle = '#c9b6ff'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.6; c.stroke();
  // стяжки-прострочка
  c.strokeStyle = 'rgba(59,42,69,.32)'; c.lineWidth = 1.6;
  for (const tx of [-13, 0, 13]) {
    c.beginPath(); c.moveTo(tx, -24); c.lineTo(tx, -8); c.stroke();
  }
  // верхняя подушка
  c.beginPath(); c.ellipse(0, -28, 25, 8.5, 0, 0, 6.283);
  c.fillStyle = '#e9e0ff'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.beginPath(); c.arc(0, -28, 2.5, 0, 6.283);
  c.fillStyle = '#8f7bff'; c.fill(); c.strokeStyle = ole; c.lineWidth = 1.5; c.stroke();

  // бортики-валики по бокам
  rr(c, -35, -34, 14, 23, 7);
  c.fillStyle = '#a992ff'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  rr(c, 21, -34, 14, 23, 7);
  c.fillStyle = '#a992ff'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-31, -30); c.lineTo(-31, -19); c.stroke();
  c.beginPath(); c.moveTo(25, -30); c.lineTo(25, -19); c.stroke();

  // звёздочка на передней стенке
  starPath(c, 0, -15, 5.5, 2.4, 5);
  c.fillStyle = '#ffe066'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 1.5; c.stroke();
  c.restore();

  // искорки при отскоке
  if (bounce > 0.02) {
    c.globalAlpha = Math.min(1, bounce / 0.18);
    c.fillStyle = '#ffe066'; c.strokeStyle = ole; c.lineWidth = 1.4;
    [[-38, -42], [38, -38], [26, -62]].forEach(q => {
      starPath(c, q[0], q[1], 5.2, 2.4, 4); c.fill(); c.stroke();
    });
  }
  c.restore();
}

/* ---------------- РИСОВАНИЕ: СТУЛ-ПРЕПЯТСТВИЕ ---------------- */
function drawChair(c, sx, baseY, w, anim) {
  const ole = '#3b2a45';
  const cx = sx + w / 2;
  c.save();
  c.translate(cx, baseY);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // тень
  c.fillStyle = 'rgba(59,42,69,.16)';
  c.beginPath(); c.ellipse(0, 2, 29, 5.5, 0, 0, 6.283); c.fill();

  // спинка слева
  rr(c, -28, -96, 14, 42, 6);
  c.fillStyle = '#8fe3cf'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.5; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-24, -88); c.lineTo(-18, -88);
  c.moveTo(-24, -78); c.lineTo(-18, -78);
  c.moveTo(-24, -68); c.lineTo(-18, -68);
  c.stroke();

  // ножки
  c.fillStyle = '#58b7a6'; c.strokeStyle = ole; c.lineWidth = 2.4;
  rr(c, -22, -49, 9, 49, 3); c.fill(); c.stroke();
  rr(c, 13, -49, 9, 49, 3); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(-18, -42); c.lineTo(-18, -8); c.stroke();
  c.beginPath(); c.moveTo(17, -42); c.lineTo(17, -8); c.stroke();

  // сиденье (верх на высоте CHAIR_SEAT = 60)
  const jig = clamp(anim || 0, 0, 0.2) * 12;
  rr(c, -29, -CHAIR_SEAT + jig, 58, 14, 6.5);
  c.fillStyle = '#8fe3cf'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.82)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-21, -CHAIR_SEAT + jig + 4.5); c.lineTo(-6, -CHAIR_SEAT + jig + 4.5); c.stroke();
  c.fillStyle = '#ffe066';
  starPath(c, 13, -CHAIR_SEAT + jig + 7, 4.2, 2, 5); c.fill();
  c.strokeStyle = ole; c.lineWidth = 1.2; c.stroke();
  c.restore();
}

/* ---------------- РИСОВАНИЕ: ВАЗА СО СЛАДОСТЯМИ НА СТОЛЕ ---------------- */
function drawVase(c, x, topY, time) {
  const ole = '#3b2a45';
  c.save();
  c.translate(x, topY);
  c.lineJoin = 'round'; c.lineCap = 'round';
  // золотое сияние
  const glow = c.createRadialGradient(0, -26, 2, 0, -26, 44);
  glow.addColorStop(0, 'rgba(255,225,120,.8)');
  glow.addColorStop(1, 'rgba(255,225,120,0)');
  c.fillStyle = glow;
  c.beginPath(); c.arc(0, -26, 44, 0, 6.283); c.fill();
  // тень на столешнице
  c.fillStyle = 'rgba(59,42,69,.18)';
  c.beginPath(); c.ellipse(0, 1, 17, 3.6, 0, 0, 6.283); c.fill();

  // стеклянная ножка
  rr(c, -12, -5, 24, 5, 2.5);
  c.fillStyle = 'rgba(190,235,245,.88)'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2; c.stroke();

  function bodyPath() {
    c.beginPath();
    c.moveTo(-9, -34);
    c.bezierCurveTo(-22, -29, -22, -8, -11, -3);
    c.quadraticCurveTo(0, -1, 11, -3);
    c.bezierCurveTo(22, -8, 22, -29, 9, -34);
    c.closePath();
  }
  bodyPath();
  c.fillStyle = '#eaf9fd'; c.fill();
  // конфетки внутри
  c.save();
  bodyPath(); c.clip();
  const candies = [
    [-9, -10, '#ff8fb8'], [0, -13, '#ffd166'], [9, -9, '#8fe3cf'], [-5, -22, '#b49cff'],
    [6, -21, '#ff9d5c'], [0, -5, '#ff8fb8'], [-10, -22, '#ffd166'], [10, -17, '#b49cff']
  ];
  candies.forEach(q => {
    c.beginPath(); c.arc(q[0], q[1], 4.2, 0, 6.283);
    c.fillStyle = q[2]; c.fill();
    c.strokeStyle = ole; c.lineWidth = 1.3; c.stroke();
    c.beginPath(); c.arc(q[0] - 1.2, q[1] - 1.3, 1.2, 0, 6.283);
    c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
  });
  c.fillStyle = 'rgba(160,230,245,.28)';
  c.fillRect(-24, -40, 48, 42);
  c.restore();
  // контур и стеклянные блики
  bodyPath();
  c.strokeStyle = ole; c.lineWidth = 2.6; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(-13, -27); c.quadraticCurveTo(-16, -16, -12, -8); c.stroke();
  c.beginPath(); c.moveTo(13, -26); c.quadraticCurveTo(15.5, -19, 13, -12); c.stroke();

  // горлышко
  rr(c, -8, -47, 16, 15, 4);
  c.fillStyle = 'rgba(190,235,245,.88)'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  // розовая ленточка и бантик
  rr(c, -9, -38, 18, 5, 2.5);
  c.fillStyle = '#ff8fb8'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = '#ff6f9d';
  c.beginPath(); c.moveTo(7, -35.5); c.lineTo(16, -40.5); c.lineTo(16, -30.5); c.closePath();
  c.fill(); c.stroke();
  // золотая крышечка
  rr(c, -12, -53, 24, 7, 3.5);
  c.fillStyle = '#ffd166'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.2; c.stroke();

  // мерцающие звёздочки
  const tw = 0.5 + 0.5 * Math.sin(time * 4.2);
  c.fillStyle = '#fff7c2'; c.strokeStyle = ole; c.lineWidth = 1.2;
  starPath(c, 20, -45, 4.5 + tw * 1.6, 2, 4); c.fill(); c.stroke();
  starPath(c, -20, -30, 3.6 + tw, 1.6, 4); c.fill(); c.stroke();
  c.restore();
}

/* ---------------- РИСОВАНИЕ: СТОЛ С ВАЗОЙ (СВЕРХУ МОЖНО ЗАБРАТЬСЯ СО СТУЛА) ---------------- */
function drawTable(c, sx, baseY, w, h, time, vaseGot) {
  const ole = '#3b2a45';
  c.save();
  c.translate(sx, baseY);
  c.lineJoin = 'round'; c.lineCap = 'round';
  const W = w;
  // тень
  c.fillStyle = 'rgba(59,42,69,.16)';
  c.beginPath(); c.ellipse(W / 2, 2, 58, 6.5, 0, 0, 6.283); c.fill();

  // задняя перекладина
  c.fillStyle = '#b97b46'; c.strokeStyle = ole; c.lineWidth = 2.4;
  rr(c, 14, -42, W - 28, 9, 3); c.fill(); c.stroke();

  // высокие ножки
  const legTop = -h + 22;
  c.fillStyle = '#c98a51'; c.strokeStyle = ole; c.lineWidth = 2.6;
  rr(c, 12, legTop, 13, -legTop, 4.5); c.fill(); c.stroke();
  rr(c, W - 25, legTop, 13, -legTop, 4.5); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(16.5, legTop + 10); c.lineTo(16.5, -10); c.stroke();
  c.beginPath(); c.moveTo(W - 20.5, legTop + 10); c.lineTo(W - 20.5, -10); c.stroke();

  // свисающая скатерть со складками
  const ay = -h + 19;
  const bottom = -h + 82;
  const segs = 4, sw = (W - 8) / segs;
  c.beginPath();
  c.moveTo(4, ay);
  c.lineTo(W - 4, ay);
  c.lineTo(W - 4, bottom - 11);
  for (let i = 0; i < segs; i++) {
    const x1 = W - 4 - (i + 0.5) * sw;
    const x2 = W - 4 - (i + 1) * sw;
    c.quadraticCurveTo(x1 + sw * 0.12, bottom + 7, x2, bottom - 11);
  }
  c.closePath();
  c.fillStyle = '#ffd0e2'; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.78)'; c.lineWidth = 3.6;
  for (let i = 0; i < segs; i++) {
    const lx = W - 4 - (i + 0.5) * sw;
    c.beginPath(); c.moveTo(lx, ay + 5); c.lineTo(lx, bottom - 16); c.stroke();
  }
  // горошек на скатерти
  c.fillStyle = 'rgba(255,143,184,.75)';
  for (let i = 0; i < 3; i++) {
    const lx = 4 + (i + 1) * sw * 0.5 + sw * 0.5;
    c.beginPath(); c.arc(lx, bottom - 24, 2.6, 0, 6.283); c.fill();
  }

  // столешница
  const tg = c.createLinearGradient(0, -h, 0, -h + 19);
  tg.addColorStop(0, '#eab276'); tg.addColorStop(1, '#d59556');
  rr(c, 0, -h, W, 19, 8);
  c.fillStyle = tg; c.fill();
  c.strokeStyle = ole; c.lineWidth = 2.8; c.stroke();
  rr(c, 0, -h + 14, W, 5, 2.5);
  c.fillStyle = 'rgba(120,70,30,.28)'; c.fill();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(12, -h + 5.5); c.lineTo(46, -h + 5.5); c.stroke();

  // маленькое блюдце с печенькой слева (декор)
  c.fillStyle = '#fff'; c.strokeStyle = ole; c.lineWidth = 1.6;
  c.beginPath(); c.ellipse(24, -h + 1.5, 11, 3, 0, 0, 6.283); c.fill(); c.stroke();
  c.beginPath(); c.arc(24, -h - 2.5, 6, 0, 6.283);
  c.fillStyle = '#f2c078'; c.fill(); c.strokeStyle = ole; c.lineWidth = 1.8; c.stroke();
  c.fillStyle = '#8a5a2b';
  [[21.5, -4], [26, -3.5], [24, -0.5]].forEach(q => { c.beginPath(); c.arc(q[0], -h + q[1], 1.1, 0, 6.283); c.fill(); });

  // ваза со сладостями (бонус за маршрут стул → стол)
  if (!vaseGot) drawVase(c, W * 0.68, -h, time);

  // маленький предупреждающий значок на скатерти: снизу не запрыгнуть
  c.save();
  c.translate(W - 20, -h + 52);
  c.fillStyle = '#fff'; c.strokeStyle = ole; c.lineWidth = 1.8;
  c.beginPath(); c.arc(0, 0, 8.5, 0, 6.283); c.fill(); c.stroke();
  c.fillStyle = '#e0486f';
  c.font = '900 13px Nunito, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('!', 0, 0.5);
  c.restore();

  c.restore();
}

/* ---------------- РИСОВАНИЕ: ПРЕДМЕТ НА ПЛАТФОРМЕ ---------------- */
function drawProp(c, p, cam, time) {
  const sx = p.x - cam;
  if (sx + p.w < -70 || sx > VIEW_W + 70) return;
  if (p.kind === 'cupcake') { if (!p.hit) drawCupcakeBonus(c, sx, p.y, p.w, p.h, p.wob + time * 2.4); }
  else if (p.kind === 'peel') { if (!p.hit) drawBanana(c, sx, p.y, p.w, p.wob + time); }
  else if (p.kind === 'pouf') drawPouf(c, sx, p.y, p.w, p.anim);
  else if (p.kind === 'chair') drawChair(c, sx, p.y, p.w, p.anim);
  else if (p.kind === 'table') drawTable(c, sx, p.y, p.w, p.h, time, !!p.vaseGot);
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
  cat: { x: START_X, y: START_PLAT_Y, vy: 0, grounded: true, platform: null, prop: null, phase: 0, coyote: 0 },
  speed: BASE_SPEED, jumpV: BASE_JUMP, magnet: 30, luck: 1, stage: STAGES[0],
  platforms: [], sweets: [], props: [], particles: [], texts: [],
  lastPlat: null, lastSafe: null,
  dist: 0, runSweets: 0, lives: LIVES_MAX, invuln: 0, shake: 0, jumpBuffer: 0,
  buffX2: 0, slip: 0, poufBoost: false, rescue: null,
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

/* Параметры прыжка со стула на стол: зазор, при котором стол перелетается при любой скорости */
function tablePairInfo() {
  const delta = TABLE_H - CHAIR_SEAT;
  const disc = game.jumpV * game.jumpV - 2 * GRAV * delta;
  const tTop = disc > 0 ? (game.jumpV - Math.sqrt(disc)) / GRAV : 0.25;
  return { gap: Math.round(game.speed * tTop + 18), tTop };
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
  const x = prev.x + prev.w + gap;

  // Стол в паре со стулом — редкая широкая платформа-бонус
  const wantTable = d > 150 && Math.random() < 0.12 + 0.06 * diff;
  const pairInfo = tablePairInfo();
  let width = rand(300 - 100 * diff, 370 - 100 * diff);
  if (wantTable) width = 444 + pairInfo.gap + rand(0, 26);

  let style = (Math.random() * ICINGS.length) | 0;
  if (style === prev.style) style = (style + 1 + ((Math.random() * (ICINGS.length - 1)) | 0)) % ICINGS.length;
  const p = makePlatform(x, width, newY, { style });
  game.platforms.push(p);
  game.lastPlat = p;

  // Предметы на платформе: стол в паре со стулом, стул-препятствие, пуфик-трамплин, кексик ×2, банановая кожура
  const propsOn = [];
  function putProp(kind, px, w, h) {
    const pr = addProp(kind, px, newY, w, h);
    pr.parentPlat = p;
    propsOn.push({ kind, x: px, w, cx: px + w / 2, half: w / 2 });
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
  if (wantTable) {
    const chairX = x + 72;
    const tableX = chairX + CHAIR_W + pairInfo.gap;
    putProp('chair', chairX, CHAIR_W, CHAIR_SEAT);
    tableProp = putProp('table', tableX, TABLE_W, TABLE_H);
    tableProp.vaseGot = false;
  }

  if (!tableProp) {
    // Одиночный стул-препятствие: на него можно запрыгнуть или перепрыгнуть, споткнувшись — минус лапка
    if (d > 40 && propsOn.length < 2 && Math.random() < 0.24 + 0.05 * diff) {
      const cxMin = x + 84, cxMax = x + width - 100 - CHAIR_W;
      if (cxMax >= cxMin) {
        const cx = rand(cxMin, cxMax);
        if (isFree(cx + CHAIR_W / 2, CHAIR_W / 2, 58)) putProp('chair', cx, CHAIR_W, CHAIR_SEAT);
      }
    }
    // Пуфик-трамплин: «буп!» и подбрасывает котика; место подбираем так, чтобы после отскока приземлиться на эту же платформу
    if (d > 35 && propsOn.length < 2 && Math.random() < 0.28) {
      const poufAirT = (POUF_BOUNCE_V + Math.sqrt(POUF_BOUNCE_V * POUF_BOUNCE_V + 2 * GRAV * POUF_H)) / GRAV;
      const poufDist = game.speed * poufAirT * POUF_AIR_K;
      const pxMin = x + 74;
      const pxMax = Math.min(x + width - 78 - POUF_W, x + width - 68 - poufDist);
      if (pxMax >= pxMin) {
        const px = rand(pxMin, pxMax);
        if (isFree(px + POUF_W / 2, POUF_W / 2, 54)) putProp('pouf', px, POUF_W, POUF_H);
      }
    }
    // Кексик-бонус ×2 сладостей — пореже
    let cupcakeProp = null;
    if (d > 55 && propsOn.length < 2 && Math.random() < 0.15 + 0.08 * diff) {
      const bx = randPos(72, 72, CUP_W);
      if (isFree(bx + CUP_W / 2, CUP_W / 2, 58)) cupcakeProp = putProp('cupcake', bx, CUP_W, CUP_H);
    }
    // Банановая кожура: на ней котик подскальзывается (не у самого края, чтобы успеть выровняться)
    if (d > 45 && propsOn.length < 2 && Math.random() < 0.24 + 0.10 * diff) {
      const bx = randPos(74, 132, PEEL_W);
      if (isFree(bx + PEEL_W / 2, PEEL_W / 2, 62)) putProp('peel', bx, PEEL_W, PEEL_H);
    }
    // пончик-приз над кексиком
    if (cupcakeProp) {
      addSweet(cupcakeProp.x + CUP_W / 2, newY - 92, 'donut');
    }
  }

  // сладости на платформе (не внутри мебели)
  const count = width > 315 ? 3 : 2;
  const startX = x + rand(46, 72);
  const step = Math.min(52, Math.max(30, (width - 95) / Math.max(1, count - 1)));
  for (let i = 0; i < count; i++) {
    const sx = startX + i * step;
    let blocked = false;
    for (const q of propsOn) {
      if (sx > q.x - 26 && sx < q.x + q.w + 26) { blocked = true; break; }
    }
    if (!blocked) addSweet(sx, newY - 34, pickSweetType());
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
  // Без ника не начинаем — сначала пусть игрок представится для рейтинга
  if (!profile.nick || nameProblem(profile.nick)) {
    openMenu('home');
    openNameModal('nick-first', null, { thenPlay: true });
    return;
  }
  if (!profile.cats.some(c => c.id === profile.activeCat)) profile.activeCat = profile.cats[0].id;
  const st = effectiveStats();
  closeNameModal();
  game.state = 'playing';
  game.cameraX = 0;
  game.platforms = []; game.sweets = []; game.props = []; game.particles = []; game.texts = [];
  game.speed = st.speed; game.jumpV = st.jumpV; game.magnet = st.magnet; game.luck = st.luck;
  game.stage = stageOf(st.level);
  game.dist = 0; game.runSweets = 0; game.lives = LIVES_MAX; game.invuln = 0; game.shake = 0; game.jumpBuffer = 0;
  game.buffX2 = 0; game.slip = 0; game.poufBoost = false; game.rescue = null;
  game.xpGain = 0; game.levelBefore = st.level; game.runActive = true;

  const first = makePlatform(-140, 620, START_PLAT_Y, { style: 0 });
  game.platforms.push(first);
  game.lastPlat = first;
  game.lastSafe = first;
  const cat = game.cat;
  cat.x = START_X; cat.y = START_PLAT_Y; cat.vy = 0; cat.grounded = true;
  cat.platform = first; cat.prop = null; cat.coyote = 0; cat.phase = 0;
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
  if (game.state !== 'playing' || game.rescue) return;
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
    c.prop = null;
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

/* Ваза со сладостями на столе: бонус за маршрут стул → стол */
function collectVase(c, p) {
  p.vaseGot = true;
  const x2 = game.buffX2 > 0;
  const gain = Math.max(1, Math.round(VASE_SWEETS * game.luck * (x2 ? 2 : 1)));
  game.runSweets += gain;
  profile.sweets += gain;
  saveProfile();
  updateWallet();
  updateHud();
  sfxBuff();
  const vx = p.x + p.w * 0.68, vy = p.y - p.h - 26;
  addText(vx, vy - 34, t('fx.bonus'), '#b46700');
  addText(c.x, c.y - 100, '+' + gain, '#e08a00');
  addSparkBurst(vx, vy, '#ffd166', 16, 270);
  addEmojiBurst(vx, vy, ['🍬', '🍭', '🍩', '✨', '🍬'], 9);
}

/* Пуфик-трамплин: «буп!» и подбрасывает котика с сохранением горизонтальной скорости */
function bounceOnPouf(c, p) {
  const top = p.y - p.h;
  c.y = Math.min(c.y, top);
  c.vy = -POUF_BOUNCE_V;
  c.grounded = false;
  c.platform = null;
  c.prop = null;
  c.coyote = 0;
  game.jumpBuffer = 0;
  game.poufBoost = true;
  p.cool = 1.2;
  p.anim = 0.28;
  sfxSpring();
  spawnDust(c.x, c.y, 5);
  addText(c.x, c.y - 62, t('fx.boing'), '#2aa79b');
  game.particles.push({ kind: 'star', x: c.x, y: c.y, vx: 0, vy: -50, g: 0, life: 0.35, max: 0.35, size: 7, color: '#ffe066', rot: 0, vr: 5 });
}

/* Урон только от препятствий (стул/стол); падения спасают облака */
function hurt(reason) {
  if (game.state !== 'playing' || game.invuln > 0) return;
  game.lives--;
  game.shake = 0.34;
  const c = game.cat;
  addSparkBurst(c.x, c.y - 24, '#ff7fa8', 10, 240);
  sfxCrash(); sfxHurt();
  if (reason === 'table') addEmojiBurst(c.x + 18, c.y - 48, ['🍽️', '💥', '😿'], 5);
  else addEmojiBurst(c.x, c.y - 48, ['🪑', '💥', '😿'], 5);
  addText(c.x, c.y - 88, '−1 🐾', '#e0486f');
  game.invuln = 2.0;
  game.jumpBuffer = 0;
  game.slip = 0;
  game.poufBoost = false;
  updateHud();
  if (game.lives <= 0) endRun();
}

/* ---------------- ОБЛАКА ИЗ САХАРНОЙ ВАТЫ ---------------- */
function pickRescueTarget(fromX) {
  for (const p of game.platforms) {
    if (p.x + p.w > fromX + 30) return p;
  }
  return game.lastPlat || game.platforms[game.platforms.length - 1];
}
function rescueLandingX(target) {
  let x = target.x + 38;
  let nearest = null;
  for (const p of game.props) {
    if (p.parentPlat === target && p.x >= target.x - 2) {
      if (!nearest || p.x < nearest.x) nearest = p;
    }
  }
  if (nearest) x = Math.min(x, nearest.x - 58);
  return clamp(x, target.x + 24, target.x + Math.max(24, target.w - 40));
}
function beginRescue() {
  if (game.rescue) return;
  const c = game.cat;
  const target = pickRescueTarget(c.x) || game.lastSafe || game.platforms[0];
  game.rescue = {
    phase: 'fall', t: 0, y0: c.y, x0: c.x,
    target, targetX: rescueLandingX(target), rot: 0
  };
  c.vy = 0; c.grounded = false; c.platform = null; c.prop = null; c.coyote = 0;
  game.jumpBuffer = 0; game.slip = 0; game.poufBoost = false;
}
function updateRescue(dt) {
  const c = game.cat, r = game.rescue;
  if (!r) return;
  r.t += dt;
  c.vy = 0;
  if (r.phase === 'fall') {
    const u = clamp(r.t / RESCUE_FALL, 0, 1);
    c.x = r.x0;
    c.y = r.y0 + (CLOUD_Y - r.y0) * (u * u);
    r.rot = -0.28 * Math.sin(Math.PI * u);
    if (u >= 1) {
      r.phase = 'rest'; r.t = 0;
      addText(c.x, CLOUD_Y - 88, t('fx.cloud'), '#2a8f9d');
      addSparkBurst(c.x, CLOUD_Y + 4, '#ffb7d3', 12, 190);
      sfxCloud();
    }
  } else if (r.phase === 'rest') {
    c.x = r.x0;
    c.y = CLOUD_Y + Math.sin(game.time * 4.2) * 2;
    r.rot = Math.sin(game.time * 2.4) * 0.09;
    if (r.t >= RESCUE_REST) {
      r.phase = 'lift'; r.t = 0; r.x0 = c.x; r.y0 = c.y;
      r.targetX = rescueLandingX(r.target);
    }
  } else {
    const u = clamp(r.t / RESCUE_LIFT, 0, 1);
    const e = u * u * (3 - 2 * u);
    c.x = r.x0 + (r.targetX - r.x0) * e;
    c.y = r.y0 + (r.target.y - r.y0) * e - Math.sin(Math.PI * e) * 26;
    r.rot = 0.15 * Math.sin(Math.PI * e);
    if (u >= 1) {
      c.x = r.targetX; c.y = r.target.y; c.vy = 0; c.grounded = true;
      c.platform = r.target; c.prop = null; c.coyote = 0;
      game.lastSafe = r.target;
      game.rescue = null; game.poufBoost = false; game.jumpBuffer = 0;
      game.invuln = Math.max(game.invuln, 1.2);
      spawnDust(c.x, c.y, 6);
      sfxLand();
    }
  }
  game.cameraX = c.x - 260;
  game.dist = Math.max(game.dist, Math.floor((c.x - START_X) / PX_PER_M));
  generateAhead();
}

function endRun() {
  game.state = 'over';
  game.runActive = false;
  game.jumpBuffer = 0;
  game.rescue = null;
  game.poufBoost = false;
  const xpGain = Math.floor(game.dist / 3) + game.runSweets * 2;
  game.xpGain = xpGain;
  profile.xp += xpGain;
  const newLevel = levelInfo(profile.xp).level;
  const leveledUp = newLevel > game.levelBefore;
  const isRecord = game.dist > profile.best;
  if (isRecord) profile.best = game.dist;
  if (game.runSweets > profile.bestSweets) profile.bestSweets = game.runSweets;
  recordScore();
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
  for (const p of game.props) {
    if (p.cool > 0) p.cool = Math.max(0, p.cool - dt);
    if (p.anim > 0) p.anim = Math.max(0, p.anim - dt);
  }

  // Спасение облаком из сахарной ваты: котик лежит, отдыхает и возвращается на платформу
  if (game.rescue) {
    updateRescue(dt);
    updateFx(dt);
    pruneWorld();
    updateHud();
    return;
  }

  const prevX = c.x, prevY = c.y;
  let slipK = 1;
  if (game.slip > 0) slipK = 0.5 + 0.5 * (1 - clamp(game.slip / 0.35, 0, 1));
  const airK = game.poufBoost ? POUF_AIR_K : 1;
  c.x += game.speed * slipK * airK * dt;
  c.phase += dt * (9 + game.speed / 50) * slipK * airK;

  if (!c.grounded) {
    c.vy += GRAV * dt;
    c.y += c.vy * dt;
    c.coyote = Math.max(0, c.coyote - dt);
  } else if (c.prop) {
    // котик стоит на стуле или на столе
    const pr = c.prop;
    const top = pr.y - pr.h;
    if (c.x > pr.x + pr.w) {
      // без прыжка сам сходит/спрыгивает с края (со стула — лёгким подскоком)
      c.grounded = false;
      c.vy = pr.kind === 'chair' ? -165 : 0;
      c.prop = null;
      c.coyote = 0.09;
    } else {
      c.y = top; c.vy = 0;
      if (pr.parentPlat) game.lastSafe = pr.parentPlat;
    }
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

  let needRescue = false;
  if (!c.grounded) {
    // 1) приземление сверху на стул или стол (вершина — безопасная поверхность)
    for (const p of game.props) {
      if (p.hit || (p.kind !== 'chair' && p.kind !== 'table')) continue;
      const top = p.y - p.h;
      const left = p.x + 2, right = p.x + p.w - 2;
      if (c.x >= left && c.x <= right && c.vy >= 0 && prevY <= top + 0.5 && c.y >= top) {
        c.y = top; c.vy = 0; c.grounded = true; c.prop = p; c.platform = null; c.coyote = 0;
        game.poufBoost = false;
        p.anim = 0.16;
        if (p.parentPlat) game.lastSafe = p.parentPlat;
        if (game.jumpBuffer > 0 && game.slip <= SLIP_JUMP_AT) { doJump(); }
        else { spawnDust(c.x, c.y, 5); sfxLand(); }
        break;
      }
    }
    // 2) платформы: приземление сверху; боковой удар = падение в облака без потери HP
    if (!c.grounded) {
      for (const plat of game.platforms) {
        if (c.x >= plat.x && c.x <= plat.x + plat.w && c.vy >= 0 && prevY <= plat.y + 0.5 && c.y >= plat.y) {
          c.y = plat.y; c.vy = 0; c.grounded = true; c.platform = plat; c.prop = null; c.coyote = 0;
          game.lastSafe = plat; game.poufBoost = false;
          if (game.jumpBuffer > 0 && game.slip <= SLIP_JUMP_AT) { doJump(); }
          else { spawnDust(c.x, c.y, 5); sfxLand(); }
          break;
        }
        if (prevX + CAT_HALF <= plat.x + 2 && c.x + CAT_HALF > plat.x &&
            c.y > plat.y + 9 && c.y - 38 < plat.y + PLAT_H - 6) {
          needRescue = true;
          break;
        }
      }
    }
    if (!needRescue && !c.grounded && c.y > CLOUD_Y - 42) needRescue = true;
  } else if (c.platform) {
    game.lastSafe = c.platform;
  }

  if (needRescue) {
    beginRescue();
    updateFx(dt);
    updateHud();
    return;
  }
  if (game.state !== 'playing') return;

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

  // предметы на платформах: кексик ×2, кожура, пуфик, стул, стол
  for (const p of game.props) {
    if (p.kind === 'cupcake') {
      if (p.hit) continue;
      const top = p.y - p.h;
      if (c.x + CAT_HALF > p.x - 4 && c.x - CAT_HALF < p.x + p.w + 4 && c.y > top - 8 && c.y - 38 < p.y + 6) {
        p.hit = true;
        activateBuff(c, p);
      }
    } else if (p.kind === 'peel') {
      if (p.hit) continue;
      if (c.grounded && c.platform && Math.abs(c.y - p.y) < 2 && game.slip <= 0.25 &&
          c.x + CAT_HALF > p.x + 3 && c.x - CAT_HALF < p.x + p.w - 3) {
        p.hit = true;
        triggerSlip(c, p);
      }
    } else if (p.kind === 'pouf') {
      const top = p.y - p.h;
      if (p.cool <= 0 && c.vy >= -40 && c.x + CAT_HALF > p.x + 5 && c.x - CAT_HALF < p.x + p.w - 5 &&
          c.y > top - 10 && c.y - 34 < p.y + 2) {
        bounceOnPouf(c, p);
      }
    } else if (p.kind === 'chair') {
      if (p.hit) continue;
      const top = p.y - p.h;
      // если котик не запрыгнул на стул и врезался в него сбоку — минус лапка
      if (c.y > top + 6 && c.x + CAT_HALF > p.x + 5 && c.x < p.x + p.w - 6) {
        p.hit = true;
        if (game.invuln <= 0) {
          hurt('chair');
          if (game.state !== 'playing') return;
        }
      }
    } else if (p.kind === 'table') {
      const top = p.y - p.h;
      // ваза со сладостями на столешнице
      if (!p.vaseGot) {
        const vx = p.x + p.w * 0.68;
        if (Math.abs(c.x - vx) < 28 && c.y <= top + 6 && c.y > top - 76) collectVase(c, p);
      }
      // с земли/сбоку в стол не влезть — минус лапка; сверху на столешницу можно приземлиться со стула
      if (!p.hit && c.y > top + 6 && c.x + CAT_HALF > p.x + 8 && c.x < p.x + p.w - 6) {
        p.hit = true;
        if (game.invuln <= 0) {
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

/* ---------------- ОБЛАКО ИЗ САХАРНОЙ ВАТЫ (СПАСЕНИЕ) ---------------- */
function drawCottonCloud(c, sx, footY, time, front) {
  const ole = '#3b2a45';
  c.save();
  c.translate(sx, footY);
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (!front) {
    c.translate(0, Math.sin(time * 2.2) * 2);
    const blobs = [
      [-58, 18, 24, '#ffc2df'], [-32, 6, 27, '#c9f0f5'], [-4, 0, 30, '#ffe0ee'],
      [24, 5, 27, '#c9f0f5'], [52, 17, 25, '#ffc2df'], [-26, 26, 30, '#ffd6e8'],
      [10, 27, 32, '#ffd6e8'], [40, 28, 27, '#d4f3f7'], [0, 18, 28, '#fff4f9']
    ];
    // тёмная подложка-контур
    c.fillStyle = ole;
    for (const b of blobs) { c.beginPath(); c.arc(b[0], b[1] + 2, b[2] + 2.6, 0, 6.283); c.fill(); }
    // пастельные комочки сахарной ваты
    for (const b of blobs) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 6.283); c.fillStyle = b[3]; c.fill(); }
    // блики-завитки
    c.strokeStyle = 'rgba(255,255,255,.72)'; c.lineWidth = 3;
    c.beginPath(); c.arc(-32, 2, 12, Math.PI * 0.95, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(26, 2, 12, Math.PI * 1.1, Math.PI * 1.8); c.stroke();
    c.beginPath(); c.arc(0, 14, 11, Math.PI * 0.2, Math.PI * 0.85); c.stroke();
    // посыпка на облаке
    const cols = ['#ff8fb8', '#ffd166', '#8fe3cf', '#b49cff', '#ff9d5c'];
    [[-46, 24], [-22, 36], [26, 38], [48, 24], [-4, 30], [16, 22], [-34, 16]].forEach((q, i) => {
      c.save(); c.translate(q[0], q[1]); c.rotate(i * 0.7 + 0.3);
      c.fillStyle = cols[i % cols.length]; rr(c, -4.5, -1.8, 9, 3.6, 1.8); c.fill();
      c.restore();
    });
  } else {
    // пушинки перед лапками, чтобы котик уютно лежал в облаке
    const puffs = [[-25, 2, 13, '#ffd6e8'], [25, 3, 13, '#ffd6e8'], [-7, 7, 11, '#fff4f9'], [10, 8, 11, '#ffe0ee']];
    c.fillStyle = ole;
    for (const b of puffs) { c.beginPath(); c.arc(b[0], b[1] + 2, b[2] + 2.2, 0, 6.283); c.fill(); }
    for (const b of puffs) { c.beginPath(); c.arc(b[0], b[1], b[2], 0, 6.283); c.fillStyle = b[3]; c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.4;
    c.beginPath(); c.arc(-25, 0, 6, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
    c.beginPath(); c.arc(8, 5, 5, Math.PI * 1.05, Math.PI * 1.7); c.stroke();
  }
  c.restore();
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
  const cat = game.cat;
  const resc = game.rescue;
  const cloudY = CLOUD_Y;
  if (resc) drawCottonCloud(c, cat.x - cam, cloudY, game.time, false);
  // котик
  const skin = SKINS[activeSkinId()] || SKINS.grey;
  const st = game.stage || STAGES[0];
  let alpha = 1;
  if (game.invuln > 0 && Math.floor(game.invuln * 14) % 2 === 0) alpha = 0.4;
  const slipping = game.slip > 0 && !resc;
  c.save();
  c.globalAlpha = alpha;
  if (resc) {
    drawCat(c, cat.x - cam, cat.y, st.scale, skin, {
      t: game.time, phase: cat.phase, running: false, airborne: false, accessory: st.acc, shadow: false,
      rot: resc.rot || 0, sleepy: resc.phase === 'rest', squashY: resc.phase === 'rest' ? 0.95 : 1
    });
  } else {
    drawCat(c, cat.x - cam, cat.y, st.scale, skin, {
      t: game.time, phase: cat.phase, running: cat.grounded, airborne: !cat.grounded, vy: cat.vy, accessory: st.acc, shadow: true,
      rot: slipping ? Math.sin(game.time * 22) * 0.22 * clamp(game.slip / 0.3, 0, 1) : 0,
      slip: game.slip
    });
  }
  c.restore();
  if (resc) drawCottonCloud(c, cat.x - cam, cloudY, game.time, true);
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
    livesEl.innerHTML = Array.from({ length: LIVES_MAX }, () => '<span class="life" aria-label="лапка">🐾</span>').join('');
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
          '<button type="button" class="pill pill-btn" data-act="edit-nick" title="' + esc(t('board.changeNick')) + '">👤 ' + esc(profile.nick) + ' ✏️</button>' +
          '<span class="pill">' + esc(cat.name) + ' · ' + t('stages.' + stage.key) + '</span>' +
          '<span class="pill gold">🏆 ' + t('home.best') + ': ' + profile.best + ' ' + t('mShort') + '</span>' +
        '</div>' +
        '<div class="controls-box">' +
          '<div class="row"><b>' + t('home.controlsTitle') + '</b></div>' +
          '<div class="row"><b>' + t('home.controlJump') + '</b><span>' + t('home.controlJumpKeys') + '</span></div>' +
          '<div class="row"><b>' + t('home.controlPause') + '</b><span>' + t('home.controlPauseKeys') + '</span></div>' +
        '</div>' +
        '<div class="tips">' +
          '<span>' + t('home.tipPets') + '</span>' +
          '<span>' + t('home.tipCupcake') + '</span>' +
          '<span>' + t('home.tipFurniture') + '</span>' +
          '<span>' + t('home.tipPouf') + '</span>' +
          '<span>' + t('home.tipCloud') + '</span>' +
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
      name = t('up.speedName'); desc = t('up.speedDesc'); icoCls = 'speed';
      nowStr = t('up.kmh', { v: curStats.kmh.toFixed(1) });
      nextStr = t('up.kmh', { v: nextStats.kmh.toFixed(1) });
    } else if (def.id === 'sweet') {
      name = t('up.sweetName'); desc = t('up.sweetDesc'); icoCls = 'sweet';
      nowStr = t('up.mult', { v: curStats.sweetMul.toFixed(2) });
      nextStr = t('up.mult', { v: nextStats.sweetMul.toFixed(2) });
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

/* ---------------- РЕЙТИНГ (локальный топ-10) ---------------- */
function boardHTML() {
  const top = bestByPlayer(10);
  const mine = (profile.board || []).filter(e => e.n === profile.nick);
  const myBest = mine.reduce((m, e) => Math.max(m, e.d), 0);
  const myRuns = mine.length;
  let html = '' +
    '<div class="section-head"><h2>' + t('board.title') + '</h2><p class="sub">' + t('board.sub') + '</p></div>' +
    '<div class="board-me">' +
      '<div class="board-me-ico">👤</div>' +
      '<div class="board-me-main">' +
        '<div class="board-me-nick">' + esc(profile.nick) + '</div>' +
        '<div class="board-me-stats">' +
          '<div class="board-stat"><span>' + t('board.best') + '</span><b>' + (myRuns ? myBest + ' ' + t('mShort') : t('board.noBest')) + '</b></div>' +
          '<div class="board-stat"><span>' + t('board.runs') + '</span><b>' + myRuns + '</b></div>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="btn btn-sm btn-alt" data-act="edit-nick">✏️ ' + t('board.changeNick') + '</button>' +
    '</div>';

  if (!top.length) {
    html += '<div class="board-empty"><div class="board-empty-ico">🏆</div><p>' + t('board.empty') + '</p></div>';
    return html;
  }
  const medals = ['🥇', '🥈', '🥉'];
  html += '<div class="board-list">';
  top.forEach((e, i) => {
    const you = e.n === profile.nick;
    html += '' +
      '<div class="board-row' + (you ? ' you' : '') + '">' +
        '<div class="board-rank">' + (i < 3 ? '<span class="medal">' + medals[i] + '</span>' : (i + 1)) + '</div>' +
        '<div class="board-nick">' + esc(e.n) + (you ? '<span class="board-you">' + t('board.you') + '</span>' : '') + '</div>' +
        '<div class="board-dist">' + e.d + ' <small>' + t('mShort') + '</small></div>' +
      '</div>';
  });
  html += '</div>';
  return html;
}

/* renderMenu(true) — сохранить прокрутку и фокус (после покупки улучшения, переименования и т. п.) */
function renderMenu(keepView) {
  const panel = $('panel');
  const prevScroll = panel.scrollTop;
  const active = document.activeElement;
  let focusSel = null;
  if (keepView && active && active !== panel && panel.contains(active)) {
    if (active.dataset && active.dataset.act) {
      focusSel = '[data-act="' + active.dataset.act + '"]';
      if (active.dataset.up) focusSel += '[data-up="' + active.dataset.up + '"]';
      else if (active.dataset.cat) focusSel += '[data-cat="' + active.dataset.cat + '"]';
      else if (active.dataset.skin) focusSel += '[data-skin="' + active.dataset.skin + '"]';
    }
  }
  renderStatic();
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === currentTab));
  if (currentTab === 'upgrades') panel.innerHTML = upgradesHTML();
  else if (currentTab === 'pets') panel.innerHTML = petsHTML();
  else if (currentTab === 'skins') panel.innerHTML = skinsHTML();
  else if (currentTab === 'board') panel.innerHTML = boardHTML();
  else panel.innerHTML = homeHTML();
  panel.scrollTop = keepView ? prevScroll : 0;
  if (focusSel) {
    const el = panel.querySelector(focusSel);
    if (el && !el.disabled) {
      try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { /* ignore */ } }
    }
  }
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
  closeNameModal(true);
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

/* ---------------- МОДАЛКА ИМЕНИ КОТЁНКА / НИКА ---------------- */
let nameModal = null; // { mode: 'adopt' | 'rename' | 'nick-first' | 'nick-edit', catId }
let pendingPlay = false;

function setNameError(key) {
  const box = $('nameErr'), inp = $('nameInput');
  if (!box || !inp) return;
  if (!key) {
    box.classList.add('hidden');
    box.textContent = '';
    inp.classList.remove('invalid');
    inp.removeAttribute('aria-invalid');
    return;
  }
  box.textContent = t(key);
  box.classList.remove('hidden');
  inp.classList.add('invalid');
  inp.setAttribute('aria-invalid', 'true');
}

function closeNameModal(force) {
  // Первый визит: без ника модалку не закрыть (ни Esc, ни кликом мимо, ни «Отменой»)
  if (nameModal && nameModal.mode === 'nick-first' && !force) return false;
  nameModal = null;
  pendingPlay = false;
  setNameError(null);
  $('ovName').classList.add('hidden');
  blurActive();
  return true;
}

function openNameModal(mode, catId, opts) {
  opts = opts || {};
  const isAdopt = mode === 'adopt';
  const isNickFirst = mode === 'nick-first';
  const isNickEdit = mode === 'nick-edit';
  const isNick = isNickFirst || isNickEdit;
  const inp = $('nameInput');
  nameModal = { mode, catId: catId || null };
  if (isNickFirst) pendingPlay = !!opts.thenPlay;

  $('nameEmoji').textContent = isAdopt ? '🐱' : (isNickFirst ? '😺' : '✏️');
  if (isAdopt) {
    $('nameTitle').textContent = t('pets.nameTitle');
    $('nameSub').textContent = t('pets.nameSub', { cost: adoptCost() });
    $('nameOkBtn').textContent = t('pets.adoptConfirm');
    inp.value = '';
    inp.placeholder = randomCatName(profile.lang);
  } else if (isNickFirst) {
    $('nameTitle').textContent = t('name.nickTitle');
    $('nameSub').textContent = t('name.nickSub');
    $('nameOkBtn').textContent = t('name.nickOk');
    inp.value = '';
    inp.placeholder = t('name.nickPlaceholder');
  } else if (isNickEdit) {
    $('nameTitle').textContent = t('name.nickEditTitle');
    $('nameSub').textContent = t('name.nickEditSub');
    $('nameOkBtn').textContent = t('name.nickEditOk');
    inp.value = profile.nick || '';
    inp.placeholder = t('name.nickPlaceholder');
  } else {
    const cat = profile.cats.find(c => c.id === catId);
    $('nameTitle').textContent = t('pets.renameTitle');
    $('nameSub').textContent = t('pets.renameSub');
    $('nameOkBtn').textContent = t('pets.renameSave');
    inp.value = cat ? cat.name : '';
    inp.placeholder = randomCatName(profile.lang);
  }
  $('nameCancelBtn').textContent = t('common.cancel');
  $('nameCancelBtn').classList.toggle('hidden', isNickFirst);
  inp.maxLength = CAT_NAME_MAX;
  setNameError(null);
  $('ovName').classList.remove('hidden');
  setTimeout(() => { try { inp.focus(); inp.select(); } catch (e) { /* ignore */ } }, 30);
}

function submitNameModal() {
  if (!nameModal) return;
  const mode = nameModal.mode;
  const inp = $('nameInput');
  const raw = inp.value;

  // Ник игрока (первый визит или смена)
  if (mode === 'nick-first' || mode === 'nick-edit') {
    const res = validateName(raw);
    if (!res.ok) { setNameError(res.key); try { inp.focus(); } catch (e) { /* ignore */ } return; }
    profile.nick = res.value;
    saveProfile();
    const goPlay = mode === 'nick-first' && pendingPlay;
    closeNameModal(true);
    if (mode === 'nick-first') {
      if (goPlay) { ensureAudio(); startRun(); }
      else { sfxClick(); renderMenu(); }
    } else {
      sfxClick();
      renderMenu(true);
    }
    return;
  }

  // Завести котёнка (пустое поле = случайное имя)
  if (mode === 'adopt') {
    const res = validateName(raw, { allowEmpty: true });
    if (!res.ok) { setNameError(res.key); try { inp.focus(); } catch (e) { /* ignore */ } return; }
    const cost = adoptCost();
    if (profile.sweets < cost) { closeNameModal(true); renderMenu(true); return; }
    profile.sweets -= cost;
    const id = 'cat-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const skin = SKIN_ORDER[(Math.random() * SKIN_ORDER.length) | 0];
    const cat = makeCat({
      id,
      name: res.value || randomCatName(profile.lang),
      skin,
      trait: rollTrait()
    }, profile.lang);
    profile.cats.push(cat);
    profile.activeCat = cat.id;
    saveProfile();
    closeNameModal(true);
    sfxLevelUp();
    updateWallet();
    renderMenu(true);
    return;
  }

  // Переименовать котёнка
  const res = validateName(raw);
  if (!res.ok) { setNameError(res.key); try { inp.focus(); } catch (e) { /* ignore */ } return; }
  const cat = profile.cats.find(c => c.id === nameModal.catId);
  if (cat) {
    cat.name = res.value;
    saveProfile();
  }
  closeNameModal(true);
  sfxClick();
  renderMenu(true);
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
    renderMenu(true);
  } else if (act === 'edit-nick') {
    sfxClick();
    openNameModal('nick-edit');
  } else if (act === 'adopt-open') {
    if (profile.sweets < adoptCost()) return;
    sfxClick();
    openNameModal('adopt', null);
  } else if (act === 'select-cat') {
    const id = btn.dataset.cat;
    if (profile.cats.some(c => c.id === id)) {
      profile.activeCat = id;
      saveProfile();
      sfxClick();
      renderMenu(true);
    }
  } else if (act === 'rename-cat') {
    const id = btn.dataset.cat;
    if (profile.cats.some(c => c.id === id)) { sfxClick(); openNameModal('rename', id); }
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
      renderMenu(true);
    }
  }
});

$('nameInput').addEventListener('input', () => {
  const box = $('nameErr');
  if (box && !box.classList.contains('hidden')) setNameError(null);
});
$('nameForm').addEventListener('submit', e => {
  e.preventDefault();
  submitNameModal();
});
$('nameCancelBtn').addEventListener('click', () => {
  if (nameModal && nameModal.mode === 'nick-first') return;
  sfxClick(); closeNameModal();
});
$('ovName').addEventListener('click', e => {
  if (e.target !== $('ovName')) return;
  if (nameModal && nameModal.mode === 'nick-first') return;
  sfxClick(); closeNameModal();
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
    if (k === 'Escape' && nameModal && nameModal.mode !== 'nick-first') { e.preventDefault(); closeNameModal(); }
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
// Первый визит: просим придумать ник для рейтинга, пока не появится ник — в игру не пускаем
if (!profile.nick || nameProblem(profile.nick)) openNameModal('nick-first');
updateWallet();
updateHud();
requestAnimationFrame(loop);


