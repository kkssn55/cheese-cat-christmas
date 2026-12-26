// 한 층만 더 · One More Layer: screen, input and sound (v3, jam rework 2026-12-26).
// The rules are in tower.js. Sounds come from sounds.js (BT_SOUNDS, base64 MP3) and are all
// recordings: nothing is synthesised. Art comes from assets/ (see asset-tools/pack-art.py).
(function () {
'use strict';
const T = BreadTower, DEG = T.DEG, R = T.RULES, TAU = Math.PI * 2;
const cv = document.getElementById('game'), g = cv.getContext('2d');
const QS = new URLSearchParams(location.search);
const store = {get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} }};

// ---------------------------------------------------------------- words
let LANG = (() => { const q = QS.get('lang'); if (q === 'en' || q === 'ko') return q;
  const s = store.get('oneMoreLayer.lang'); if (s === 'en' || s === 'ko') return s;
  return /^ko\b/i.test(navigator.language || '') ? 'ko' : 'en'; })();
const WORDS = {
  en: {
    title: 'One More Layer', logo: ['ONE', 'MORE', 'LAYER'], tag: 'Stack it. Balance it. Dare one more.',
    aria: 'One More Layer. Drag left or right, or use the arrow keys, to balance the tower. Tap, or press Space, to drop the loaf.',
    play: 'PLAY', cont: 'CONTINUE', loading: 'Baking…', best: n => `Best ${n} layers`, day: n => `Day ${n}`, layers: 'layers',
    ctlDrag: 'Drag to balance', ctlTap: 'Tap to drop', keyDrag: 'Balance', keyTap: 'Drop',
    stepOf: (a, b) => `${a} / ${b}`,
    t1: ['The tower is leaning!', 'Hold and drag toward the lean'], t1k: ['The tower is leaning!', 'Hold the arrow key on the leaning side'],
    t1b: ['A customer is on the way', 'The tray is steady now'],
    t2: ['Drop the loaf', 'Tap when it is right above the tower'], t2k: ['Drop the loaf', 'Press Space when it is above the tower'],
    t3: ['Walking makes it sway', 'Drag toward the lean to keep it upright'], t3k: ['Walking makes it sway', 'Arrow keys toward the lean'],
    t4: ['You got it!', 'Now stack 7 loaves to deliver'],
    now: 'NOW!', skip: 'Skip', steer: 'Drag!',
    perfect: 'PERFECT', good: 'GOOD', miss: 'OFF CENTER', lost: 'MISSED!', fever: 'FEVER!',
    combo: (n, b) => `${n} +${b}`, save: b => `What a save! +${b}`, slip: 'Oops! Top loaf lost', lastHeart: 'Last heart!',
    ice: 'Ice ahead!', gust: 'Gust!', arrive: 'Delivered!',
    offer: '7 loaves! The tree house is here', offerMore: n => `${n} extra. Still standing!`, risk: 'If the tower falls, the bonus is gone', riskPot: p => `At stake: +${p}`,
    deliver: 'Deliver now', deliverPot: p => `Bonus +${p}`, deliverNo: 'Safe and warm', more: 'One more layer!', morePot: p => `Bonus +${p}`,
    pot: 'BONUS',
    cardOk: 'Delivered!', cardBest: 'New record!', cardTopple: 'One too many!', cardFail: 'The tower fell', cardDay: 'Merry Christmas!',
    pts: n => `${n}`, points: 'points', stats: r => `Perfect ${r.perfects}  ·  Best streak ${r.bestStreak}  ·  Hearts ${Math.max(0, R.hearts - r.heartsLost)}`,
    bStraight: 'Upright', bHearts: 'Hearts', bTip: 'Tip', bPot: 'One more', potLost: p => `Bonus lost: ${p}`, toppleNote: 'The 7 loaves still made it',
    nextUp: 'Next', next: 'Next customer', retry: 'Try this loaf again', retryNote: 'You keep every loaf', again: 'Again', dayNext: 'Next day', home: 'Home',
    daySum: (s, m) => `${s} / ${m} stars`, total: 'Total', rank: ['Apprentice baker', 'Snow village baker', 'Master of balance', 'Legend of Christmas'],
    howTitle: 'How to play', how: [['Balance', 'Drag toward the lean', 'Arrow keys toward the lean'], ['Drop', 'Tap when the loaf is above the tower', 'Space when the loaf is above the tower'], ['Hearts', 'Tip past the red line and you lose the top loaf', 'Tip past the red line and you lose the top loaf'], ['One more?', 'After 7 loaves, deliver or push your luck', 'After 7 loaves, deliver or push your luck']],
    practice: 'Practice', gotIt: 'Got it', pause: 'Paused', resume: 'Resume', help: 'How to play', soundOn: 'Sound on', soundOff: 'Sound off', other: '한국어',
    newRec: n => `${n} layers, your tallest yet`,
  },
  ko: {
    title: '한 층만 더', logo: ['한 층', '만 더'], tag: '쌓고, 버티고, 딱 한 층만 더',
    aria: '한 층만 더. 좌우로 끌거나 방향키로 탑의 균형을 잡고, 톡 치거나 스페이스를 눌러 빵을 쌓아요.',
    play: '시작하기', cont: '이어서 하기', loading: '빵 굽는 중…', best: n => `최고 ${n}층`, day: n => `${n}일째`, layers: '층',
    ctlDrag: '끌어서 균형', ctlTap: '톡 쳐서 쌓기', keyDrag: '균형', keyTap: '쌓기',
    stepOf: (a, b) => `${a} / ${b}`,
    t1: ['탑이 기울었어요!', '화면을 누른 채 기운 쪽으로 끌어요'], t1k: ['탑이 기울었어요!', '기운 쪽 방향키를 꾹 눌러요'],
    t1b: ['손님이 오고 있어요', '이제 쟁반이 안정됐어요'],
    t2: ['빵을 쌓아요', '빵이 탑 바로 위에 오면 톡!'], t2k: ['빵을 쌓아요', '빵이 탑 바로 위에 오면 스페이스!'],
    t3: ['걸으면 탑이 흔들려요', '기운 쪽으로 끌어서 버텨요'], t3k: ['걸으면 탑이 흔들려요', '기운 쪽 방향키로 버텨요'],
    t4: ['잘했어요!', '이제 빵 7개를 쌓아 배달해요'],
    now: '지금!', skip: '건너뛰기', steer: '끌어요!',
    perfect: 'PERFECT', good: 'GOOD', miss: '빗나갔어요', lost: '떨어졌어요', fever: 'FEVER!',
    combo: (n, b) => `${n} +${b}`, save: b => `아슬아슬! +${b}`, slip: '앗! 맨 위 빵을 놓쳤어요', lastHeart: '마지막 하트!',
    ice: '빙판이에요!', gust: '돌풍이에요!', arrive: '배달 완료!',
    offer: '빵 7개! 트리 집에 도착했어요', offerMore: n => `${n}층 더! 아직 버티고 있어요`, risk: '탑이 무너지면 보너스는 사라져요', riskPot: p => `걸려 있는 보너스 +${p}`,
    deliver: '배달하기', deliverPot: p => `보너스 +${p}`, deliverNo: '안전하게 마무리', more: '한 층만 더!', morePot: p => `보너스 +${p}`,
    pot: '보너스',
    cardOk: '배달 성공!', cardBest: '최고 기록!', cardTopple: '한 층이 과했어요', cardFail: '탑이 무너졌어요', cardDay: '메리 크리스마스!',
    pts: n => `${n}`, points: '점', stats: r => `Perfect ${r.perfects}  ·  최고 ${r.bestStreak}연속  ·  하트 ${Math.max(0, R.hearts - r.heartsLost)}`,
    bStraight: '반듯함', bHearts: '하트', bTip: '팁', bPot: '한 층 더', potLost: p => `놓친 보너스 ${p}`, toppleNote: '빵 7개는 무사히 배달했어요',
    nextUp: '다음 손님', next: '다음 손님', retry: '이 빵부터 다시', retryNote: '쌓은 빵은 그대로예요', again: '다시', dayNext: '다음 날', home: '처음으로',
    daySum: (s, m) => `별 ${s} / ${m}`, total: '합계', rank: ['견습 제빵사', '눈꽃 마을 제빵사', '균형의 달인', '크리스마스의 전설'],
    howTitle: '게임 방법', how: [['균형', '탑이 기운 쪽으로 끌어요', '탑이 기운 쪽 방향키를 눌러요'], ['쌓기', '빵이 탑 바로 위에 오면 톡', '빵이 탑 바로 위에 오면 스페이스'], ['하트', '빨간 선을 넘으면 맨 위 빵을 잃어요', '빨간 선을 넘으면 맨 위 빵을 잃어요'], ['한 층만 더?', '7개를 쌓으면 배달할지 더 쌓을지 골라요', '7개를 쌓으면 배달할지 더 쌓을지 골라요']],
    practice: '연습하기', gotIt: '알겠어요', pause: '잠깐 멈춤', resume: '계속하기', help: '게임 방법', soundOn: '소리 켜짐', soundOff: '소리 꺼짐', other: 'English',
    newRec: n => `${n}층, 지금까지 가장 높아요`,
  },
};
let TX = WORDS[LANG];
const cName = c => LANG === 'en' ? c.en.name : c.name, cBubble = c => LANG === 'en' ? c.en.bubble : c.bubble, cLesson = c => LANG === 'en' ? c.en.lesson : c.lesson;
const mName = k => LANG === 'en' ? T.MATERIALS[k].en : T.MATERIALS[k].name;
const comboName = n => { const c = T.COMBOS.find(c => c.name === n); return LANG === 'en' && c ? c.en : n; };
function setLang(l) { LANG = l; TX = WORDS[l]; store.set('oneMoreLayer.lang', l); applyLang(); }
function applyLang() { try { document.documentElement.lang = LANG; document.title = TX.title; cv.setAttribute('aria-label', TX.aria); } catch {} }
applyLang();

// ---------------------------------------------------------------- saved progress
const SAVE_KEY = 'oneMoreLayer.save.v3', TUT_KEY = 'oneMoreLayer.tutorialDone', BEST_KEY = 'hanCheungManDeo.bestLayers';
const save = (() => { const d = {customer: 0, day: 0, daily: []}; try { Object.assign(d, JSON.parse(store.get(SAVE_KEY) || '{}')); } catch {}
  if (!(d.customer >= 0 && d.customer < 6)) d.customer = 0; if (!Array.isArray(d.daily)) d.daily = []; return d; })();
const putSave = () => store.set(SAVE_KEY, JSON.stringify(save));
let bestLayers = +store.get(BEST_KEY) || 0;
const tutorialWanted = () => { const q = QS.get('tutorial'); return q === '1' ? true : q === '0' ? false : store.get(TUT_KEY) !== '1'; };

// ---------------------------------------------------------------- layout
let W = 0, H = 0, dpr = 1, CW = 0, u = 1, SAT = 0, SAB = 0, left0 = 0, top0 = 0, L0 = 0;
function size() {
  dpr = Math.min(window.devicePixelRatio || 1, 2); const r = cv.getBoundingClientRect(); W = r.width; H = r.height; left0 = r.left; top0 = r.top;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  CW = Math.min(W, H * .62); L0 = (W - CW) / 2; u = Math.min(H / 9.7, CW / 4.4);
  const cs = getComputedStyle(document.documentElement); SAT = parseFloat(cs.getPropertyValue('--sat')) || 0; SAB = parseFloat(cs.getPropertyValue('--sab')) || 0;
  tiles = null;
}
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let keyboardUser = matchMedia('(hover: hover) and (pointer: fine)').matches;     // which hints to show; follows the last input
const FEET = .74;                                                               // the ground line, as a fraction of the height

// ---------------------------------------------------------------- art
const IMG = {}, WAIT = [];
function img(key, wait) { let im = IMG[key]; if (!im) { im = new Image(); im.src = 'assets/' + key; IMG[key] = im; if (wait) WAIT.push(im); } return im.complete && im.naturalWidth ? im : null; }
const KINDS = Object.keys(T.MATERIALS);
const breadKey = k => T.MATERIALS[k].treat ? `treats/${k}.webp` : `bread-${k}.png`;
KINDS.forEach(k => img(breadKey(k), true));
['idle', 'cheer', 'ouch', 'hello', ...Array.from({length: 12}, (_, i) => 'run' + String(i).padStart(2, '0'))].forEach(k => img(`cat/${k}.webp`, true));
const PROPS = ['house', 'lamp', 'cheeseshop', 'pines', 'kiosk', 'lamp', 'jam', 'snowcat', 'station', 'lamp', 'mill', 'pines', 'ferris', 'lamp', 'cakefountain', 'windmill', 'pines', 'lamp'];
const PROP_H = {house: 1.75, lamp: 1.35, cheeseshop: 1.6, pines: 1.35, kiosk: 1.9, jam: 1.6, snowcat: .95, station: 1.55, mill: 1.75, ferris: 2.2, cakefountain: 1.4, windmill: 1.75, tree: 2.9};
new Set([...PROPS, 'tree']).forEach(k => img(`scene/${k}.webp`, true));
T.CUSTOMERS.forEach(c => img(`customers/${c.id}.webp`, true));
['star', 'gift', 'cheese', 'b11', 'b15'].forEach(k => img(`sky/${k}.webp`, true));
['U03', 'U04', 'U06', 'U09', 'sound-on', 'sound-off', 'pause', 'close'].forEach(k => img(`ui/${k}.webp`));
img('treats/catbread.webp', true);
const TINT = {};
function tinted(key, col) { const id = key + col; if (TINT[id]) return TINT[id]; const im = img(key); if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return TINT[id] = c; }
let fontReady = false;
try { document.fonts.load('40px Jua', '한 층만 더 One More Layer').then(() => { fontReady = true; }, () => { fontReady = true; }); } catch { fontReady = true; }

// ---------------------------------------------------------------- drawing helpers
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3), back = x => { x = clamp(x, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rr(x, y, w, h, r, c = g) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const font = px => `${Math.max(8, Math.round(px))}px Jua, "Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif`;
function text(t, x, y, px, col, {align = 'center', max = 0, stroke = null, sw = .16, base = 'middle'} = {}) {
  g.font = font(px); if (max) { const w = g.measureText(t).width; if (w > max) { px *= max / w; g.font = font(px); } }
  g.textAlign = align; g.textBaseline = base; g.lineJoin = 'round';
  if (stroke) { g.lineWidth = Math.max(2, px * sw * 2); g.strokeStyle = stroke; g.strokeText(t, x, y); }
  g.fillStyle = col; g.fillText(t, x, y); return px;
}
function glow(x, y, r, col, a = 1) { const k = 'glow' + col; let c = TINT[k];
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, col + 'ff'); gr.addColorStop(.35, col + '77'); gr.addColorStop(1, col + '00'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); TINT[k] = c; }
  const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = o; }
function heart(x, y, r, col) { g.beginPath(); g.moveTo(x, y + r * .85); g.bezierCurveTo(x - r * 1.5, y - r * .15, x - r * .75, y - r * 1.15, x, y - r * .35); g.bezierCurveTo(x + r * .75, y - r * 1.15, x + r * 1.5, y - r * .15, x, y + r * .85); g.closePath(); g.fillStyle = col; g.fill(); }
function starPath(x, y, r, inner = .46) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * inner : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); }
// numbers with no meaning beyond looking scattered
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// buttons: drawn every frame, hit-tested on release
let btns = [], pressed = null;
function button(id, x, y, w, h, fn, draw) { const p = pressed === id; btns.push({id, x, y, w, h, fn}); g.save(); if (p) { g.translate(x + w / 2, y + h / 2); g.scale(.95, .95); g.translate(-x - w / 2, -y - h / 2); } draw(p); g.restore(); }
const STYLE = {red: ['#d8433b', '#a82a2a', '#ffe9d6'], green: ['#2f7d58', '#1c5a3d', '#eafff0'], cream: ['#fff3da', '#d9b98a', '#5a3420'], gold: ['#ffc23c', '#c98412', '#5a3010']};
function pill(id, label, x, y, w, h, style, fn, {sub = null, key = null, px = 0, pad = 0} = {}) {
  const [c, d, tc] = STYLE[style];
  button(id, x, y, w, h, fn, p => {
    g.fillStyle = 'rgba(10,14,50,.35)'; rr(x, y + h * .12, w, h, h * .32); g.fill();
    g.fillStyle = d; rr(x, y + (p ? 0 : h * .07), w, h, h * .32); g.fill(); g.fillStyle = c; rr(x, y, w, h * .95, h * .32); g.fill();
    g.strokeStyle = style === 'cream' ? '#c9a06a88' : '#ffffff77'; g.lineWidth = 1.5; g.setLineDash([5, 4]); rr(x + 4, y + 4, w - 8, h * .95 - 8, h * .26); g.stroke(); g.setLineDash([]);
    const kw = Math.max(pad, key ? h * (key.length > 5 ? .95 : 1.05) : 0), f = px || h * (sub ? .36 : .44);
    text(label, x + w / 2 + kw * .5, y + h * (sub ? .36 : .5), f, tc, {max: w * .84 - kw});
    if (sub) text(sub, x + w / 2 + kw * .5, y + h * .7, h * .235, tc, {max: w * .84 - kw});
    if (key) keycap(key, x + h * .66, y + h * .48, h * .4);
  });
}
function icon(id, key, x, y, s, fn) { button(id, x, y, s, s, fn, () => { const im = img(`ui/${key}.webp`); if (im) { const k = s / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, x + (s - w) / 2, y + (s - h) / 2, w, h); } else { g.fillStyle = '#fff3da'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s / 2, 0, TAU); g.fill(); } }); }
function disc(id, label, x, y, s, fn, px = .46) { button(id, x, y, s, s, fn, () => { g.fillStyle = '#7a3a22'; g.beginPath(); g.arc(x + s / 2, y + s / 2 + 1, s * .46, 0, TAU); g.fill(); g.fillStyle = '#ffeed2'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * .4, 0, TAU); g.fill(); text(label, x + s / 2, y + s * .53, s * px, '#7a3a22', {max: s * .66}); }); }
function keycap(k, x, y, s, down) { const lab = {ArrowLeft: '←', ArrowRight: '→', Space: 'Space', Enter: 'Enter'}[k] || k; g.font = font(s * .5); const w = Math.max(s, g.measureText(lab).width + s * .5);
  g.fillStyle = '#b9a58a'; rr(x - w / 2, y - s / 2 + s * .1, w, s, s * .22); g.fill(); g.fillStyle = '#fffaf0'; rr(x - w / 2, y - s / 2 + (down ? s * .07 : 0), w, s, s * .22); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#7a5a40'; g.stroke();
  const yy = y + (down ? s * .07 : 0); g.fillStyle = '#5a3420';
  if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = k === 'ArrowLeft' ? -1 : 1; g.beginPath(); g.moveTo(x + d * s * .24, yy); g.lineTo(x - d * s * .12, yy - s * .22); g.lineTo(x - d * s * .12, yy + s * .22); g.fill(); }
  else text(lab, x, yy + s * .02, s * .46, '#5a3420'); return w; }

// ---------------------------------------------------------------- sound
// SFX: name → [sound id, volume, semitones]. All recordings; levels are evened out by BT_SOUND_MIX.
const LAND = {milk: 'S18', cheese: 'S19', berry: 'S20', honey: 'S21', apple: 'S22', cookie: 'S34', snowcake: 'S35', santacake: 'S37', yulelog: 'S38', wreath: 'S39', treeloaf: 'S36'};
const FAIL = {milk: 'S40', cheese: 'S41', berry: 'S42', honey: 'S43', apple: 'S44'};
const MEOW = {posul: ['S16', 0], kakao: ['S17', -3], yuki: ['S17', 4], pureum: ['S16', -4], meri: ['S16', 3], chorong: ['S17', 7]};
let ac = null, master = null, muted = store.get('oneMoreLayer.muted') === '1', bgm = null, wind = null, fire = null, duckNode = null, windNode = null, fireNode = null;
const bus = {}, voices = [], buf = {}, mixLog = [];
const db = x => Math.pow(10, x / 20), semi = n => Math.pow(2, n / 12);
const FEVER_RATE = semi(T.MIX.fever.semitones);
function audio() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); loadSounds(); return ac; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  const l = T.MIX.limiter, lim = ac.createDynamicsCompressor(); lim.threshold.value = l.threshold; lim.ratio.value = l.ratio; lim.attack.value = l.attack; lim.release.value = l.release; lim.knee.value = 0;
  master = ac.createGain(); master.gain.value = muted ? 0 : db(T.MIX.master); master.connect(lim); lim.connect(ac.destination);
  for (const [k, b] of Object.entries(T.MIX.buses)) { const n = ac.createGain(); n.gain.value = db(b.db); n.connect(master); bus[k] = n; }
  duckNode = ac.createGain(); duckNode.connect(bus.bgm); windNode = ac.createGain(); windNode.gain.value = .5; windNode.connect(bus.ambience); fireNode = ac.createGain(); fireNode.gain.value = 0; fireNode.connect(bus.ambience);
  loadSounds(); return ac;
}
let soundsAsked = false;
function loadSounds() {
  if (soundsAsked || !ac || typeof BT_SOUNDS === 'undefined') return; soundsAsked = true;
  for (const [id, b64] of Object.entries(BT_SOUNDS)) { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    const done = d => { buf[id] = d; if (id === 'BGM_main') bgm = loop('BGM_main', duckNode, 1); if (id === 'S50') wind = loop('S50', windNode, 1); if (id === 'S30') fire = loop('S30', fireNode, 1); };
    try { const p = ac.decodeAudioData(a.buffer, done, () => {}); if (p && p.catch) p.catch(() => {}); } catch {} }
}
const mixOf = id => (typeof BT_SOUND_MIX !== 'undefined' && BT_SOUND_MIX[id]) || {gain: 1, from: 0};
function loop(id, out, vol) {      // two sources crossfading, so a short recording has no audible seam
  const b = buf[id]; if (!b) return null;
  if (id === 'BGM_main') { const s = ac.createBufferSource(), v = ac.createGain(); v.gain.value = vol * mixOf(id).gain; s.buffer = b; s.loop = true; if (mixOf(id).loop) s.loopEnd = mixOf(id).loop; s.connect(v); v.connect(out); s.start(); return {rate: r => s.playbackRate.setTargetAtTime(r, ac.currentTime, .05)}; }
  const x = Math.min(.8, b.duration * .3), hop = b.duration - x; let at = ac.currentTime + .05;
  const plan = () => { while (at < ac.currentTime + 4) { const s = ac.createBufferSource(), v = ac.createGain(), k = vol * mixOf(id).gain; s.buffer = b; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(k, at + x); v.gain.setValueAtTime(k, at + hop); v.gain.linearRampToValueAtTime(0, at + b.duration); s.connect(v); v.connect(out); s.start(at); at += hop; } };
  plan(); setInterval(() => { if (ac.state === 'running') { if (at < ac.currentTime) at = ac.currentTime + .05; plan(); } }, 1000); return {rate() {}};
}
function duck() { if (!ac) return; const d = T.MIX.duck, t = ac.currentTime, p = duckNode.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(db(d.db), t + .03); p.setValueAtTime(db(d.db), t + d.seconds); p.linearRampToValueAtTime(1, t + d.seconds + .15); }
function sfx(id, b, {vol = 1, st = 0, when = 0, name = id} = {}) {
  mixLog.push({name, id, bus: b, at: +clock.toFixed(2), vol, st, when}); if (mixLog.length > 200) mixLog.shift();
  if (T.MIX.duck.by.includes(b)) duck();
  if (!ac || !buf[id] || muted) return;
  const t = ac.currentTime + when, pr = T.MIX.buses[b].priority;
  for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end <= ac.currentTime) voices.splice(i, 1);
  if (voices.length >= T.MIX.voices) { let low = voices[0]; for (const v of voices) if (v.priority < low.priority) low = v; if (low.priority > pr) return; try { low.src.stop(); } catch {} voices.splice(voices.indexOf(low), 1); }
  const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[id]; s.playbackRate.value = semi(st); v.gain.value = vol * mixOf(id).gain; s.connect(v); v.connect(bus[b]); s.start(t, mixOf(id).from);
  voices.push({src: s, end: t + (buf[id].duration - mixOf(id).from) / semi(st), priority: pr});
}
function setMuted(m) { muted = m; store.set('oneMoreLayer.muted', m ? '1' : '0'); if (master) master.gain.setTargetAtTime(m ? 0 : db(T.MIX.master), ac.currentTime, .02); }
function ambience() {      // the wind grows with height and swells in a gust; the oven crackles near the ground
  if (!ac || !windNode) return; const gust = s.env && s.env.type === 'gust' ? 1 : 0, up = clamp((sky.a - 6) / 24, 0, 1);
  windNode.gain.setTargetAtTime(.35 + .75 * up + 1.6 * gust, ac.currentTime, gust ? .12 : .5);
  fireNode.gain.setTargetAtTime(mode === 'title' ? .5 : .28 * (1 - smooth(8, 14, sky.a)), ac.currentTime, .6);
}

// ---------------------------------------------------------------- state
let mode = 'title', s = T.create({customer: save.customer, day: save.day}), clock = 0, playT = 0, titleT = 0;
let popups = [], sparks = [], debris = [], flakes = null, puffs = [], prints = [], coins = [];
let shake = 0, flash = 0, ground = 0, slow = 0, drop = null, land = 0, jelly = 0, jellyV = 0, cardT = 0, best = {isNew: false}, stepT = 0, stepI = 0, heartPop = 0, coachDone = 0, helpFrom = null, walkClock = 0, offerT = 0, bubbleT = 0, iris = 0, shownScore = 0, tutStep = 0, steerHint = 0, autoTutorial = false, starSaid = 0;
const cam = {x: 0, y: 0, z: 1.3}, sky = {a: 3};
const stats = BreadTowerStats.create(BreadTowerStats.localStore());
window.__breadTowerStats = () => stats.get();

function begin(tutorial) {
  s = T.create({customer: tutorial ? 0 : save.customer, day: tutorial ? 0 : save.day, tutorial, seed: Math.floor(Math.random() * 1e6)}); if (!tutorial) s.daily = save.daily.slice();
  autoTutorial = tutorial; mode = 'play'; resetView(); stats.runStarted(); handle();
}
function resetView() { popups = []; sparks = []; debris = []; coins = []; drop = null; land = 0; jelly = jellyV = 0; cardT = 0; iris = .0001; slow = 0; bubbleT = 0; coachDone = 0; shownScore = 0; tutStep = s.tutorial; starSaid = 0; if (bgm) bgm.rate(1); }
function goHome() { mode = 'title'; titleT = 0; s = T.create({customer: save.customer, day: save.day}); s.events.length = 0; resetView(); iris = 0; }
function pop(t, kind, delay = 0, px = 0) { popups.push({t, kind, a: -delay, px}); }

// ---------------------------------------------------------------- input
// Drag anywhere = balance (distance from where the finger went down); a short touch = drop the loaf.
// One finger drags, any other finger only taps. Keyboard: arrows or A/D, Space.
let ptr = null, keyStick = 0; const taps = new Map(), keys = {};
const at = e => [e.clientX - left0, e.clientY - top0];
const hit = (x, y) => { for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; };
cv.addEventListener('pointerdown', e => {
  audio(); try { cv.focus({preventScroll: true}); } catch {}
  if (e.pointerType === 'touch') keyboardUser = false; else if (e.pointerType === 'mouse') mouseUser = true;
  if (loading) return; const [x, y] = at(e), b = hit(x, y);
  try { cv.setPointerCapture(e.pointerId); } catch {}
  if (b) { pressed = b.id; pressedBy = e.pointerId; return; }
  if (mode !== 'play' || s.phase === 'result' || s.phase === 'offer') return;
  if (ptr && e.pointerId !== ptr.id) { taps.set(e.pointerId, {x0: e.clientX, x: e.clientX, t: now(), moved: 0}); return; }
  ptr = {id: e.pointerId, x0: e.clientX, xs: e.clientX, y, t: now(), dx: 0, moved: 0, sx: x};
});
let pressedBy = null, mouseUser = false; const now = () => performance.now();
cv.addEventListener('pointermove', e => {
  const tp = taps.get(e.pointerId); if (tp) { tp.x = e.clientX; tp.moved = Math.max(tp.moved, Math.abs(e.clientX - tp.x0)); return; }
  if (!ptr || e.pointerId !== ptr.id) return;
  ptr.moved = Math.max(ptr.moved, Math.abs(e.clientX - ptr.xs)); ptr.x0 = T.followOrigin(ptr.x0, e.clientX); ptr.dx = e.clientX - ptr.x0; ptr.x = e.clientX - left0;
});
function release(e, cancelled) {
  if (pressed != null && e.pointerId === pressedBy) { const [x, y] = at(e), b = hit(x, y), id = pressed; pressed = null; pressedBy = null; if (!cancelled && b && b.id === id) b.fn(); return; }
  const tp = taps.get(e.pointerId); if (tp) { taps.delete(e.pointerId); if (!cancelled && T.isTap(now() - tp.t, tp.moved)) press(); return; }
  if (!ptr || e.pointerId !== ptr.id) return;
  const quick = T.isTap(now() - ptr.t, ptr.moved); ptr = null;
  const next = [...taps].pop(); if (next) { taps.delete(next[0]); ptr = {id: next[0], x0: next[1].x, xs: next[1].x0, t: next[1].t, dx: 0, moved: next[1].moved, y: H * .85, sx: next[1].x - left0}; }
  if (quick && !cancelled) press();
}
cv.addEventListener('pointerup', e => { audio(); release(e, false); }); cv.addEventListener('pointercancel', e => release(e, true));
for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) cv.addEventListener(type, e => { if (e.cancelable) e.preventDefault(); }, {passive: false});     // no loupe, no page drag on iOS
for (const type of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'gesturechange']) addEventListener(type, e => e.preventDefault());
const letGo = () => { ptr = null; taps.clear(); keyStick = 0; keys.l = keys.r = false; pressed = null; };
addEventListener('blur', letGo);
document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (mode === 'play' && s.phase !== 'result') mode = 'pause'; if (ac) ac.suspend(); } else if (ac) ac.resume(); });
addEventListener('keydown', e => {
  audio(); const c = e.code, go = (c === 'Space' || c === 'Enter') && !e.repeat;
  if (c === 'ArrowLeft' || c === 'KeyA') { keys.l = true; keyStick = -1; keyboardUser = true; } else if (c === 'ArrowRight' || c === 'KeyD') { keys.r = true; keyStick = 1; keyboardUser = true; }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(c)) e.preventDefault();
  if (loading) return;
  if (go) keyboardUser = true;
  if (c === 'KeyM' && !e.repeat) setMuted(!muted);
  if ((c === 'Escape' || c === 'KeyP') && !e.repeat) { if (mode === 'play' && s.phase !== 'result') { mode = 'pause'; sfx('S04', 'ui'); } else if (mode === 'pause') resume(); else if (mode === 'help') closeHelp(); return; }
  if (!go) return;
  if (mode === 'title') startPlay(); else if (mode === 'pause') resume(); else if (mode === 'help') closeHelp();
  else if (s.phase === 'offer') { if (offerT > .6) pick(c === 'Enter' ? 'deliver' : 'more'); }
  else if (s.phase === 'result') { if (cardT > .7) advance(); } else press();
});
addEventListener('keyup', e => { const c = e.code; if (c === 'ArrowLeft' || c === 'KeyA') keys.l = false; if (c === 'ArrowRight' || c === 'KeyD') keys.r = false; keyStick = keys.l ? -1 : keys.r ? 1 : 0; });
const dragOn = () => !!ptr && T.dragLive(now() - ptr.t);
const stickNow = () => ptr ? (dragOn() ? T.stickFromDrag(ptr.dx) : 0) : keyStick;

function startPlay() { sfx('S01', 'ui', {name: 'start'}); begin(tutorialWanted() && !(save.customer > 0)); }
function resume() { sfx('S05', 'ui'); mode = 'play'; }
function openHelp(from) { sfx('S07', 'ui'); helpFrom = from; mode = 'help'; }
function closeHelp() { sfx('S03', 'ui'); mode = helpFrom === 'play' ? 'pause' : 'title'; }
function press() { if (loading || mode !== 'play' || s.phase === 'result' || s.phase === 'offer') return; T.tap(s); handle(); }
function pick(what) { if (s.phase !== 'offer') return; T.choose(s, what); sfx(what === 'more' ? 'S25' : 'S02', 'ui', {name: 'choose:' + what}); handle(); }
function advance(how) {
  if (s.phase !== 'result') return; const r = s.result, wasDay = r.restartFrom === 'day' && !how; sfx('S02', 'ui', {name: 'next'});
  if (wasDay) { save.customer = 0; save.day = s.day + 1; save.daily = []; putSave(); }
  stats.restarted(); stats.runStarted(); T.restart(s, how); resetView(); handle();
}

// ---------------------------------------------------------------- rules → effects
function burst(x, y, n, cols, sp, star) { for (let i = 0; i < n; i++) { const a = TAU * i / n + hash(i + clock) * .5, v = sp * (.5 + hash(i * 3 + clock) * .7); sparks.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, t: 0, life: .5 + hash(i * 7) * .4, c: cols[i % cols.length], star}); } }
function handle() {
  for (const ev of s.events) {
    const c = T.customer(s);
    if (ev.type === 'approach') bubbleT = 0;
    if (ev.type === 'footstep') sfx('S1' + (ev.index + 1), 'steps', {vol: .3 + .7 * ev.near, name: 'approach'});
    if (ev.type === 'lure') { bubbleT = .0001; sfx('S31', 'lure', {vol: .7}); sfx(MEOW[c.id][0], 'lure', {st: MEOW[c.id][1], when: .12, name: 'meow:' + c.id}); }
    if (ev.type === 'tutorial') { tutStep = ev.step; if (ev.step === 0) { coachDone = .0001; store.set(TUT_KEY, '1'); } if (ev.step !== 1) { sfx('S45', 'ui', {name: 'step done'}); burst(W / 2, H * .87, 14, ['#ffd45a', '#fff'], 150, true); } }
    if (ev.type === 'warn') { pop(ev.env === 'ice' ? TX.ice : TX.gust, ev.env); if (ev.env === 'ice') { sfx('S24', 'warn', {st: 3, name: 'ice'}); } else { sfx('S50G', 'warn', {name: 'gust'}); for (let i = 0; i < 34; i++) puffs.push({x: ev.side > 0 ? W + hash(i) * W * .4 : -hash(i) * W * .4, y: H * (.08 + hash(i + 9) * .66), v: -ev.side * W * (.8 + hash(i + 5) * .8), t: 0, leaf: i % 4 === 0, ph: i}); } }
    if (ev.type === 'tick') { sfx('S23', 'perfect', {st: ev.semitone, name: 'perfect'}); }
    if (ev.type === 'fever') { pop(TX.fever, 'fever', 0, 1.25); sfx('S32', 'perfect', {name: 'fever'}); if (bgm) bgm.rate(FEVER_RATE); }
    if (ev.type === 'feverEnd' && bgm) bgm.rate(1);
    if (ev.type === 'judge') {
      const [tx, ty] = topPoint();
      if (ev.lost) { const p = swingPoint(); debris.push(chunk(ev.kind, p[0], p[1], 0, 0, .6)); sfx(FAIL[ev.kind] || 'S10', 'land', {name: 'lost'}); pop(TX.lost, 'miss'); shake = .2; }
      else {
        drop = {t: 0, from: swingFloat() * u * cam.z}; land = .0001; jellyV += ev.x * 1.6 + .02; sfx('S26', 'land', {when: .07, st: -3, name: 'thump'}); sfx(LAND[ev.kind], 'land', {when: .08, vol: .75, name: 'land:' + ev.kind});
        const sm = T.streakMult(s.streak); pop(ev.judge === 'perfect' ? (sm > 1 ? `${TX.perfect} ×${sm.toFixed(1)}` : TX.perfect) : ev.judge === 'good' ? TX.good : TX.miss, ev.judge, .07);
        if (ev.judge === 'perfect') { flash = .14; burst(tx, ty, 20, ['#ffd23c', '#fff6c2', T.MATERIALS[ev.kind].color], 190, true); } else burst(tx, ty, 8, ['#fff', T.MATERIALS[ev.kind].color], 90);
        if (ev.judge === 'miss') sfx('S10', 'ui', {vol: .6});
        if (T.overtime(s)) pop(mName(ev.kind), 'treat', .35);
      }
    }
    if (ev.type === 'combo') { pop(TX.combo(comboName(ev.name), ev.bonus), 'combo', .3); sfx('S35', 'ui', {when: .14, st: 3, name: 'combo'}); }
    if (ev.type === 'pot') { const [tx, ty] = topPoint(); for (let i = 0; i < 6; i++) coins.push({x: tx, y: ty, t: -.05 * i}); }
    if (ev.type === 'sky') { pop(LANG === 'en' ? ev.en : ev.name, 'sky', .6, 1); sfx('S36', 'ui', {when: .5, name: 'sky:' + ev.id}); }
    if (ev.type === 'save') { pop(TX.save(ev.bonus), 'save'); sfx('S33', 'ui', {name: 'save'}); }
    if (ev.type === 'slip') { const p = topPoint(), sg = Math.sign(ev.theta); if (ev.kind) debris.push(chunk(ev.kind, p[0], p[1], sg * u * 3, -u * 2, sg * 5)); heartPop = .0001; shake = .3; jellyV -= sg * .5; pop(s.hearts === 1 ? TX.lastHeart : TX.slip, 'miss'); sfx(FAIL[ev.kind] || 'S40', 'land', {name: 'slip'}); sfx('S17', 'lure', {st: -7, when: .1, name: 'ouch'}); }
    if (ev.type === 'impatient') sfx(MEOW[c.id][0], 'ui', {st: MEOW[c.id][1] - 2, vol: .6, name: 'impatient'});
    if (ev.type === 'offer') { offerT = 0; letGo(); sfx('S06', 'ui', {name: 'offer'}); if (ev.first) { sfx('S46', 'ui', {when: .1}); burst(W / 2, H * .4, 24, ['#ffd23c', '#fff', '#ff9a8a'], 240, true); } }
    if (ev.type === 'arrive') { sfx('S46', 'land', {name: 'arrive'}); pop(TX.arrive, 'arrive', .2, 1.3); }
    if (ev.type === 'bulb') { sfx('S47', 'ui', {st: ev.index * .6, vol: .7, name: 'bulb'}); if (ev.index === R.bulbs - 1) { const [x, y] = treeStar(); burst(x, y, 30, ['#ffd23c', '#fff'], 260, true); sfx('S16', 'lure', {name: 'cheer'}); } }
    if (ev.type === 'delivered' || ev.type === 'topple' || ev.type === 'collapse') {
      const r = ev.result; stats.resultShown(); best = {isNew: r.height > bestLayers && r.height > 3, old: bestLayers}; if (r.height > bestLayers) { bestLayers = r.height; store.set(BEST_KEY, String(bestLayers)); }
      cardT = ev.type === 'delivered' ? 0 : -1.5;
      if (r.delivered) { save.daily = s.daily.slice(); save.day = s.day; save.customer = Math.min(5, s.customer + 1); if (r.restartFrom === 'day') save.customer = 5; putSave(); }
      if (ev.type === 'delivered') sfx(r.restartFrom === 'day' ? 'S49' : 'S48', 'ui', {name: 'delivered'});
      else { topple(); sfx('S43', 'land', {name: 'collapse'}); sfx('S41', 'land', {when: .35, st: -2}); sfx('S42', 'land', {when: .6, st: -4}); sfx('S17', 'lure', {when: .2, st: -7, name: 'ouch'}); shake = .5; slow = .5; flash = .1; }
    }
  }
  s.events.length = 0;
}
const chunk = (kind, x, y, vx, vy, va) => ({kind, x, y, vx, vy, a: 0, va, t: 0, z: cam.z});
function topple() { const pts = chain(), sg = Math.sign(s.theta) || 1; s.layers.forEach((l, i) => { const p = pts[i], k = (i + 1) / s.layers.length; debris.push({...chunk(l.kind, p.x, p.y, sg * u * (1 + 5 * k) + (hash(i) - .5) * u * 2, -u * (1.2 + 2.4 * k) * hash(i + 4), sg * (1 + 5 * hash(i + 7))), a: p.a}); }); }

// ---------------------------------------------------------------- tower geometry
// The tower is one lean (s.theta) plus a soft bend (jelly) that follows the motion, so it wobbles like fresh bread.
const BASE = 1.66, BW = 1.0, PITCH = .4;
const feetY = () => H * FEET + cam.y * u * cam.z;
const X0 = () => W / 2 - cam.x * u * cam.z;
function chain() {
  const z = cam.z * u, out = [], n = s.layers.length; let x = X0(), y = feetY() - BASE * z; const wait = s.startHold > 0 && s.phase === 'catch' && mode === 'play' && !reduce ? Math.sin(clock * 13) * .012 : 0;
  for (let i = 0; i < n; i++) { const m = T.MATERIALS[s.layers[i].kind], a = s.theta + wait + jelly * ((i + 1) / Math.max(4, n)), h = PITCH * m.height * z, ox = s.layers[i].offset * BW * z;
    out.push({x: x + Math.cos(a) * ox, y: y + Math.sin(a) * ox, a, h, w: BW * m.width * z}); x += Math.sin(a) * h; y -= Math.cos(a) * h; }
  out.top = [x, y]; out.a = s.theta + jelly; return out;
}
const topPoint = () => chain().top;
const swingFloat = () => .34;
const SWING_W = 2.6;
const swingPoint = (x = T.swingX(s)) => { const t = topPoint(); return [t[0] + x * SWING_W * BW * u * cam.z, t[1] - swingFloat() * u * cam.z]; };
function towerHeight() { let h = BASE; for (const l of s.layers) h += PITCH * T.MATERIALS[l.kind].height; return h; }
function camera(dt) {
  const k = reduce ? 1 : 1 - Math.exp(-dt / .28), hT = towerHeight() + .5; let z, y, x;
  const show = s.phase === 'arrive' || (s.phase === 'result' && s.result.delivered && !s.result.toppled);
  if (show) { z = clamp(H * (FEET - .2) / (hT * u), .28, 1.05); y = 0; x = .9 / z * Math.min(1, z); }      // step back: the whole tower and the tree house
  else if (s.phase === 'result') { z = Math.max(.7, cam.z * .995); y = Math.max(0, cam.y - dt * 4); x = 0; }
  else { const room = H * (FEET - .33); z = clamp(room / (hT * u), .8, 1.22); y = Math.max(0, hT - room / (u * z)); x = Math.sin(s.theta) * (hT - BASE) * .35 * smooth(0, 3, y); }
  cam.z += (z - cam.z) * k * .6; cam.y += (y - cam.y) * k; cam.x += (x - cam.x) * k;
  const a = show ? 3 + (s.layers.length - 3) * .25 : s.layers.length; sky.a += (a - sky.a) * (reduce ? 1 : 1 - Math.exp(-dt / .7));
}

// ---------------------------------------------------------------- background
const KEYS = [[3, ['#0f1b52', '#33418f', '#7a6cb8', '#f0b3ae']], [12, ['#0b1547', '#27367f', '#5563b0', '#c39bbd']], [18, ['#070f36', '#182a6c', '#2f5a9c', '#5f8fc0']], [24, ['#040922', '#0c1a4c', '#12406a', '#2a7a86']], [32, ['#020412', '#0b0c34', '#23134e', '#4a1f66']], [42, ['#010208', '#0a0826', '#2a0f46', '#5a1c5c']]];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join(',')})`; };
function skyFill(a) { let i = 0; while (i < KEYS.length - 2 && a > KEYS[i + 1][0]) i++; const [a0, c0] = KEYS[i], [a1, c1] = KEYS[i + 1], t = clamp((a - a0) / (a1 - a0), 0, 1);
  const gr = g.createLinearGradient(0, 0, 0, H * .8); [0, .42, .76, 1].forEach((p, k) => gr.addColorStop(p, mix(c0[k], c1[k], t))); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function stars(a) { const n = 130, al = .55 + .45 * smooth(6, 22, a), dy = (a - 3) * H * .012; for (let i = 0; i < n; i++) { const x = hash(i) * W, y = (hash(i + 200) * H * 1.1 + dy) % (H * 1.1), r = .6 + hash(i + 400) * 1.5, tw = reduce ? 1 : .6 + .4 * Math.sin(clock * (1 + hash(i) * 2.5) + i); g.globalAlpha = al * tw * (a < 12 ? clamp(1.25 - y / (H * .55), 0, 1) : 1); g.fillStyle = i % 9 ? '#fff' : '#ffe9a8'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.globalAlpha = 1; }
let ribbon = null;
function aurora(a) { const al = .22 + .78 * smooth(14, 21, a) * (1 - .7 * smooth(26, 34, a)); if (!ribbon) { ribbon = document.createElement('canvas'); ribbon.width = 2; ribbon.height = 128; const x = ribbon.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(150,90,255,0)'); gr.addColorStop(.35, 'rgba(120,130,255,.35)'); gr.addColorStop(.72, 'rgba(70,240,190,.75)'); gr.addColorStop(.9, 'rgba(150,255,210,.95)'); gr.addColorStop(1, 'rgba(120,255,200,0)'); x.fillStyle = gr; x.fillRect(0, 0, 2, 128); }
  g.save(); g.globalCompositeOperation = 'lighter'; const n = Math.min(90, Math.ceil(W / 9)), w = W / n; for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const p = i / n, y = H * (.16 + k * .13) + Math.sin(p * 5 + clock * .25 + k * 2) * H * .05 + Math.sin(p * 13 - clock * .4) * H * .015, h = H * (.2 + .08 * Math.sin(p * 9 + clock * .5 + k)); g.globalAlpha = al * (.22 + .2 * Math.sin(p * 21 + clock * .8 + k * 4) + .12) * Math.sin(p * Math.PI) * (k ? .7 : 1); if (g.globalAlpha > .01) g.drawImage(ribbon, 0, 0, 2, 128, i * w, y - h * .5, w + 1, h); } g.restore(); }
let moonC = null;
function moon(a) {      // a wheel of cheese: small over the village, huge when the tower gets there
  const big = smooth(21, 27.5, a), r = u * lerp(.46, 1.75, big), x = W / 2 + lerp(CW * .3, CW * .16, big), y = lerp(H * .235, H * .3, big) + Math.max(0, a - 28.5) * H * .09; if (y - r > H) return;
  if (!moonC) { const c = moonC = document.createElement('canvas'); c.width = c.height = 320; const q = c.getContext('2d'), gr = q.createRadialGradient(120, 110, 20, 160, 160, 150); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(.55, '#ffe27a'); gr.addColorStop(1, '#f2b23c'); q.fillStyle = gr; q.beginPath(); q.arc(160, 160, 148, 0, TAU); q.fill(); for (const [hx, hy, hr] of [[105, 110, 26], [205, 90, 18], [220, 190, 32], [130, 215, 22], [70, 180, 14], [170, 150, 12], [165, 265, 13], [262, 140, 12]]) { q.fillStyle = '#e09a2a'; q.beginPath(); q.ellipse(hx, hy, hr, hr * .92, 0, 0, TAU); q.fill(); q.fillStyle = '#f6c552'; q.beginPath(); q.ellipse(hx + hr * .14, hy + hr * .2, hr * .84, hr * .74, 0, 0, TAU); q.fill(); } }
  glow(x, y, r * 2.4, '#ffe9a0', .55); g.drawImage(moonC, x - r, y - r, r * 2, r * 2);
}
let cloudC = null;
function clouds(a, front) {
  if (a < 9 || a > 27) return;
  if (!cloudC) { cloudC = document.createElement('canvas'); cloudC.width = 360; cloudC.height = 184; const q = cloudC.getContext('2d'); for (const [x, y, r] of [[70, 105, 46], [130, 80, 62], [205, 70, 66], [275, 98, 52], [180, 115, 60], [110, 122, 40], [250, 122, 40]]) { const gr = q.createRadialGradient(x - r * .2, y - r * .35, r * .1, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, 'rgba(226,232,255,.8)'); gr.addColorStop(1, 'rgba(190,204,245,0)'); q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } }
  for (let i = 0; i < 11; i++) { if ((i % 3 === 0) !== front) continue; const l = 12.5 + i * .85, y = H * .42 - (l - a) * u * (front ? 1.25 : .8), w = u * (2.6 + hash(i) * 2.2) * (front ? 1.35 : 1), x = ((hash(i + 3) * (W + w * 2) + clock * (front ? 14 : 6) * (i % 2 ? 1 : -1)) % (W + w * 2) + W + w * 2) % (W + w * 2) - w; if (y < -w || y > H + w) continue; g.globalAlpha = front ? .42 : .8; g.drawImage(cloudC, x, y, w, w * .511); } g.globalAlpha = 1;
}
function skyThings(a) {
  const place = (l, k = .95) => H * .36 - (l - a) * u * k, side = i => W / 2 + (i % 2 ? -1 : 1) * CW * (.33 + .05 * hash(i));
  if (a > 7 && a < 22) for (let i = 0; i < 4; i++) { const im = img('sky/gift.webp'), y = place(10.5 + i * 2.6), x = side(i) + Math.sin(clock * .8 + i) * u * .18; if (!im || y < -u * 2 || y > H + u) continue; const sz = u * .52, rx = u * .5; g.strokeStyle = '#ffffffaa'; g.lineWidth = 1.2; for (const d of [-.9, 0, .9]) { g.beginPath(); g.moveTo(x + d * rx, y - u * .72); g.lineTo(x, y - sz * .3); g.stroke(); } for (let k = 0; k < 4; k++) { g.fillStyle = k % 2 ? '#fff3e6' : '#e0483f'; g.beginPath(); g.moveTo(x, y - u * 1.3); g.quadraticCurveTo(x + (k - 2) * rx * .62, y - u * 1.25, x + (k - 2) * rx * .5, y - u * .7); g.lineTo(x + (k - 1) * rx * .5, y - u * .7); g.quadraticCurveTo(x + (k - 1) * rx * .62, y - u * 1.25, x, y - u * 1.3); g.fill(); } g.drawImage(im, x - sz / 2, y - sz * .45, sz, sz * im.naturalHeight / im.naturalWidth); }
  if (a > 15 && a < 32) for (let i = 0; i < 7; i++) { const im = img('sky/star.webp'), y = place(20 + i * 1.05), x = side(i) + (hash(i) - .5) * u; if (!im || y < -u || y > H + u) continue; const sz = u * (.32 + .22 * hash(i + 2)); glow(x, y, sz * 1.5, '#ffe58a', .5); g.save(); g.translate(x, y); g.rotate(Math.sin(clock + i) * .2); g.drawImage(im, -sz / 2, -sz / 2, sz, sz); g.restore(); }
  if (a > 26) for (let i = 0; i < 12; i++) { const y = place(33 + i * 1.7, .8), im = img(i % 3 === 2 ? 'sky/cheese.webp' : i % 2 ? 'sky/b11.webp' : 'sky/b15.webp'); if (!im || y < -u * 2 || y > H + u * 2) continue; const sz = u * (.8 + hash(i) * .9), x = side(i) + (hash(i + 5) - .5) * u * .8; glow(x, y, sz * .9, i % 2 ? '#ffb0d8' : '#c9a0ff', .35); g.save(); g.translate(x, y); g.rotate(Math.sin(clock * .3 + i) * .35); g.drawImage(im, -sz / 2, -sz * .37, sz, sz * im.naturalHeight / im.naturalWidth); g.restore(); }
}
// Village backdrop tiles, painted once per size.
let tiles = null;
function makeTiles() {
  const tw = Math.max(900, Math.ceil(W)), mk = (h, f) => { const c = document.createElement('canvas'); c.width = tw * dpr; c.height = Math.ceil(h * dpr); const q = c.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); f(q, tw, h); return {c, w: tw, h}; };
  const ridge = (q, w, h, n, col, cap, y0, amp, seed) => { for (let i = -1; i <= n; i++) { const pw = w / n, x = i * pw + hash((i + n) % n + seed) * pw * .4, k = .55 + .45 * hash((i + n) % n + seed + 9), top = y0 - amp * k, hw = pw * (.75 + .3 * k); for (const o of [-w, 0, w]) { const gr = q.createLinearGradient(0, top, 0, h); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); q.fillStyle = gr; q.beginPath(); q.moveTo(x + o - hw, h); q.lineTo(x + o, top); q.lineTo(x + o + hw, h); q.fill(); q.fillStyle = cap; const d = amp * k * .34; q.beginPath(); q.moveTo(x + o, top); q.lineTo(x + o + hw * d / (h - top), top + d); q.lineTo(x + o + hw * .3 * d / (h - top), top + d * .72); q.lineTo(x + o, top + d * 1.15); q.lineTo(x + o - hw * .45 * d / (h - top), top + d * .7); q.lineTo(x + o - hw * d / (h - top), top + d); q.fill(); } } };
  const far = mk(u * 3.2, (q, w, h) => { ridge(q, w, h, 6, ['#6a74b8', '#c7a9cc'], '#eef0ff', h, u * 2.9, 3); ridge(q, w, h, 9, ['#55629f', '#b79fc8'], '#dfe4ff', h, u * 1.8, 31); });
  const mid = mk(u * 1.7, (q, w, h) => {      // sleeping village and firs with lit windows
    q.fillStyle = '#3d4a86'; for (let i = 0; i < 9; i++) { const x = (i + .3 * hash(i)) * w / 9, ww = u * (.5 + .3 * hash(i + 3)), hh = u * (.34 + .2 * hash(i + 5)); q.fillStyle = '#3a4784'; q.fillRect(x, h - hh, ww, hh); q.fillStyle = '#e9eeff'; q.beginPath(); q.moveTo(x - ww * .12, h - hh); q.lineTo(x + ww / 2, h - hh - u * .36); q.lineTo(x + ww * 1.12, h - hh); q.fill(); q.fillStyle = '#ffd87a'; for (const k of [.2, .58]) { rr(x + ww * k, h - hh * .72, ww * .2, hh * .32, 2, q); q.fill(); } }
    for (let i = 0; i < 30; i++) { const x = (i + hash(i + 40)) * w / 30, hh = u * (.6 + .75 * hash(i + 50)), ww = hh * .42; for (let k = 0; k < 3; k++) { const y0 = h - hh * (1 - k * .27), y1 = y0 + hh * .46, m = ww * (.55 + k * .24); q.fillStyle = ['#2f5f6d', '#2a5667', '#254d60'][k]; q.beginPath(); q.moveTo(x, y0); q.lineTo(x + m, y1); q.lineTo(x - m, y1); q.fill(); q.fillStyle = '#e8f1ffcc'; q.beginPath(); q.moveTo(x, y0); q.lineTo(x + m * .5, y0 + hh * .2); q.lineTo(x + m * .1, y0 + hh * .15); q.lineTo(x - m * .42, y0 + hh * .19); q.fill(); } } });
  tiles = {far, mid};
}
function tile(t, y, shift) { const x = -(((shift % t.w) + t.w) % t.w); for (let k = 0; k * t.w + x < W; k++) g.drawImage(t.c, x + k * t.w, y - t.h, t.w + .5, t.h); }
const GAP = 2.15;
function lights(x0, y0, x1, y1, sag, n, seed) { g.strokeStyle = '#2a2f5a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); g.stroke(); const cols = ['#ff6a5a', '#ffd45a', '#7ee6a0', '#7ac8ff', '#ff9ad0']; for (let i = 1; i < n; i++) { const t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + x1) / 2 + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * ((y0 + y1) / 2 + sag * 2) + t * t * y1, c = cols[(i + seed) % 5], on = reduce ? 1 : .65 + .35 * Math.sin(clock * 2.4 + i * 1.7 + seed); glow(x, y + u * .05, u * .2, c, .75 * on); g.fillStyle = c; g.beginPath(); g.ellipse(x, y + u * .055, u * .036, u * .055, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffffcc'; g.beginPath(); g.arc(x - u * .01, y + u * .035, u * .012, 0, TAU); g.fill(); } }
function village() {
  const z = cam.z, fy = feetY(), hz = fy - .62 * u * z; if (hz > H + u * 5) return; if (!tiles) makeTiles();
  g.save(); const drift = (1 - .45) * cam.y * u * z;      // the far hills sink more slowly than the ground
  g.globalAlpha = .95; tile(tiles.far, hz - drift * .55 + u * .25, ground * u * .12); g.globalAlpha = 1; tile(tiles.mid, hz - drift * .25 + u * .12, ground * u * .32);
  // ground
  const gy = hz - u * .1, gr = g.createLinearGradient(0, gy, 0, H); gr.addColorStop(0, '#cfd8f6'); gr.addColorStop(.25, '#eef3ff'); gr.addColorStop(1, '#a9b9e6'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, H); g.lineTo(0, gy); for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, gy + Math.sin((x + ground * u * .55) * .011) * u * .07 + Math.sin((x + ground * u * .55) * .027) * u * .03); g.lineTo(W, H); g.fill();
  // houses along the road, with warm windows and lights strung between the lamps
  const span = GAP * PROPS.length, k = u * z * .82, s0 = ground * .55, tops = []; const i0 = Math.floor((s0 - W / k / 2 - 2) / GAP), i1 = Math.ceil((s0 + W / k / 2 + 2) / GAP);
  for (let i = i0; i <= i1; i++) { const key = PROPS[((i % PROPS.length) + PROPS.length) % PROPS.length], ph = PROP_H[key] * k, x = W / 2 + (i * GAP + .9 - s0) * k; prop(key, x, hz + u * .14 * z, ph, true); if (key === 'lamp') tops.push([x, hz + u * .14 * z - ph * .92]); }
  for (let i = 1; i < tops.length; i++) if (tops[i][0] - tops[i - 1][0] < span * k) lights(tops[i - 1][0], tops[i - 1][1], tops[i][0], tops[i][1], u * .34 * z, 15, i);
  // the road: a softer band the cat walks on, with old footprints
  g.fillStyle = '#ffffff66'; g.beginPath(); g.ellipse(W / 2, fy + u * .1 * z, W * .75, u * .34 * z, 0, 0, TAU); g.fill();
  g.fillStyle = '#8fa3d877'; for (const p of prints) { const x = X0() + (p.x - ground) * u * z, y = fy + (p.k ? .09 : -.0) * u * z + u * .05; if (x > -20 && x < W + 20) { g.beginPath(); g.ellipse(x, y, u * .07 * z, u * .032 * z, 0, 0, TAU); g.fill(); } }
  for (let i = 0; i < 26; i++) { const x = ((hash(i) * W * 1.3 - ground * u * z) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * .15, y = lerp(fy + u * .35, H, hash(i + 60)), tw = reduce ? .6 : Math.max(0, Math.sin(clock * 1.7 + i * 2.1)); g.globalAlpha = tw * .9; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 1.2, y - 1.2); g.lineTo(x + 4, y); g.lineTo(x + 1.2, y + 1.2); g.lineTo(x, y + 4); g.lineTo(x - 1.2, y + 1.2); g.lineTo(x - 4, y); g.lineTo(x - 1.2, y - 1.2); g.fill(); }
  g.restore();
}
function prop(key, x, y, h, dim) {
  const im = dim ? tinted(`scene/${key}.webp`, 'rgba(58,62,140,.2)') : img(`scene/${key}.webp`); if (!im) return; const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, w = h * iw / ih; if (x + w < 0 || x - w > W) return;
  if (key !== 'lamp' && key !== 'pines' && key !== 'snowcat') glow(x, y - h * .3, h * .62, '#ffc46a', dim ? .34 : .3); if (key === 'lamp') glow(x, y - h * .78, h * .6, '#cfe6ff', .5);
  g.drawImage(im, x - w / 2, y - h, w, h);
  if (key === 'pines' || key === 'honeyhouse' || key === 'berryhouse') { g.fillStyle = '#e4ebfd'; g.beginPath(); g.ellipse(x, y + h * .04, w * .72, h * .27, 0, Math.PI, 0); g.lineTo(x + w * .72, y + h * .1); g.lineTo(x - w * .72, y + h * .1); g.fill(); } else { g.fillStyle = '#eef3ff'; g.beginPath(); g.ellipse(x, y + h * .015, w * .62, h * .07, 0, 0, TAU); g.fill(); }
}
function snowfall(dt, front) {
  if (!flakes) flakes = Array.from({length: 90}, (_, i) => ({x: hash(i), y: hash(i + 99), d: .35 + .65 * hash(i + 33), p: hash(i) * 6}));
  const wind = s.w ? Math.sign(s.w) * 2.2 : 0, thin = 1 - .75 * smooth(20, 30, sky.a);
  for (const f of flakes) { const near = f.d > .82; if (near !== front) continue; if (!paused()) { f.y += dt * (.05 + .1 * f.d); f.x += dt * (Math.sin(clock * .7 + f.p) * .012 + wind * .3 * f.d); if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } f.x = (f.x + 1) % 1; } g.globalAlpha = (near ? .55 : .3 + .6 * f.d) * thin; g.fillStyle = '#fff'; g.beginPath(); g.arc(f.x * W, f.y * H, near ? u * .07 * f.d : 1 + f.d * 1.7, 0, TAU); g.fill(); } g.globalAlpha = 1;
}
const paused = () => mode === 'pause' || mode === 'help';

// close to the camera: drifts and a few things half out of the picture
const NEAR = ['scene/pines.webp', 'sky/gift.webp', 'treats/yulelog.webp', 'scene/pines.webp', 'treats/catbread.webp', 'scene/snowcat.webp', 'scene/pines.webp', 'sky/cheese.webp'];
function foreground() {
  const z = cam.z, fy = feetY(); if (fy > H * 1.15) return; const sh = ground * u * 1.7, y0 = H - u * .95 + (fy - H * FEET) * 1.3;
  for (let k = 0; k < 2; k++) { const yy = y0 + k * u * .5, gr = g.createLinearGradient(0, yy, 0, yy + u * 1.4); gr.addColorStop(0, k ? '#dfe7fd' : '#c3cff3'); gr.addColorStop(1, k ? '#98a9dc' : '#a5b5e4'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, H + u * 2); for (let x = 0; x <= W + 20; x += 20) { const q = (x + sh * (1 + k * .3)) / u; g.lineTo(x, yy + Math.sin(q * .55 + k * 2) * u * .16 + Math.sin(q * 1.3 + k) * u * .06); } g.lineTo(W, H + u * 2); g.fill();
    if (!k) { const gap = u * 3.1, i0 = Math.floor(sh / gap) - 1; for (let i = i0; i * gap - sh < W + gap; i++) { const key = NEAR[((i % NEAR.length) + NEAR.length) % NEAR.length], im = tinted(key, 'rgba(40,46,120,.3)'); if (!im) continue; const tree = key.includes('pines'), h = u * (tree ? 1.9 : key.includes('snowcat') ? 1.15 : .8), w = h * im.width / im.height, x = i * gap - sh + hash(i) * u; g.drawImage(im, x, y0 + u * (tree ? 1.32 : .68) - h, w, h); } } }
}

// ---------------------------------------------------------------- actors
function loaf(kind, x, y, w, a = 0, alpha = 1, sq = 0) {      // y: where the loaf rests
  const im = img(breadKey(kind)); g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(a); g.scale(1 + sq * .5, 1 - sq);
  if (im) { const h = w * im.naturalHeight / im.naturalWidth; g.drawImage(im, -w / 2, -h, w, h); } else { g.fillStyle = T.MATERIALS[kind].color; rr(-w / 2, -w * .5, w, w * .5, w * .16); g.fill(); } g.restore();
}
const CAT_BOX = {still: [420, 18, 394], run: [244, 13, 231]};
function cat(x, y, z, walking, f) {
  const run = walking && !reduce, key = run ? 'run' + String(Math.floor(walkClock * 14) % 12).padStart(2, '0') : f === 'happy' ? 'cheer' : f === 'cry' ? 'ouch' : 'idle', im = img(`cat/${key}.webp`), hh = BASE * z;
  g.fillStyle = 'rgba(50,64,130,.22)'; g.beginPath(); g.ellipse(x, y + z * .02, z * .52, z * .1, 0, 0, TAU); g.fill();
  if (!im) { g.fillStyle = '#ffb54a'; g.beginPath(); g.ellipse(x, y - hh * .45, z * .4, hh * .45, 0, 0, TAU); g.fill(); return; }
  const [sz, top, feet] = CAT_BOX[run ? 'run' : 'still'], k = hh / (feet - top), d = sz * k, bob = run ? Math.abs(Math.sin(walkClock * 11)) * z * .035 : Math.sin(clock * 2.4) * z * .008;
  g.save(); g.translate(x, y - bob * .4); if (run) g.scale(-1, 1); g.drawImage(im, -d / 2, -feet * k, d, d); g.restore();
  if (f === 'tense') { g.fillStyle = '#8fd3ff'; for (const [dx, dy, r] of [[.42, .82, .07], [.52, .68, .05]]) { g.beginPath(); g.moveTo(x + z * dx, y - hh * dy - z * r * 1.6); g.quadraticCurveTo(x + z * (dx + r), y - hh * dy, x + z * dx, y - hh * dy + z * r * .5); g.quadraticCurveTo(x + z * (dx - r), y - hh * dy, x + z * dx, y - hh * dy - z * r * 1.6); g.fill(); } }
}
function tray(x, y, z, a) { g.save(); g.translate(x, y); g.rotate(a * .55); const w = z * 1.26, h = z * .13; g.fillStyle = '#6f4322'; rr(-w / 2, -h * .3, w, h * 1.15, h * .5); g.fill(); const gr = g.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, '#f0c98e'); gr.addColorStop(1, '#b9824c'); g.fillStyle = gr; rr(-w / 2, -h * .62, w, h * 1.05, h * .5); g.fill(); g.fillStyle = '#d8433b'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * w * .46, 0, h * .3, 0, TAU); g.fill(); } g.restore(); }
function tower(dt) {
  const z = cam.z * u, x = X0(), fy = feetY(), f = T.face(s), walking = mode === 'play' && s.phase === 'walk';
  cat(x, fy, z, walking, f); if (s.phase === 'result' && debris.length > 2) return; tray(x, fy - BASE * z, z, s.theta);
  const pts = chain(), n = s.layers.length;
  if (s.fever > 0 && !reduce) glow(pts.top[0], (pts.top[1] + fy - BASE * z) / 2, z * 1.7, '#ffcf4a', .28 + .1 * Math.sin(clock * 9));
  s.layers.forEach((l, i) => { const p = pts[i]; if (p.y < -z * 2 || p.y - z * 2 > H) return; let dy = 0, sq = 0; if (i === n - 1 && drop) { const t = drop.t / .1; if (t < 1) dy = -drop.from * (1 - t * t); } else if (land > .08 && !reduce) { const q = (land - .08) - (n - 1 - i) * .022; if (q > 0 && q < .28) sq = Math.sin(q / .28 * Math.PI) * .2 * Math.max(0, 1 - (n - 1 - i) * .16); } if (i === n - 1 && land > .1 && land < .38) sq = Math.sin((land - .1) / .28 * Math.PI) * .22; loaf(l.kind, p.x, p.y + dy + PITCH * .16 * z, p.w, p.a, 1, sq); });
  // how far is too far: dotted lines at ±32°, only when it matters
  const lean = Math.abs(s.theta) / R.collapseAngle, al = mode === 'play' && s.phase !== 'result' && s.phase !== 'arrive' ? smooth(.42, .8, lean) : 0;
  if (al > 0) { const sg = Math.sign(s.theta), len = Math.min((towerHeight() - BASE) * z + z * .5, H), bx = x, by = fy - BASE * z; g.save(); g.globalAlpha = al; g.strokeStyle = s.over > 0 ? '#ff4a4a' : '#ff8a7a'; g.lineWidth = Math.max(3, u * .055); g.setLineDash([u * .14, u * .11]); g.lineDashOffset = -clock * 20; g.beginPath(); g.moveTo(bx + Math.sin(sg * R.collapseAngle) * z * .8, by - Math.cos(R.collapseAngle) * z * .8); g.lineTo(bx + Math.sin(sg * R.collapseAngle) * len, by - Math.cos(R.collapseAngle) * len); g.stroke(); g.setLineDash([]); g.restore(); }
}
function customer() {
  if (s.phase === 'arrive' || s.phase === 'result' || mode === 'title') return; const c = T.customer(s), z = cam.z * u, side = c.side, k = s.approach > 0 ? ease(1 - s.approach / R.approachSeconds) : 1; if (s.tutorial === 1) return;
  const x = X0() + side * (Math.min(CW * .36, z * 1.75) + (1 - k) * z * 2.2), y = feetY() + z * .06, im = img(`customers/${c.id}.webp`); if (!im || y - z * 2 > H) return;
  const h = z * 1.28, w = h * im.naturalWidth / im.naturalHeight, hop = s.approach > 0 && !reduce ? Math.abs(Math.sin((1 - k) * 14)) * z * .12 : s.phase === 'walk' && !reduce ? Math.abs(Math.sin(walkClock * 7)) * z * .06 : 0, flip = c.id === 'chorong' && side > 0;
  g.fillStyle = 'rgba(50,64,130,.2)'; g.beginPath(); g.ellipse(x, y, w * .42, z * .08, 0, 0, TAU); g.fill();
  g.save(); g.translate(x, y - hop); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore();
  if (s.impatient && s.phase === 'catch') text('!', x, y - h - u * .22, u * .55, '#ff5a5a', {stroke: '#fff'});
  bubbleAt = [x, y - h, side];
}
let bubbleAt = null;
function bubble() {
  if (!bubbleAt || s.phase === 'result' || s.phase === 'offer' || s.phase === 'arrive') return; const [x, hy, side] = bubbleAt, c = T.customer(s);
  if (bubbleT > 0 && bubbleT < 2.8 && !s.tutorial) { const t = bubbleT, p = back(t / .25), a = t > 2.4 ? 1 - (t - 2.4) / .4 : 1, tx = cBubble(c), px = u * .25; g.save(); g.globalAlpha = a; g.font = font(px); const tw = g.measureText(tx).width + u * .5, th = u * .52; let bx = clamp(x - tw / 2 - side * u * .2, L0 + 8, L0 + CW - tw - 8); const by = hy - th - u * .22; g.translate(x, by + th); g.scale(p, p); g.translate(-x, -by - th); g.fillStyle = '#fff'; g.strokeStyle = '#c98a5a'; g.lineWidth = 2; rr(bx, by, tw, th, th * .42); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - u * .1, by + th - 1.5); g.lineTo(x, by + th + u * .15); g.lineTo(x + u * .1, by + th - 1.5); g.fill(); text(tx, bx + tw / 2, by + th * .53, px, '#5a3420'); g.restore(); }
}
const treeAt = () => [X0() + 2.05 * u * cam.z, feetY() + .02 * u * cam.z, 3.4 * u * cam.z];
const treeStar = () => { const [x, y, h] = treeAt(); return [x + h * .0, y - h * .94]; };
function treeHouse() {
  if (!(s.phase === 'arrive' || (s.phase === 'result' && s.result.delivered && !s.result.toppled))) return; const [x, y, h] = treeAt(), im = img('scene/tree.webp'); if (!im) return; const w = h * im.naturalWidth / im.naturalHeight, k = s.lit / R.bulbs;
  glow(x, y - h * .5, h * (.5 + .35 * k), '#ffce6a', .2 + .5 * k); g.drawImage(k < 1 ? tinted('scene/tree.webp', 'rgba(24,30,90,.34)') : im, x - w / 2, y - h, w, h); if (k > 0 && k < 1) { g.globalAlpha = k; g.drawImage(im, x - w / 2, y - h, w, h); g.globalAlpha = 1; }
  for (let i = 0; i < s.lit; i++) { const row = Math.floor(i / 5), f = ((row % 2 ? 4 - i % 5 : i % 5) + .5) / 5, half = w * [.42, .33, .25, .15][row], bx = x - half + f * half * 2, by = y - h * [.45, .57, .69, .8][row] + Math.sin(f * Math.PI) * h * .03; glow(bx, by, h * .07, ['#fff1a8', '#ff9a8a', '#a8ffc8', '#a8d8ff'][i % 4], .9); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(bx, by, h * .014, 0, TAU); g.fill(); }
  if (k >= 1) { const [sx, sy] = treeStar(); glow(sx, sy, h * .3, '#ffe58a', .8); }
  const c = T.customer(s), ci = img(`customers/${c.id}.webp`); if (ci) { const ch = u * cam.z * 1.15, cw = ch * ci.naturalWidth / ci.naturalHeight, hop = k >= 1 && !reduce ? Math.abs(Math.sin(clock * 7)) * ch * .12 : 0; g.drawImage(ci, x - w * .78 - cw / 2, y + u * .1 - ch - hop, cw, ch); }
}
function swingLoaf() {
  if (mode !== 'play' || s.phase !== 'catch' || !(s.cells > 0) || s.hold > 0 || s.approach > 0) return; const kind = T.nextKind(s), m = T.MATERIALS[kind], show = reduce ? 1 : back(s.cells / .22), tx = T.targetX(s), x = T.swingX(s), w = BW * m.width * u * cam.z, p = swingPoint(x), near = Math.abs(x - tx) <= T.perfectWindow(s) * 1.5;
  if (tx !== 0) { const q = swingPoint(tx); loaf(kind, q[0], topPoint()[1] + u * .02, w, s.theta, .45 * show); }
  if (near && (s.tutorial || s.customer === 0)) { glow(p[0], p[1] - w * .3, w * .95, '#ffe26a', .85); }
  if (T.MATERIALS[kind].treat) glow(p[0], p[1] - w * .4, w * 1.05, '#ffe9a0', .5 + .2 * Math.sin(clock * 5));
  loaf(kind, p[0], p[1], w * show, Math.cos(s.swing * TAU) * .09, 1);
  if (s.tutorial === 2 && near) text(TX.now, p[0], p[1] - w * 1.05, u * .5, '#ffd23c', {stroke: '#7a2a1a'});
}
function weather(dt) {
  const e = s.env, z = cam.z * u, fy = feetY();
  if (e && e.type === 'ice') { const warn = e.t < R.warnSeconds, px = warn ? X0() + z * 2.4 * (1 - e.t) : X0(); g.save(); g.globalAlpha = warn && !reduce ? .55 + .45 * Math.sin(e.t * 26) : 1; g.fillStyle = '#8fd3ff'; g.beginPath(); g.ellipse(px, fy + z * .06, z * 1.25, z * .2, 0, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#ffffff99'; g.beginPath(); g.ellipse(px - z * .4, fy + z * .02, z * .3, z * .035, -.1, 0, TAU); g.fill(); g.restore(); const fr = g.createLinearGradient(0, H, 0, H * .55); fr.addColorStop(0, `rgba(170,220,255,${warn ? .4 : .55})`); fr.addColorStop(1, 'rgba(170,220,255,0)'); g.fillStyle = fr; g.fillRect(0, H * .55, W, H * .45); }
  if (e && e.type === 'gust' && e.t < R.warnSeconds + R.gust.seconds) { const d = -e.side, on = reduce || Math.floor(e.t * 8) % 2 === 0; if (on) for (let k = 0; k < 3; k++) { const ax = W / 2 - d * CW * .36 + d * k * u * .42, ay = H * .3; g.fillStyle = `rgba(255,255,255,${.95 - k * .22})`; g.beginPath(); g.moveTo(ax + d * u * .32, ay); g.lineTo(ax - d * u * .04, ay - u * .24); g.lineTo(ax + d * u * .07, ay); g.lineTo(ax - d * u * .04, ay + u * .24); g.fill(); } }
  for (const p of puffs) { if (!paused()) { p.t += dt; p.x += p.v * dt; p.y += Math.sin(p.t * 6 + p.ph) * .7; } if (p.leaf) { g.fillStyle = '#e0705a'; g.beginPath(); g.ellipse(p.x, p.y, 6, 3, p.t * 5, 0, TAU); g.fill(); } else { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.v * .055, p.y); g.stroke(); } } puffs = puffs.filter(p => p.t < 1.7);
}
function drawDebris(dt) {
  const fy = feetY() + u * .1; for (const d of debris) { if (!paused()) { d.t += dt; d.vy += u * 17 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += d.va * dt; if (d.y > fy && d.vy > 0) { d.y = fy; d.vy *= -.38; d.vx *= .6; d.va *= .5; if (Math.abs(d.vy) < u * .8) { d.vy = 0; d.va = 0; d.vx = 0; } else burst(d.x, d.y, 5, ['#fff', '#e6eeff'], 60); } } const m = T.MATERIALS[d.kind], w = BW * m.width * u * d.z, im = img(breadKey(d.kind)); if (!im) continue; const h = w * im.naturalHeight / im.naturalWidth; g.save(); if (s.phase !== 'result') g.globalAlpha = clamp(2.2 - d.t, 0, 1); g.translate(d.x, d.y - h * .45); g.rotate(d.a); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  if (s.phase !== 'result') debris = debris.filter(d => d.t < 2.2);
}

// ---------------------------------------------------------------- hints
function hand(x, y, sz, a = 0) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#fff'; g.strokeStyle = '#5a3420'; g.lineWidth = Math.max(2, sz * .07); g.lineJoin = 'round'; rr(-sz * .13, -sz * .62, sz * .26, sz * .75, sz * .13); g.fill(); g.stroke(); rr(-sz * .32, -sz * .12, sz * .66, sz * .52, sz * .2); g.fill(); g.stroke(); g.fillStyle = '#d8433b'; rr(-sz * .28, sz * .34, sz * .58, sz * .24, sz * .06); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-sz * .1, -sz * .16, sz * .2, sz * .12); g.restore(); }
function arrow(x, y, d, sz, al) { g.save(); g.globalAlpha = al; g.fillStyle = '#ffd23c'; g.strokeStyle = '#7a3a12'; g.lineWidth = sz * .1; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + d * sz * .55, y); g.lineTo(x, y - sz * .5); g.lineTo(x, y - sz * .2); g.lineTo(x - d * sz * .5, y - sz * .2); g.lineTo(x - d * sz * .5, y + sz * .2); g.lineTo(x, y + sz * .2); g.lineTo(x, y + sz * .5); g.closePath(); g.stroke(); g.fill(); g.restore(); }
function steer(dt) {      // which way to push, shown whenever a new player needs it
  const lean = Math.sign(s.theta) || 1, a = Math.abs(s.theta), need = s.tutorial === 1 || (s.tutorial === 3 && a > 3 * DEG) || (a > (s.customer < 2 ? 11 : 20) * DEG && s.phase !== 'offer' && s.phase !== 'arrive' && s.phase !== 'result');
  steerHint += ((need ? 1 : 0) - steerHint) * (1 - Math.exp(-dt / .09)); if (steerHint < .02 || s.phase === 'result') return;
  const pulse = reduce ? 1 : 1 + .14 * Math.sin(clock * 11), by = feetY() - BASE * u * cam.z - u * .5, y = clamp(by, H * .3, H * .66), x = W / 2 + lean * Math.min(CW * .36, u * 1.7);
  arrow(x, y, lean, u * .72 * pulse, steerHint);
  if (s.tutorial === 1 || s.tutorial === 3) { g.globalAlpha = steerHint; const py = coachTop() - u * .78; if (keyboardUser) { const k = lean > 0 ? 'ArrowRight' : 'ArrowLeft', d = Math.floor(clock * 2.6) % 2 === 0; keycap('ArrowLeft', W / 2 - u * .55, py, u * .7, k === 'ArrowLeft' && d); keycap('ArrowRight', W / 2 + u * .55, py, u * .7, k === 'ArrowRight' && d); if (k === 'ArrowRight') glow(W / 2 + u * .55, py, u * .7, '#ffd23c', .5); else glow(W / 2 - u * .55, py, u * .7, '#ffd23c', .5); } else { const ph = reduce ? .6 : (clock * .85) % 1, hx = W / 2 + lean * (ease(ph / .7) * u * 1.3 - u * .4); g.fillStyle = '#ffffff55'; rr(W / 2 - u * 1.2, py - u * .1, u * 2.4, u * .2, u * .1); g.fill(); g.globalAlpha = steerHint * Math.min(1, ph / .12, (1 - ph) / .2); hand(hx, py + u * .1, u * .8, lean * .12); } g.globalAlpha = 1; }
}
const coachTop = () => H - SAB - u * .3 - u * 1.18;
function coach() {
  let lines = null, st = 0, a = 1; const K = keyboardUser; if (s.phase === 'result') return;
  if (s.tutorial === 1) { lines = K ? TX.t1k : TX.t1; st = 1; } else if (s.tutorial === 2) { const go = T.ready(s) && s.cells > .15; lines = go ? (K ? TX.t2k : TX.t2) : TX.t1b; st = 2; } else if (s.tutorial === 3) { lines = K ? TX.t3k : TX.t3; st = 3; } else if (coachDone > 0 && coachDone < 4.5) { lines = TX.t4; st = 4; a = Math.min(1, (4.5 - coachDone) / .4); } if (!lines) return;
  const w = Math.min(CW * .94, u * 5.4), h = u * 1.18, x = W / 2 - w / 2, y = coachTop(); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,14,50,.35)'; rr(x, y + 5, w, h, u * .28); g.fill(); g.fillStyle = '#fff6e2'; rr(x, y, w, h, u * .28); g.fill(); g.lineWidth = 3; g.strokeStyle = '#d8433b'; g.stroke(); g.strokeStyle = '#e7bd8d'; g.lineWidth = 1.5; g.setLineDash([6, 5]); rr(x + 6, y + 6, w - 12, h - 12, u * .22); g.stroke(); g.setLineDash([]);
  text(lines[0], W / 2, y + h * .33, u * .34, '#c23a30', {max: w * .86}); text(lines[1], W / 2, y + h * .68, u * .27, '#5a3420', {max: w * .9});
  for (let i = 1; i <= 3; i++) { const cx = W / 2 + (i - 2) * u * .5, on = i < st || st === 4, cur = i === st; g.fillStyle = on ? '#2f7d58' : cur ? '#d8433b' : '#cdb79a'; g.beginPath(); g.arc(cx, y, u * .17, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff6e2'; g.stroke(); if (on) { g.strokeStyle = '#fff'; g.lineWidth = u * .04; g.beginPath(); g.moveTo(cx - u * .07, y); g.lineTo(cx - u * .015, y + u * .055); g.lineTo(cx + u * .08, y - u * .06); g.stroke(); } else text(String(i), cx, y + u * .01, u * .2, '#fff'); }
  g.restore();
  if (s.tutorial === 2 && T.ready(s) && s.cells > .15) { const py = y - u * .82; if (K) keycap('Space', W / 2, py, u * .62, Math.floor(clock * 2.4) % 2 === 0); else { const ph = (clock * 1.3) % 1, dn = ph < .35; if (dn) { g.strokeStyle = `rgba(255,255,255,${1 - ph / .35})`; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, py - u * .32, u * (.15 + ph), 0, TAU); g.stroke(); } hand(W / 2, py + (dn ? u * .02 : u * .12), u * .8); } }
}

// ---------------------------------------------------------------- HUD
function hud(dt) {
  if (s.phase === 'result') return; const top = SAT + 10, x = L0 + 12, n = s.layers.length, big = u * .78 * (land > 0 && land < .25 ? 1 + .25 * Math.sin(land / .25 * Math.PI) : 1);
  text(String(n), x, top + u * .4, big, '#fff', {align: 'left', stroke: '#1a2050', sw: .1}); g.font = font(big); const nw = g.measureText(String(n)).width; text(TX.layers, x + nw + u * .1, top + u * .53, u * .28, '#fff', {align: 'left', stroke: '#1a2050', sw: .12});
  if (!T.overtime(s) || s.phase === 'offer' && !s.extra) for (let i = 0; i < R.hearts; i++) { const on = i < s.hearts, k = heartPop > 0 && heartPop < .5 && i === s.hearts ? 1 + Math.sin(heartPop / .5 * Math.PI) * .9 : 1, hx = x + u * .17 + i * u * .4, hy = top + u * 1.02; heart(hx, hy, u * .19 * k, '#1a2050'); heart(hx, hy, u * .145 * k, on ? '#ff5a5f' : k > 1 ? '#fff' : '#5a6090'); if (on) { g.fillStyle = '#ffffffaa'; g.beginPath(); g.arc(hx - u * .055, hy - u * .04, u * .028, 0, TAU); g.fill(); } }
  else if (s.pot) text(`${TX.pot} +${s.pot}`, x, top + u * 1.02, u * .34, '#ffd23c', {align: 'left', stroke: '#5a2a10', sw: .13});
  // the order: customer and 7 loaves
  if (!T.overtime(s)) { const c = T.customer(s), pw = u * 2.1, ph = u * .42, px = W / 2 - pw / 2 + u * .24, py = top + u * .8; g.fillStyle = 'rgba(16,22,70,.55)'; rr(px, py, pw, ph, ph / 2); g.fill(); for (let i = 0; i < R.legs; i++) { const cx = px + ph * .95 + i * (pw - ph * 1.35) / (R.legs - 1) * .98, cy = py + ph / 2, on = i < s.leg + (s.phase === 'walk' ? 1 : 0); g.fillStyle = on ? '#ffc85a' : '#ffffff33'; g.beginPath(); g.ellipse(cx, cy, u * .095, u * .075, 0, 0, TAU); g.fill(); if (on) { g.fillStyle = '#e09a3a'; g.beginPath(); g.ellipse(cx, cy + u * .025, u * .095, u * .045, 0, 0, Math.PI); g.fill(); } } face(c, px + u * .06, py + ph / 2, u * .33); }
  // streak stars
  const lit = s.fever > 0 ? R.feverAfter : s.streak % R.feverAfter; if (lit > 0) for (let i = 0; i < R.feverAfter; i++) { const sx = L0 + CW - 12 - u * .14 - (R.feverAfter - 1 - i) * u * .27, sy = top + u * (s.tutorial ? 1.66 : 1.45); starPath(sx, sy, u * .13); g.fillStyle = i < lit ? s.fever > 0 ? `hsl(${42 + 8 * Math.sin(clock * 12 + i)},100%,60%)` : '#ffd23c' : '#ffffff2e'; g.fill(); }
  const bs = Math.max(34, u * .62); icon('pause', 'pause', L0 + CW - bs - 8, top - 2, bs, () => { mode = 'pause'; letGo(); sfx('S04', 'ui'); }); icon('mute', muted ? 'sound-off' : 'sound-on', L0 + CW - bs * 2 - 12, top - 2, bs, () => { setMuted(!muted); sfx('S02', 'ui'); });
  if (s.tutorial) { const w = u * 1.15, h = Math.max(30, u * .42); pill('skip', TX.skip, L0 + CW - w - 8, top + bs + 8, w, h, 'cream', () => { store.set(TUT_KEY, '1'); s.tutorial = 0; s.wantTutorial = false; sfx('S03', 'ui'); }); }
}
function face(c, x, y, r) { const im = img(`customers/${c.id}.webp`); g.fillStyle = '#fff3da'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); if (im) { g.save(); g.beginPath(); g.arc(x, y, r * .92, 0, TAU); g.clip(); const w = r * 2.05, sc = w / im.naturalWidth, oy = c.id === 'pureum' ? .12 : 0; g.drawImage(im, x - w / 2, y - r * .92 - oy * r, w, im.naturalHeight * sc); g.restore(); } g.lineWidth = 2.5; g.strokeStyle = '#c23a30'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
const POPC = {perfect: '#ffd23c', good: '#8df0b0', miss: '#ffa59a', fever: '#ff9a3c', combo: '#ffb3d1', treat: '#fff0b8', save: '#ffc37a', sky: '#bfe3ff', ice: '#a8e4ff', gust: '#e6f0ff', arrive: '#ffe27a'};
function popupDraw(dt) {
  for (const p of popups) { if (!paused()) p.a += dt; if (p.a < 0) continue; const life = p.kind === 'sky' || p.kind === 'arrive' ? 1.9 : 1.05; if (p.slot == null) { const used = popups.filter(q => q !== p && q.slot != null && q.a >= 0 && q.a < .75).map(q => q.slot); let k = 0; while (used.includes(k)) k++; p.slot = k; } const k = reduce ? 1 : back(p.a / .2), al = clamp((life - p.a) / .3, 0, 1), px = u * (p.px || (p.kind === 'perfect' ? .52 : .42)) * (p.px ? .5 : 1), y = H * (p.kind === 'sky' ? .2 : .29) - p.a * u * .28 - p.slot * u * .58; g.save(); g.globalAlpha = al; g.translate(W / 2, y); g.scale(k, k); text(p.t, 0, 0, px, POPC[p.kind] || '#fff', {stroke: '#4a1f2a', max: CW * .92, sw: .13}); g.restore(); }
  popups = popups.filter(p => p.a < 2);
}
function coinDraw(dt) { for (const c of coins) { if (!paused()) c.t += dt; if (c.t < 0) continue; const t = c.t / .55, k = t * t, x = lerp(c.x, L0 + u * .9, k), y = lerp(c.y, SAT + 10 + u, k) - Math.sin(t * Math.PI) * u * .8; const im = img('sky/star.webp'); if (im) g.drawImage(im, x - u * .13, y - u * .13, u * .26, u * .26); if (c.t >= .55 && !c.done) { c.done = true; sfx('S47', 'ui', {st: 4 + coins.indexOf(c), vol: .5, name: 'coin'}); } } coins = coins.filter(c => c.t < .55); }

// ---------------------------------------------------------------- the choice
function offer(dt) {
  if (s.phase !== 'offer') return; offerT += dt; const k = back((offerT - .1) / .3); g.fillStyle = `rgba(10,14,50,${.42 * clamp(offerT / .3, 0, 1)})`; g.fillRect(0, 0, W, H); const w = Math.min(CW * .94, u * 5.2), x = W / 2 - w / 2, bh = u * 1.12, y = H - SAB - u * .4 - bh * 2 - u * .26 + (1 - k) * u * 3;
  text(s.extra ? TX.offerMore(s.extra) : TX.offer, W / 2, y - u * 1.0, u * .4, '#fff', {stroke: '#1a2050', max: CW * .94}); text(s.pot ? TX.riskPot(s.pot) : TX.risk, W / 2, y - u * .45, u * .28, '#ffd9a0', {stroke: '#1a2050', max: CW * .92});
  const go = what => () => { if (offerT > .35) pick(what); }, kb = keyboardUser;
  const next = T.TREATS[s.extra % T.TREATS.length], wob = reduce ? 0 : Math.sin(clock * 5) * u * .03;
  pill('more', TX.more, x, y + wob, w, bh * 1.12, 'red', go('more'), {sub: `${TX.morePot(T.potNext(s))}  ·  ${mName(next)}`, key: kb ? 'Space' : null, pad: bh * 1.0}); if (!kb) loaf(next, x + bh * .66, y + wob + bh * .95, bh * .86, Math.sin(clock * 3) * .1);
  pill('deliver', TX.deliver, x, y + bh * 1.12 + u * .24, w, bh * .92, 'green', go('deliver'), {sub: s.pot ? TX.deliverPot(s.pot) : TX.deliverNo, key: kb ? 'Enter' : null});
}

// ---------------------------------------------------------------- result cards (the main game's painted frames)
const FR = {U03: {title: [.44, .165, .52], seal: [.833, .183, .088], plate: [.275, .575], f1: [.608, .703], f2: [.72, .797], btn: [.817, .925]}, U04: {title: [.46, .16, .55], seal: [.81, .208, .09], plate: [.285, .6], f1: [.663, .731], f2: [.731, .80], btn: [.82, .936]}, U06: {title: [.485, .13, .42], seal: [.845, .125, .08], plate: [.36, .63], f1: [.71, .78], f2: [.78, .85], btn: [.858, .968]}};
function starRow(n, x, y, r, t) { for (let i = 0; i < 3; i++) { const cx = x + (i - 1) * r * 2.3, on = i < n, k = on ? back((t - i * .22) / .3) : 1; starPath(cx, y, r * 1.12, .5); g.fillStyle = '#b98a58'; g.fill(); starPath(cx, y, r * .92, .5); g.fillStyle = '#ead4b0'; g.fill(); if (on && k > 0) { starPath(cx, y, r * 1.0 * k, .5); g.fillStyle = '#ffc62e'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#d98a12'; g.stroke(); g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(cx - r * .22 * k, y - r * .28 * k, r * .16 * k, r * .09 * k, -.6, 0, TAU); g.fill(); } } }
function row3(items, x, y, w, px) { const n = items.length; items.forEach(([a, b], i) => { const cx = x + w * (i + .5) / n; text(a, cx, y - px * .62, px * .82, '#9a7a5c', {max: w / n * .94}); text(b, cx, y + px * .5, px * 1.08, '#5a3420', {max: w / n * .94}); }); }
function card(dt) {
  if (s.phase !== 'result') return; if (!paused()) cardT += dt; if (cardT < 0) return; const r = s.result, day = r.restartFrom === 'day' && r.delivered; if (day && cardT > 0 && dayPage) return dayCard();
  const key = !r.delivered || r.toppled ? 'U06' : best.isNew ? 'U04' : 'U03', F = FR[key], im = img(`ui/${key}.webp`), k = reduce ? 1 : back(cardT / .42), cw = Math.min(CW * .95, H * .7), ch = cw * 1.25, x = W / 2 - cw / 2, tot = ch + u * 1.75, y = Math.max(SAT + 4, (H - tot) / 2) + (1 - k) * H * .5, Y = f => y + f * ch;
  g.fillStyle = `rgba(10,12,44,${.6 * clamp(cardT / .3, 0, 1)})`; g.fillRect(0, 0, W, H); if (im) g.drawImage(im, x, y, cw, ch); else { g.fillStyle = '#fff6e2'; rr(x, y, cw, ch, 24); g.fill(); }
  const ttl = r.toppled ? TX.cardTopple : !r.delivered ? TX.cardFail : best.isNew ? TX.cardBest : TX.cardOk; text(ttl, x + F.title[0] * cw, Y(F.title[1]), cw * .078, '#5a3420', {max: cw * F.title[2]});
  text(String(r.height), x + F.seal[0] * cw, Y(F.seal[1]) - cw * .008, cw * .062, r.delivered ? '#2f7d58' : '#c23a30'); text(TX.layers, x + F.seal[0] * cw, Y(F.seal[1]) + cw * .036, cw * .026, r.delivered ? '#2f7d58' : '#c23a30');
  const [p0, p1] = F.plate, py = t => Y(p0 + (p1 - p0) * t); shownScore = reduce ? r.score : Math.round(r.score * ease((cardT - .35) / .8)); const pale = key === 'U06';
  text(TX.pts(shownScore), W / 2, py(.36), cw * .115, pale ? '#fff3da' : '#5a3420', pale ? {stroke: '#4a2a1a', sw: .1} : {}); text(TX.points, W / 2, py(.56), cw * .042, pale ? '#ffe3bd' : '#9a7a5c');
  const n = r.layers.length, bw = Math.min(cw * .085, cw * .56 / n * 1.25), sx = W / 2 - bw * .8 * (n - 1) / 2; for (let i = 0; i < n; i++) { const t = (cardT - .3 - i * .035) / .16; if (t > 0) loaf(r.layers[i].kind, sx + i * bw * .8, py(.84), bw * (reduce ? 1 : back(t))); }
  if (r.delivered) { const t = cardT - .7; for (let i = starSaid; i < r.stars && t > i * .22; i++) { starSaid = i + 1; sfx('S23', 'perfect', {st: i * 4, name: 'star'}); } starRow(r.stars, W / 2, Y(F.f1[0] + (F.f1[1] - F.f1[0]) * (key === 'U04' ? .3 : .5)), cw * (key === 'U04' ? .036 : .043), t); } else text(TX.retryNote, W / 2, Y((F.f1[0] + F.f1[1]) / 2), cw * .046, '#5a3420', {max: cw * .84});
  if (r.delivered) { const it = [[TX.bStraight, '+' + r.straight], [TX.bHearts, '+' + r.heartBonus], [TX.bTip, '+' + r.tip]]; if (r.extra) it.push([TX.bPot, r.toppled ? '+0' : '+' + r.pot]); row3(it, x + cw * .1, Y(key === 'U04' ? .768 : (F.f2[0] + F.f2[1]) / 2), cw * .8, cw * .037); } else text(TX.stats(r), W / 2, Y((F.f2[0] + F.f2[1]) / 2), cw * .036, '#7a5a44', {max: cw * .84});
  if (r.toppled) text(TX.toppleNote, W / 2, Y((F.btn[0] + F.btn[1]) / 2), cw * .042, '#7a5a44', {max: cw * .7}); else if (r.delivered && !day) { const c = T.CUSTOMERS[s.customer + 1], cy = Y((F.btn[0] + F.btn[1]) / 2); g.fillStyle = '#fff6e2'; rr(x + cw * .1, Y(F.btn[0]), cw * .8, ch * (F.btn[1] - F.btn[0]), ch * .05); g.fill(); g.strokeStyle = '#d9a86a'; g.lineWidth = 2; g.stroke(); face(c, x + cw * .2, cy, cw * .056); text(`${TX.nextUp}: ${cName(c)}`, x + cw * .29, cy - cw * .022, cw * .045, '#c23a30', {align: 'left', max: cw * .58}); text(cLesson(c), x + cw * .29, cy + cw * .024, cw * .039, '#7a5a44', {align: 'left', max: cw * .58}); }
  else if (!r.delivered) { g.fillStyle = '#fff6e2'; rr(x + cw * .2, Y(F.btn[0]), cw * .56, ch * (F.btn[1] - F.btn[0]), ch * .05); g.fill(); const cy = Y((F.btn[0] + F.btn[1]) / 2); for (let i = 0; i < 3; i++) heart(W / 2 + (i - 1) * cw * .085 - cw * .02, cy, cw * .03 * (reduce ? 1 : back((cardT - .6 - i * .12) / .3)), '#e8484a'); }
  const by = y + ch + u * .22, bh = u * .95, main = day ? TX.cardDay : r.delivered ? TX.next : TX.retry, sw = bh * 1.35, bx = x + (cw - Math.min(cw, u * 5)) / 2, bwid = Math.min(cw, u * 5), ok = f => () => { if (cardT > .5) f(); };
  if (r.delivered) pill('again', TX.again, bx, by, sw, bh, 'cream', ok(() => advance('retry')), {px: bh * .32}); else pill('homeB', TX.home, bx, by, sw, bh, 'cream', ok(goHome), {px: bh * .3});
  pill('main', main, bx + sw + u * .16, by, bwid - sw - u * .16, bh, r.delivered ? 'green' : 'red', ok(() => day ? (dayPage = true, cardT = .0001, sfx('S49', 'ui')) : advance()), {key: keyboardUser ? 'Enter' : null});
}
let dayPage = false;
function dayCard() {
  const im = img('ui/U09.webp'), k = reduce ? 1 : back(cardT / .5), cw = Math.min(CW * .95, H * .7), ch = cw * 1.25, x = W / 2 - cw / 2, y = Math.max(SAT + 4, (H - ch - u * 1.75) / 2) + (1 - k) * H * .5, Y = f => y + f * ch; g.fillStyle = 'rgba(10,12,44,.62)'; g.fillRect(0, 0, W, H); if (im) g.drawImage(im, x, y, cw, ch);
  text(TX.cardDay, W / 2, Y(.137), cw * .066, '#7a2a22', {max: cw * .56}); const d = s.daily, tot = d.reduce((a, b) => a + (b ? b.score : 0), 0), st = d.reduce((a, b) => a + (b ? b.stars : 0), 0), rk = st >= 17 ? 3 : st >= 13 ? 2 : st >= 8 ? 1 : 0;
  T.CUSTOMERS.forEach((c, i) => { const cx = x + cw * (.16 + .136 * i), cy = Y(.715); face(c, cx, cy, cw * .052); const e = d[i]; for (let q = 0; q < 3; q++) { starPath(cx + (q - 1) * cw * .034, cy + cw * .078, cw * .017, .5); g.fillStyle = e && q < e.stars ? '#ffb81e' : '#dcc7a4'; g.fill(); } });
  text(TX.rank[rk], W / 2, Y(.835), cw * .056, '#c23a30', {max: cw * .8}); text(`${TX.total} ${Math.round(tot * ease(cardT / .9))}   ·   ${TX.daySum(st, 18)}`, W / 2, Y(.895), cw * .042, '#5a3420', {max: cw * .8});
  const by = y + ch + u * .22, bh = u * .95, bwid = Math.min(cw, u * 5), bx = W / 2 - bwid / 2, sw = bh * 1.35; pill('homeB', TX.home, bx, by, sw, bh, 'cream', () => { save.customer = 0; save.day = s.day + 1; save.daily = []; putSave(); dayPage = false; goHome(); }, {px: bh * .3}); pill('main', TX.dayNext, bx + sw + u * .16, by, bwid - sw - u * .16, bh, 'green', () => { if (cardT > .5) { dayPage = false; advance(); } }, {key: keyboardUser ? 'Enter' : null});
  if (Math.random() < .12 && !reduce) burst(L0 + Math.random() * CW, H * (.08 + Math.random() * .3), 12, ['#ffd23c', '#ff9a8a', '#a8ffc8', '#a8d8ff'], 130, true);
}

// ---------------------------------------------------------------- title, pause, help
function logo(cx, y, px) {
  const L = TX.logo, rot = [-.05, .035, -.02], gap = px * (LANG === 'en' ? .84 : .98); L.forEach((w, i) => { const bob = reduce ? 0 : Math.sin(clock * 1.6 + i) * px * .015; g.save(); g.translate(cx + [-.12, .16, 0][i] * px * (LANG === 'en' ? 1 : .6), y + i * gap + bob); g.rotate(rot[i] + (reduce ? 0 : Math.sin(clock * 1.1 + i * 2) * .008)); g.font = font(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = px * .34; g.strokeStyle = '#3a1620'; g.strokeText(w, 0, px * .05); g.lineWidth = px * .2; g.strokeStyle = '#fff4dc'; g.strokeText(w, 0, 0); const gr = g.createLinearGradient(0, -px * .4, 0, px * .4); gr.addColorStop(0, ['#ffd75e', '#ff8f6b', '#ffd75e'][i]); gr.addColorStop(1, ['#f2912c', '#d8433b', '#f2912c'][i]); g.fillStyle = gr; g.fillText(w, 0, 0);
    const tw = g.measureText(w).width; g.save(); g.beginPath(); g.moveTo(-tw, -px); g.lineTo(tw, -px); g.lineTo(tw, -px * .2); for (let q = 12; q >= -12; q--) g.lineTo(q / 12 * tw, -px * (.2 + .07 * Math.sin(q * 1.9 + i))); g.closePath(); g.clip(); g.fillStyle = '#fff'; g.fillText(w, 0, -px * .015); g.restore(); g.restore(); });
}
function title(dt) {
  titleT += dt; const fy = H * FEET, z = u * 1.22, cx = W / 2; const px = Math.min(CW * (LANG === 'en' ? .235 : .29), H * .125), ly = SAT + Math.max(H * .13, px * .95), rows = TX.logo.length, lb = ly + (rows - .45) * px * (LANG === 'en' ? .84 : .98);
  // the cast around the cat
  const gifts = (k, x, y, h) => { const im = img(k); if (im) { const w = h * im.naturalWidth / im.naturalHeight; g.fillStyle = 'rgba(50,64,130,.2)'; g.beginPath(); g.ellipse(x, y, w * .5, h * .08, 0, 0, TAU); g.fill(); g.drawImage(im, x - w / 2, y - h, w, h); } };
  prop('tree', cx - z * 1.5, fy + z * .02, z * 2.15); prop('kiosk', cx + z * 1.5, fy + z * .02, z * 1.75);
  const cy = fy + z * .32, hh = z * 1.62, im = img('cat/hello.webp'), sway = Math.sin(clock * 1.3) * .055; g.fillStyle = 'rgba(50,64,130,.25)'; g.beginPath(); g.ellipse(cx, cy, z * .55, z * .1, 0, 0, TAU); g.fill(); if (im) { const w = hh * im.naturalWidth / im.naturalHeight; g.drawImage(im, cx - w * .5, cy - hh, w, hh); }
  const room = cy - hh - lb - px * .12, ks = ['milk', 'cheese', 'berry', 'honey', 'apple', 'cookie'], bwz = z * .98, ph = PITCH * z * .92, n = clamp(Math.floor((room - bwz * .42) / ph) + 1, 2, 5); let tx = cx + z * .03, ty = cy - hh + z * .04; tray(tx, ty, z, sway); for (let i = 0; i < n; i++) { const a = sway * (1 + i * .35); loaf(ks[i], tx, ty + z * .06, bwz * T.MATERIALS[ks[i]].width, a); tx += Math.sin(a) * ph; ty -= Math.cos(a) * ph; }
  gifts('treats/catbread.webp', cx - z * .98, cy + z * .16, z * .72); gifts('sky/gift.webp', cx + z * .98, cy + z * .16, z * .66); gifts('sky/cheese.webp', cx - z * .52, cy + z * .24, z * .3);
  lights(-u * .2, SAT + u * .1, W * .5, SAT + u * .05, u * .28, 12, 0); lights(W * .5, SAT + u * .05, W + u * .2, SAT + u * .1, u * .28, 12, 3); logo(cx, ly, px);
  const prog = save.customer > 0 || save.day > 0, bw = Math.min(CW * .7, u * 3.5), bh = u * .92, by = Math.min(H - SAB - u * (prog ? 1.95 : 1.55), cy + z * .3) , pulse = reduce ? 1 : 1 + .018 * Math.sin(clock * 4); g.save(); g.translate(cx, by + bh / 2); g.scale(pulse, pulse); g.translate(-cx, -by - bh / 2); pill('play', prog ? TX.cont : TX.play, cx - bw / 2, by, bw, bh, 'red', startPlay, {key: keyboardUser ? 'Enter' : null}); g.restore();
  const iy = by + bh + u * .3; if (prog) { T.CUSTOMERS.forEach((c, i) => { const x = cx + (i - 2.5) * u * .62, e = save.daily[i], cur = i === save.customer; g.globalAlpha = e || cur ? 1 : .55; face(c, x, iy, u * .2); g.globalAlpha = 1; for (let q = 0; q < 3; q++) { starPath(x + (q - 1) * u * .13, iy + u * .29, u * .065, .5); g.fillStyle = e && q < e.stars ? '#ffb81e' : '#8fa0cf'; g.fill(); } }); }
  else { const y = iy + u * .02, half = Math.min(CW * .25, u * 1.25), kk = keyboardUser; if (kk) { keycap('ArrowLeft', cx - half - u * .52, y, u * .34); keycap('ArrowRight', cx - half - u * .12, y, u * .34); text(TX.keyDrag, cx - half + u * .14, y, u * .25, '#3a4684', {align: 'left'}); const w = keycap('Space', cx + half - u * .1, y, u * .34); text(TX.keyTap, cx + half - u * .02 + w / 2, y, u * .25, '#3a4684', {align: 'left'}); } else { text(TX.ctlDrag + '   ·   ' + TX.ctlTap, cx, y, u * .27, '#3a4684', {max: CW * .92}); } }
  if (bestLayers > 3) text(TX.best(bestLayers), cx, H - SAB - u * .2, u * .22, '#4a578f', {max: CW * .8});
  const s0 = Math.max(36, u * .66), yy = SAT + 10 + u * .2, rx = L0 + CW - s0 - 8; icon('mute', muted ? 'sound-off' : 'sound-on', rx, yy, s0, () => { setMuted(!muted); sfx('S02', 'ui'); }); disc('help', '?', rx, yy + s0 + 6, s0, () => openHelp('title')); disc('lang', LANG === 'en' ? '한' : 'EN', L0 + 8, yy, s0, () => { sfx('S08', 'ui'); setLang(LANG === 'en' ? 'ko' : 'en'); }, LANG === 'en' ? .42 : .34);
}
function sheet(w, h) { g.fillStyle = 'rgba(10,12,44,.62)'; g.fillRect(0, 0, W, H); const x = W / 2 - w / 2, y = (H - h) / 2; g.fillStyle = 'rgba(0,0,0,.25)'; rr(x, y + 8, w, h, u * .4); g.fill(); g.fillStyle = '#d8433b'; rr(x, y, w, h, u * .4); g.fill(); g.save(); rr(x, y, w, h, u * .4); g.clip(); g.strokeStyle = '#fff3e6'; g.lineWidth = u * .16; for (let q = -h; q < w + h; q += u * .46) { g.beginPath(); g.moveTo(x + q, y - 4); g.lineTo(x + q - h, y + h - 4); g.stroke(); } g.restore(); const b = u * .15; g.fillStyle = '#fff6e2'; rr(x + b, y + b, w - b * 2, h - b * 2, u * .3); g.fill(); return [x, y]; }
function help() {
  const w = Math.min(CW * .95, u * 5.6), h = Math.min(H * .92, u * 8.3), [x, y] = sheet(w, h), K = keyboardUser; text(TX.howTitle, W / 2, y + h * .085, u * .5, '#c23a30'); const rh = h * .177;
  TX.how.forEach(([a, b, c], i) => { const ry = y + h * .145 + i * rh, ix = x + w * .155, iy = ry + rh * .5, q = rh * .8; g.fillStyle = '#2b3a86'; rr(x + w * .055, ry + rh * .06, w * .2, rh * .88, u * .16); g.fill(); g.save(); rr(x + w * .055, ry + rh * .06, w * .2, rh * .88, u * .16); g.clip();
    const mini = (th, n = 3) => { let mx = ix, my = iy + q * .42; const mw = q * .5, mp = mw * .36; tray(mx, my, mw, th); for (let k = 0; k < n; k++) { loaf(['milk', 'cheese', 'berry', 'honey'][k % 4], mx, my + mw * .06, mw, th); mx += Math.sin(th) * mp; my -= Math.cos(th) * mp; } return [mx, my]; };
    if (i === 0) { const th = .24 * Math.sin(clock * 2); mini(th); arrow(ix + Math.sign(th) * q * .33, iy - q * .2, Math.sign(th) || 1, q * .26, 1); } else if (i === 1) { const sx = Math.sin(clock * 2.6), p = mini(0, 2); if (Math.abs(sx) < .25) glow(ix, p[1] - q * .16, q * .4, '#ffe26a', .8); loaf('berry', ix + sx * q * .34, p[1] - q * .08, q * .46); } else if (i === 2) { mini(.45, 3); g.strokeStyle = '#ff6a5a'; g.lineWidth = 3; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(ix + q * .16, iy + q * .3); g.lineTo(ix + q * .46, iy - q * .4); g.stroke(); g.setLineDash([]); for (let k = 0; k < 3; k++) heart(ix - q * .3 + k * q * .19, iy - q * .36, q * .075, k < 2 ? '#ff5a5f' : '#7a82b8'); } else { const p = mini(.04 * Math.sin(clock * 3), 4); glow(ix, p[1] - q * .1, q * .4, '#ffe26a', .6); loaf('treeloaf', p[0], p[1] + q * .02, q * .36, .04); } g.restore();
    text(a, x + w * .29, ry + rh * .3, u * .34, '#c23a30', {align: 'left', max: w * .64}); wrap(K ? c : b, x + w * .29, ry + rh * .6, u * .255, w * .64, '#5a3420'); });
  const by = y + h * .865, bh = h * .095; pill('practice', TX.practice, x + w * .07, by, w * .4, bh, 'cream', () => { sfx('S02', 'ui'); begin(true); }); pill('ok', TX.gotIt, x + w * .53, by, w * .4, bh, 'red', closeHelp);
}
function wrap(t, x, y, px, max, col) { g.font = font(px); if (g.measureText(t).width <= max) return text(t, x, y, px, col, {align: 'left'}); const ws = t.split(' '), lines = ['']; for (const w of ws) { const q = lines[lines.length - 1]; if (q && g.measureText(q + ' ' + w).width > max) lines.push(w); else lines[lines.length - 1] = q ? q + ' ' + w : w; } lines.slice(0, 2).forEach((l, i) => text(l, x, y - px * .1 + i * px * 1.12, px, col, {align: 'left', max})); }
function pauseSheet() { const w = Math.min(CW * .84, u * 4.6), h = Math.min(H * .86, u * 6.2), [x, y] = sheet(w, h); text(TX.pause, W / 2, y + h * .13, u * .52, '#c23a30'); const bh = h * .13, bx = x + w * .12, bw = w * .76; [['resume', TX.resume, 'green', resume], ['helpB', TX.help, 'cream', () => openHelp('play')], ['muteB', muted ? TX.soundOff : TX.soundOn, 'cream', () => { setMuted(!muted); sfx('S02', 'ui'); }], ['langB', TX.other, 'cream', () => { sfx('S08', 'ui'); setLang(LANG === 'en' ? 'ko' : 'en'); }], ['homeB', TX.home, 'red', () => { sfx('S03', 'ui'); goHome(); }]].forEach(([id, l, st, fn], i) => pill(id, l, bx, y + h * (.22 + i * .15), bw, bh, st, fn, {key: i === 0 && keyboardUser ? 'Enter' : null})); }

// ---------------------------------------------------------------- frame
let loading = true, last = now(); const t0 = last;
function loadingFrame(t) {
  const n = WAIT.filter(i => i.complete).length / WAIT.length; if ((n >= 1 && fontReady) || t - t0 > 5000) { loading = false; return; }
  skyFill(3); stars(3); text(TX.loading, W / 2, H * .46, u * .5, '#ffe9c2'); const w = CW * .5; g.fillStyle = '#ffffff33'; rr(W / 2 - w / 2, H * .53, w, 10, 5); g.fill(); g.fillStyle = '#ffd45a'; rr(W / 2 - w / 2, H * .53, Math.max(10, w * n), 10, 5); g.fill();
}
function frame(t) {
  requestAnimationFrame(frame); g.setTransform(dpr, 0, 0, dpr, 0, 0); if (loading) { loadingFrame(t); last = t; if (loading) return; }
  let dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; loadSounds(); if (slow > 0) { slow = Math.max(0, slow - dt); dt *= .35; } if (!paused()) clock += dt; btns = [];
  if (mode === 'play') {
    if (s.phase !== 'result') { const st = stickNow(); T.step(s, dt, st, dragOn() || keyStick !== 0); handle(); }
    // walking: the ground moves, paws leave prints, snow crunches
    if (s.phase === 'walk') { walkClock += dt; ground += dt * .95; stepT -= dt; if (stepT <= 0) { stepT = .29; stepI++; prints.push({x: ground + (stepI % 2 ? .1 : -.1), k: stepI % 2}); if (prints.length > 40) prints.shift(); sfx(s.ice ? 'S14' : ['S11', 'S12', 'S13'][stepI % 3], 'steps', {vol: .85, st: (stepI % 2) * .7, name: 'walk'}); } }
    // the soft bend: a damped spring pushed by the lean's motion
    jellyV += (-jelly * 160 - jellyV * 9 - s.omega * 7 * Math.min(1.6, s.layers.length / 8)) * dt; jelly = clamp(jelly + jellyV * dt, -.3, .3);
    if (drop) { drop.t += dt; if (drop.t > .12) drop = null; } if (land > 0) { land += dt; if (land > .8) land = 0; } if (heartPop > 0) { heartPop += dt; if (heartPop > .6) heartPop = 0; }
    if (bubbleT > 0) bubbleT += dt; if (coachDone > 0) coachDone += dt; if (s.over > 0 && !frame.warned) { frame.warned = true; sfx('S29', 'warn', {st: -8, vol: .7, name: 'danger'}); } if (!s.over) frame.warned = false;
  } else if (mode === 'title') { ground += dt * .06; sky.a += (3 - sky.a) * .2; cam.x = 0; cam.y = 0; cam.z = 1; }
  shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt); if (mode !== 'title' && !paused()) camera(dt); ambience();
  g.save(); if (shake && !reduce) g.translate((Math.random() - .5) * 26 * shake, (Math.random() - .5) * 16 * shake);
  const a = sky.a; skyFill(a); stars(a); aurora(a); moon(a); clouds(a, false); skyThings(a); snowfall(dt, false); village();
  if (mode === 'title' || (helpFrom === 'title' && mode === 'help')) { if (mode === 'title') title(dt); }
  else { treeHouse(); customer(); weather(dt); tower(dt); drawDebris(dt); foreground(); swingLoaf(); clouds(a, true); }
  for (const p of sparks) { p.t += dt; const x = p.x + p.vx * p.t, y = p.y + p.vy * p.t + 260 * p.t * p.t, k = 1 - p.t / p.life; if (k <= 0) continue; g.globalAlpha = k; g.fillStyle = p.c; if (p.star) { starPath(x, y, 3 + 4 * k); g.fill(); } else { g.beginPath(); g.arc(x, y, 2 + 2 * k, 0, TAU); g.fill(); } } g.globalAlpha = 1; sparks = sparks.filter(p => p.t < p.life);
  snowfall(dt, true); g.restore();
  if (mode !== 'title' && !(mode === 'help' && helpFrom === 'title')) {
    if (s.fever > 0 && !reduce) { g.fillStyle = `rgba(255,205,70,${.07 + .04 * Math.sin(clock * 8)})`; g.fillRect(0, 0, W, H); }
    const lk = (Math.abs(s.theta) / R.collapseAngle - .65) / .35; if (lk > 0 && s.phase !== 'result') { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .32, W / 2, H / 2, Math.max(W, H) * .72), p = reduce ? 1 : .75 + .25 * Math.sin(clock * (s.over > 0 ? 26 : 9)); gr.addColorStop(0, 'rgba(216,49,43,0)'); gr.addColorStop(1, `rgba(216,49,43,${Math.min(.6, lk * .55) * p})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (flash) { g.fillStyle = `rgba(255,255,255,${flash * 1.6})`; g.fillRect(0, 0, W, H); }
    if (mode === 'play') { bubble(); steer(dt); ringDraw(); popupDraw(dt); coinDraw(dt); hud(dt); coach(); offer(dt); card(dt); } else hudQuiet();
  }
  if (iris > 0) { iris += dt; const k = iris / .5; if (k >= 1) iris = 0; else { const r = Math.hypot(W, H) * .62 * ease(k); g.fillStyle = '#0b1230'; g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H * .6, Math.max(1, r), 0, TAU, true); g.fill('evenodd'); } }
  if (mode === 'help') { btns = []; help(); } if (mode === 'pause') { btns = []; pauseSheet(); }
}
function hudQuiet() { const b = btns; hud(0); btns = b; }
function ringDraw() { if (!ptr || !dragOn() || s.phase === 'result') return; const r = T.INPUT.fullPx, y = ptr.y, x = ptr.sx + (ptr.x0 - ptr.xs); g.save(); g.globalAlpha = .5; g.strokeStyle = '#fff'; g.lineWidth = 3; rr(x - r, y - 15, r * 2, 30, 15); g.stroke(); g.fillStyle = '#ffffffcc'; g.beginPath(); g.arc(x + clamp(ptr.dx, -r, r), y, 13, 0, TAU); g.fill(); g.restore(); }

// ?stats=1 · the restart counter, for the owner
if (QS.get('stats') === '1') { const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:9;padding:6px 10px;border-radius:10px;background:#000c;color:#fff;font:700 13px system-ui;text-align:center;pointer-events:none'; document.body.append(box); setInterval(() => { box.textContent = BreadTowerStats.format(stats.get()); }, 500); }
window.__game = {T, get state() { return s; }, get mode() { return mode; }, get lang() { return LANG; }, get loading() { return loading; }, get buttons() { return btns; }, get cam() { return cam; }, get sky() { return sky; }, get stick() { return stickNow(); }, get cardT() { return cardT; }, get popups() { return popups; }, get tutStep() { return tutStep; }, mixLog, get best() { return bestLayers; }, get save() { return save; }, press, pick, advance, setLang};
addEventListener('resize', size); size(); requestAnimationFrame(frame);
})();
