// node prototype/bread-tower/check.mjs · checks for 한 층만 더 / One More Layer v3
//   1 rules · 2 simulated players (can everyone get past five layers?) · 3 the real game.js played through
//   on a stand-in screen, touch and keyboard, both languages · 4 files, sounds and words
// Needs nothing but Node. It does not look at pixels or listen to sounds.
import {createRequire} from 'node:module';
import {readFileSync, existsSync, readdirSync, statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const require = createRequire(import.meta.url), here = new URL('.', import.meta.url);
const T = require('./tower.js'), {RULES, DEG, INPUT, MIX} = T;
const src = f => readFileSync(new URL(f, here), 'utf8');
const dt = 1 / 120;
let failed = 0, count = 0;
const ok = (cond, label, extra = '') => { count++; if (!cond) failed++; console.log((cond ? 'PASS ' : 'FAIL ') + label + (extra !== '' ? ' · ' + extra : '')); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const pd = s => Math.max(-1, Math.min(1, 3 * s.theta + .8 * s.omega));      // a steady hand
// run a state until something happens; aim: tap within this distance of the target (null = never tap)
function run(s, {secs = 60, stick = pd, aim = null, until = () => false, more = 0} = {}) {
  const evs = []; const take = () => { evs.push(...s.events.map(e => ({...e, t: s.time}))); s.events.length = 0; }; take();
  for (let t = 0; t < secs && s.phase !== 'result' && !until(s); t += dt) {
    const k = typeof stick === 'function' ? stick(s) : stick; T.step(s, dt, k, k !== 0); take();
    if (aim != null && !until(s) && T.ready(s) && Math.abs(T.swingX(s) - T.targetX(s)) < aim) { T.tap(s); take(); }
    if (s.phase === 'offer' && !until(s)) { T.choose(s, s.extra < more ? 'more' : 'deliver'); take(); }
  }
  return evs;
}
const has = (evs, type) => evs.filter(e => e.type === type);

console.log('── 1 · 규칙');
{
  ok(T.stickFromDrag(5) === 0 && T.stickFromDrag(-5) === 0 && near(T.stickFromDrag(30.5), .5) && T.stickFromDrag(56) === 1 && T.stickFromDrag(-300) === -1, '끌기: ±5px까지 0, 56px부터 최대');
  ok(T.followOrigin(100, 130) === 100 && T.followOrigin(100, 200) === 144 && T.followOrigin(100, 0) === 56, '끄는 기준점이 손가락을 따라와 되돌리면 바로 반응');
  ok(T.isTap(199, 15) && !T.isTap(200, 0) && !T.isTap(100, 16) && !T.dragLive(200) && T.dragLive(201), '톡: 0.2초·16px 미만, 그보다 짧은 터치는 탑을 밀지 않음');
}
{
  const s = T.create({customer: 1}); s.approach = 0; s.startHold = 0; s.theta = 10 * DEG; s.omega = .3;
  const row = T.kcRow(s), a = T.gravityAt(s) * row.k * Math.sin(s.theta) - row.c * T.avgDamp(s) * s.omega, w0 = s.omega; T.step(s, dt, 0, false);
  ok(near(s.omega, w0 + a * dt, 1e-9), "운동식 θ'' = g·k·sinθ − c·ω + u + w + b");
}
{
  const s = T.create({customer: 0}); const calm = T.gravityAt(s); s.phase = 'walk'; const walk = T.gravityAt(s);
  ok(T.CUSTOMERS.every((c, i, a) => c.steady < c.gravity && (!i || (c.steady >= a[i - 1].steady && c.gravity >= a[i - 1].gravity))) && calm < walk, '빵을 놓는 동안은 차분하고 걸을 때 기움. 손님마다 조금씩 어려워짐', `첫 손님 ${calm} → ${walk}`);
  ok(T.CUSTOMERS[0].env.length === 0 && T.CUSTOMERS[1].env.length === 0 && T.CUSTOMERS.slice(2).every(c => c.env.length), '빙판과 돌풍은 세 번째 손님부터');
}
{
  const s = T.create({customer: 0}); const evs = run(s, {aim: .03}), r = s.result;
  ok(r && r.delivered && s.leg === 7 && r.height === 10 && has(evs, 'offer').length === 1 && has(evs, 'bulb').length === RULES.bulbs, '첫 손님: 3층에서 시작해 빵 7개, 10층, 배달 성공', `${r.height}층 ${r.score}점 별 ${r.stars}개 ${s.time.toFixed(0)}초`);
  ok(r.restartFrom === 'next' && T.tap(s).restart === 'next' && s.customer === 1 && s.layers.length === 3 && s.hearts === 3, '결과 카드 다음은 다음 손님');
}
{
  // rejection 1: a fall must never send the player back or cap the tower
  const s = T.create({customer: 0}); run(s, {aim: .03, until: s => s.leg === 5 && T.ready(s)});
  const h = s.layers.length; s.guard = 0; s.theta = 40 * DEG; s.omega = 0;
  const evs = run(s, {stick: 0, secs: 1, until: s => s.hearts < 3});
  ok(has(evs, 'slip').length === 1 && s.hearts === 2 && s.layers.length === h - 1 && s.leg === 5 && Math.abs(s.theta) <= 8.1 * DEG && s.guard > 0, '넘어지면 맨 위 빵 하나와 하트 하나만 잃고 그 자리에서 계속', `${h}층 → ${s.layers.length}층, 5번째 빵 그대로`);
  for (let i = 0; i < 2; i++) { s.guard = 0; s.theta = 40 * DEG; run(s, {stick: 0, secs: 1.2, until: q => q.hearts < 2 - i}); }
  const r = s.result, leg = s.leg;
  ok(r && !r.delivered && r.restartFrom === 'continue', '하트 3개를 다 잃으면 결과 카드');
  T.tap(s); ok(s.leg === leg && s.layers.length >= 3 && s.hearts === 3 && s.continues === 1 && s.score === r.score, '이어하기: 같은 빵부터, 점수와 층 그대로, 하트 3개', `${s.leg + 1}번째 빵, ${s.layers.length}층`);
  run(s, {aim: .03}); ok(s.result.delivered && s.result.stars <= 2, '이어하기로도 배달을 끝낼 수 있음(별은 2개까지)', `별 ${s.result.stars}개`);
}
{
  const s = T.create({customer: 0}); for (let i = 0; i < 40; i++) { s.guard = 0; s.theta = 40 * DEG; run(s, {stick: 0, secs: 1}); if (s.phase === 'result') T.tap(s); }
  ok(s.layers.length >= RULES.minLayers, '몇 번을 넘어져도 탑이 사라지지 않음', `${s.layers.length}층`);
}
{
  const s = T.create({customer: 0}); run(s, {aim: .03, until: s => s.phase === 'offer'});
  const th = s.theta, p1 = T.potNext(s); run(s, {secs: 5, until: () => false, more: 0});
  ok(p1 === 200 * 15 && T.nextGoal({layers: Array(10)}) === 15 && s.result.pot === 0 && Math.abs(th) < 32 * DEG, '7개 뒤 선택: 바로 배달하면 보너스 없이 안전하게 끝');
  const q = T.create({customer: 0}); const evs = run(q, {aim: .03, more: 3});
  ok(q.result.delivered && q.result.extra === 5 && q.result.height === 15 && has(evs, 'offer').length === 2 && q.result.pot === has(evs, 'pot').reduce((a, e) => a + e.add, 0) && q.result.pot >= 3000, '한 층만 더: 10층에서 고르면 15층까지 끊기지 않고, 200·400·600·800·1000(퍼펙트면 1.5배)이 쌓임', `보너스 ${q.result.pot}`);
  { const w = T.create({customer: 0, seed: 7}); const at = []; for (const goal of [10, 15, 20, 25, 30]) { run(w, {aim: .03, until: s => s.phase === 'offer', secs: 200}); at.push(w.layers.length); w.guard = 0; T.choose(w, 'more'); while (w.phase !== 'offer' && w.phase !== 'result') { w.theta *= .5; w.omega *= .5; T.step(w, 1 / 120); if (T.ready(w) && Math.abs(T.swingX(w)) < .05) T.tap(w); } }
    ok(at.join() === '10,15,20,25,30', '선택은 10층과 그 뒤 5층마다만 나옴', at.join('·')); }
  { const w = T.create({customer: 0, seed: 3}); run(w, {aim: .03, until: s => s.phase === 'offer'}); T.choose(w, 'more'); let missed = 0; while (w.phase !== 'offer' && w.phase !== 'result') { w.theta *= .5; w.omega *= .5; T.step(w, 1 / 120); const x = Math.abs(T.swingX(w)); if (T.ready(w) && (missed ? x < .05 : x > .455 || x > T.JUDGE.lost - .012)) { const n = w.layers.length; T.tap(w); if (!missed) missed = n === w.layers.length ? 1 : 2; } }
    ok(w.phase === 'offer' && w.layers.length === 15, '중간에 빵을 놓쳐도 목표 층은 그대로'); }
  const z = T.create({customer: 0}); run(z, {aim: .03, more: 9, until: s => s.extra === 3 && T.ready(s)}); const pot = z.pot; z.guard = 0; z.theta = 40 * DEG; run(z, {stick: 0, secs: 2});
  ok(z.result.toppled && z.result.delivered && z.result.pot === 0 && z.result.potLost === pot && pot > 0 && z.result.restartFrom === 'next', '욕심내다 무너지면 보너스만 잃고 빵 7개 배달은 인정', `놓친 보너스 ${pot}`);
}
{
  const s = T.create({customer: 0, tutorial: true}); ok(s.tutorial === 1, '튜토리얼 1단계로 시작');
  run(s, {secs: 60, stick: 0}); ok(s.tutorial === 1 && s.phase !== 'result' && Math.abs(s.theta) <= 32 * DEG, '1단계는 60초를 가만히 있어도 끝나거나 무너지지 않음');
  run(s, {secs: 8, until: s => s.tutorial === 2}); ok(s.tutorial === 2, '1단계: 기운 쪽으로 끌어 세우면 통과', `${s.time.toFixed(0)}초`);
  run(s, {secs: 40}); ok(s.tutorial === 2 && T.ready(s), '2단계: 빵을 놓을 때까지 기다려 줌');
  run(s, {secs: 5, aim: .1, until: s => s.tutorial === 3}); ok(s.tutorial === 3, '2단계: 톡 치면 통과');
  run(s, {secs: 6, until: s => s.tutorial === 0}); ok(s.tutorial === 0 && s.layers.length === 4 && s.hearts === 3, '3단계: 걸으며 버티면 끝, 하트는 그대로');
  run(s, {aim: .03}); ok(s.result.delivered, '튜토리얼에서 그대로 첫 배달까지 이어짐');
}
{
  for (const [c, type] of [[2, 'ice'], [3, 'gust']]) { const s = T.create({customer: c}); const evs = run(s, {aim: .03}), warn = has(evs, 'warn'), fire = has(evs, type);
    ok(warn.length === 2 && fire.length === 2 && fire.every((f, i) => near(f.t - warn[i].t, 1, .02)) && s.result.delivered, `${type === 'ice' ? '빙판' : '돌풍'}: 1초 먼저 알리고 옴`); }
  const s = T.create({customer: 0}); const evs = run(s, {aim: .03}); ok(has(evs, 'fever').length === 1 && has(evs, 'tick').slice(0, 5).map(e => e.semitone).join() === '0,2,4,5,7', '퍼펙트 5연속: 음이 올라가고 피버');
  ok(T.starsFor({delivered: true, heartsLost: 0, continues: 0, perfects: 4}) === 3 && T.starsFor({delivered: true, heartsLost: 2, continues: 0, perfects: 0}) === 1 && T.starsFor({delivered: false}) === 0, '별 3개 기준');
}
{
  const s = T.create({customer: 0}); const evs = run(s, {aim: .03, more: 30, secs: 400}); const sky = has(evs, 'sky').map(e => e.at);
  ok(sky.length >= 4, '높이 올라가면 하늘이 바뀜', `${s.result.height}층까지, ${has(evs, 'sky').map(e => e.name).join(' → ')}`);
  const d = T.create({customer: 5}); run(d, {aim: .03}); T.tap(d); ok(d.day === 1 && d.customer === 0 && T.gravityAt(Object.assign(d, {phase: 'walk'})) > T.CUSTOMERS[0].gravity, '여섯 손님을 마치면 다음 날, 조금 더 무거움');
  const go = () => { const s = T.create({customer: 3, seed: 9}); run(s, {aim: .03}); return JSON.stringify(s.result); }; ok(go() === go(), '같은 씨앗이면 같은 판(재현 가능)');
}

{
  const s = T.create({customer: 0}); let bad = 0; for (let i = 0; i < 7; i++) { run(s, {until: s => T.ready(s)}); if (Math.abs(T.swingX(s)) < .4) bad++; T.tap(s); }
  ok(!bad, '빵은 늘 바깥쪽에서 들어옴: 나오자마자 누르는 걸로는 퍼펙트가 안 됨');
}

console.log('── 2 · 모의 플레이어: 다섯 층을 넘어 배달을 끝낼 수 있나');
{
  const P = {'조작 안 함(톡만)': {delay: 9, kp: 0, kd: 0, v: 0, aim: .2}, '마구 누름': {delay: .45, kp: 1.2, kd: 0, v: 250, aim: 9}, '처음 해 봄': {delay: .32, kp: 2, kd: .1, v: 380, aim: .12}, '보통': {delay: .24, kp: 3, kd: .3, v: 600, aim: .06}};
  let seed = 3; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const [name, p] of Object.entries(P)) {
    let n = 0, done = 0, first = 0, cont = 0, over5 = 0;
    for (let c = 0; c < 6; c++) for (let i = 0; i < 25; i++) {
      const s = T.create({customer: c, seed: 1 + Math.floor(rnd() * 1e6)}), h = []; let fx = 0, wait = .8, k = 0; n++;
      for (let t = 0; t < 240; t += dt) {
        if (s.phase === 'result') { if (s.result.delivered) break; if (++k > 20) break; T.tap(s); h.length = 0; }
        if (s.phase === 'offer') T.choose(s, 'deliver');
        h.push([s.theta, s.omega]); const [th, om] = h[Math.max(0, h.length - 1 - Math.round(p.delay / dt))], w = Math.max(-1, Math.min(1, p.kp * th + p.kd * om)), to = Math.sign(w) * (5 + Math.abs(w) * 51);
        fx += Math.max(-p.v * dt, Math.min(p.v * dt, to - fx)); T.step(s, dt, p.v ? T.stickFromDrag(fx + (rnd() - .5) * 8) : 0, !!p.v); wait -= dt;
        if (wait <= 0 && T.ready(s) && Math.abs(T.swingX(s) - T.targetX(s)) < p.aim) { T.tap(s); wait = .5; }
      }
      const r = s.result; if (r && r.delivered) { done++; if (!r.continues) first++; if (c === 0 && r.height > 5) over5++; } cont += k;
    }
    ok(done === n && over5 === 25, `${name}: 여섯 손님 ${n}판 모두 배달 완료, 첫 손님은 모두 5층을 넘김`, `이어하기 없이 ${Math.round(100 * first / n)}%, 판당 이어하기 ${(cont / n).toFixed(1)}번`);
  }
}

console.log('── 3 · 실제 game.js를 가짜 화면에서 끝까지 플레이');
function screen({lang = 'en-US', search = '', desktop = false, store = {}, view = [390, 760], missingArt = false} = {}) {
  let now = 0; const rafs = [], on = {win: {}, cv: {}, doc: {}}, L = k => (t, f) => (on[k][t] = on[k][t] || []).push(f), noop = () => {}, seen = [], said = new Set(), look = {small: new Set(), out: new Set(), touch: new Set(), over: new Set()}, cw = Math.min(view[0], Math.max(view[1] * .62, 360)), px = () => parseFloat(ctx.font) || 10;
  const ctx = new Proxy({}, {get: (o, k) => k in o ? o[k] : k === 'measureText' ? t => ({width: [...String(t)].reduce((a, c) => a + (/[가-힣]/.test(c) ? .92 : c === ' ' ? .28 : .56), 0) * px()}) : /^create.*Gradient$/.test(k) ? () => ({addColorStop: noop}) : (k === 'fillText' || k === 'strokeText') ? t => { said.add(String(t)); if (px() < Math.max(11, cw * 30 / 1080)) look.small.add(`${t} ${px()}px`); } : k === 'drawImage' ? (im, ...a) => { if (!im) throw new Error('drawImage without an image'); if (a.some(v => !Number.isFinite(v))) throw new Error('drawImage NaN'); } : (...a) => { if (a.some(v => typeof v === 'number' && !Number.isFinite(v))) throw new Error(`${String(k)} got ${a}`); }, set: (o, k, v) => { o[k] = v; return true; }});
  const canvas = () => ({width: 1, height: 1, getContext: () => ctx, style: {}});
  const cv = {...canvas(), getBoundingClientRect: () => ({width: view[0], height: view[1], top: 0, left: 0}), addEventListener: L('cv'), setPointerCapture: noop, setAttribute: noop, focus: noop};
  class Image { set src(v) { seen.push(v); this.ok = !missingArt; } get complete() { return true; } get naturalWidth() { return this.ok ? 200 : 0; } get naturalHeight() { return this.ok ? 160 : 0; } get width() { return this.naturalWidth; } get height() { return this.naturalHeight; } addEventListener() {} }
  const box = {console, URLSearchParams, Image, Path2D: class { constructor() { return new Proxy({}, {get: () => noop}); } }, setInterval: noop, setTimeout: noop, devicePixelRatio: 2, addEventListener: L('win'), performance: {now: () => now}, requestAnimationFrame: f => rafs.push(f), location: {search}, navigator: {language: lang},
    matchMedia: q => ({matches: /pointer: fine/.test(q) && desktop}), getComputedStyle: () => ({getPropertyValue: () => '0'}), localStorage: {getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }},
    document: {hidden: false, getElementById: () => cv, documentElement: {}, fonts: {load: () => ({then: f => f()})}, addEventListener: L('doc'), createElement: () => ({...canvas(), append: noop}), body: {append: noop}}};
  box.window = box; vm.createContext(box); for (const f of ['tower.js', 'stats.js', 'rank.js', 'game.js']) vm.runInContext(src(f), box, {filename: f});
  const G = box.__game, frames = secs => { for (let i = 0; i < Math.max(1, Math.round(secs * 60)); i++) { now += 1000 / 60; for (const f of rafs.splice(0)) f(now); if (G.mode) inspect(); } };
  const inspect = () => { const b = G.buttons; b.forEach((p, i) => { if (Math.min(p.w, p.h) < 43.99) look.touch.add(`${p.id} ${p.w.toFixed(0)}x${p.h.toFixed(0)}`); if (p.x < -1 || p.y < -1 || p.x + p.w > view[0] + 1 || (p.y + p.h > view[1] + 1 && !(G.state.phase === 'result' && G.cardT < .7) && G.state.phase !== 'offer')) look.out.add(p.id); for (const q of b.slice(i + 1)) if (Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) > 1 && Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > 1) look.over.add(`${p.id}/${q.id}`); }); };
  const fire = (t, id, x, y, type = 'touch') => { for (const f of on.cv[t] || []) f({pointerId: id, clientX: x, clientY: y, pointerType: type, cancelable: true, preventDefault: noop}); };
  const key = (t, code) => { for (const f of on.win[t] || []) f({code, repeat: false, preventDefault: noop}); };
  let down = false, held = 0;
  const click = id => { if (down) { fire('pointerup', 1, 195, 640); down = false; } const b = G.buttons.find(b => b.id === id); if (!b) throw new Error(`no button ${id} in ${G.buttons.map(b => b.id)}`); fire('pointerdown', 77, b.x + b.w / 2, b.y + b.h / 2); frames(.05); fire('pointerup', 77, b.x + b.w / 2, b.y + b.h / 2); };
  const steer = () => { const s = G.state, w = Math.max(-1, Math.min(1, 3 * s.theta + .8 * s.omega)), live = G.mode === 'play' && s.phase !== 'offer' && s.phase !== 'result';
    if (desktop) { const k = !live || Math.abs(w) < .12 ? 0 : Math.sign(w); if (k !== held) { if (held) key('keyup', held < 0 ? 'ArrowLeft' : 'ArrowRight'); if (k) key('keydown', k < 0 ? 'ArrowLeft' : 'ArrowRight'); held = k; } return; }
    if (!live) { if (down) fire('pointerup', 1, 195, 640); down = false; return; } if (!down) { fire('pointerdown', 1, 195, 640); down = true; } fire('pointermove', 1, 195 + Math.sign(w) * (5 + Math.abs(w) * 51), 640); };
  const drop = () => { if (desktop) key('keydown', 'Space'); else { fire('pointerdown', 2, 300, 600); fire('pointerup', 2, 300, 600); } };
  const play = (until, secs = 90, tol = .05) => { for (let i = 0; i < secs * 60 && !until(G.state); i++) { steer(); frames(1 / 60); const s = G.state; if (tol && T.ready(s) && s.cells > .2 && Math.abs(T.swingX(s) - T.targetX(s)) < tol) drop(); } if (!until(G.state)) throw new Error('stuck in ' + G.state.phase + ' leg ' + G.state.leg); };
  return {G, frames, fire, key, click, play, store, seen, said, look, box};
}
const tryIt = (label, fn) => { try { const extra = fn(); ok(extra !== false, label, extra === true || extra === undefined || extra === false ? '' : extra); } catch (e) { ok(false, label, e.stack.split('\n').slice(0, 3).join(' ')); } };
for (const [name, opt] of Object.entries({'폰 터치 · 영어': {}, '폰 터치 · 한국어': {lang: 'ko-KR'}, '컴퓨터 키보드 · 영어': {desktop: true, view: [1280, 720]}})) tryIt(`${name}: 제목 → 튜토리얼 → 7개 → 한 층 더 2번 → 배달 → 다음 손님`, () => {
  const r = screen(opt), {G} = r; r.frames(1.2); if (G.mode !== 'title') return false;
  if (opt.desktop) r.key('keydown', 'Enter'); else r.click('play'); r.frames(.5); if (G.state.tutorial !== 1) return false;
  r.play(s => s.tutorial === 0); r.play(s => s.phase === 'offer'); r.frames(.8); if (G.state.layers.length !== 10) return false;
  for (let i = 1; i <= 2; i++) { if (opt.desktop) r.key('keydown', 'Space'); else r.click('more'); r.play(s => s.phase === 'offer' && s.layers.length === 10 + i * 5 || s.phase === 'result'); r.frames(.8); }
  if (opt.desktop) r.key('keydown', 'Enter'); else r.click('deliver'); r.play(s => s.phase === 'result'); r.frames(2.5); const res = G.state.result;
  if (opt.desktop) r.key('keydown', 'Enter'); else r.click('main'); r.frames(1);
  return G.state.customer === 1 && G.state.phase === 'catch' && r.store['oneMoreLayer.tutorialDone'] === '1' && JSON.parse(r.store['oneMoreLayer.save.v3']).customer === 1 && `${res.height}층 ${res.score}점`; });
tryIt('도움말, 연습하기, 일시정지, 소리, 언어 바꾸기', () => { const r = screen({store: {'oneMoreLayer.tutorialDone': '1'}}), {G} = r; r.frames(1.2); r.click('help'); r.frames(.3); if (G.mode !== 'help') return false; const ids = G.buttons.map(b => b.id).join(); r.click('ok'); r.frames(.2);
  r.click('play'); r.frames(1); if (G.state.tutorial !== 0) return false; r.key('keydown', 'Escape'); r.frames(.2); const t = G.state.time; r.frames(1); if (G.mode !== 'pause' || G.state.time !== t) return false; r.key('keydown', 'Escape'); r.key('keydown', 'KeyM'); r.frames(.3); if (r.store['oneMoreLayer.muted'] !== '1') return false; G.setLang('ko'); r.frames(.3); return G.mode === 'play' && G.lang === 'ko' && ids; });
tryIt('일부러 쓰러뜨리기: 하트 0 → 이어하기 단추 → 같은 빵부터', () => { const r = screen({store: {'oneMoreLayer.tutorialDone': '1'}}), {G} = r; r.frames(1.2); r.click('play'); r.frames(.3); r.play(s => s.leg === 5 && T.ready(s)); const leg = G.state.leg;
  for (let i = 0; i < 400 && G.state.phase !== 'result'; i++) { G.state.guard = 0; G.state.theta = 40 * DEG; r.frames(.05); } r.frames(2.6); if (G.state.result.delivered) return false; r.click('main'); r.frames(.5); return G.state.leg === leg && G.state.hearts === 3 && `${leg + 1}번째 빵부터, ${G.state.layers.length}층`; });
tryIt('화면을 벗어나면 멈추고, 그림이 안 와도 오류가 없음', () => { const r = screen({missingArt: true, store: {'oneMoreLayer.tutorialDone': '1'}}); r.frames(12); return !!r.G; });
tryIt('넓은 화면·아주 작은 화면에서도 그려짐', () => { for (const view of [[320, 480], [844, 390], [768, 1024], [1920, 1080]]) { const r = screen({view}); r.frames(1.2); r.click('play'); r.frames(1); r.play(s => s.tutorial === 0); for (const b of r.G.buttons) if (b.x < -1 || b.y < -1 || b.x + b.w > view[0] + 1 || b.y + b.h > view[1] + 1) throw new Error(view + ' ' + b.id); } });

console.log('── 랭킹 · 서버(verse8/server)를 흉내 낸 저장소로 끝까지');
// Verse8's documented collections in memory: whole-item upsert by id, filters, one-field order, limit.
function verse8() {
  const {stripTypeScriptTypes} = require('module'), rows = new Map(), warn = process.emitWarning; process.emitWarning = () => {};
  const js = stripTypeScriptTypes(src('verse8/server/src/server.ts')).replace(/^export class/m, 'class') + '\nServer;'; process.emitWarning = warn;
  const pass = (e, f) => f.operator === '==' ? e[f.field] === f.value : f.operator === '>' ? e[f.field] > f.value : (() => { throw new Error('operator ' + f.operator); })();
  const find = (id, {filters = [], orderBy = [], limit = 100} = {}) => { if (filters.length && orderBy.length && filters.some(f => f.field !== orderBy[0].field) || orderBy.length > 1) throw new Error('needs an index'); const a = [...rows.values()].filter(e => filters.every(f => pass(e, f))); for (const o of orderBy) a.sort((x, y) => (o.direction === 'desc' ? -1 : 1) * (x[o.field] - y[o.field])); return a.slice(0, Math.min(100, limit)).map(e => ({...e})); };
  const box = {$sender: {account: ''}, $lock: (k, f) => f(), $global: {getCollectionItems: async (...a) => find(...a), countCollectionItems: async (id, o = {}) => [...rows.values()].filter(e => (o.filters || []).every(f => pass(e, f))).length, deleteCollectionItem: async (c, id) => { if (!rows.delete(id)) throw new Error('not found'); }, addCollectionItem: async (id, e, o) => { rows.set(o.id, {...e, __id: o.id}); return e; }}, Promise, Math, Date, Number, Error};
  const Server = vm.runInNewContext(js, box); let line = Promise.resolve();
  return {rows, down: false, asked: 0, as(account, guest = false) { return {call: (fn, args) => { this.asked++; const go = line.then(() => { if (this.down) throw new Error('down'); Object.assign(box.$sender, {account, isGuest: guest}); return new Server()[fn](...JSON.parse(JSON.stringify(args))); }); line = go.catch(() => {}); return go; }}; }};
}
const Rank = require('./rank.js'), settle = async () => { for (let i = 0; i < 60; i++) await null; }, phone = (store = {}, random = Math.random) => Rank.create({get: k => store[k] ?? null, set: (k, v) => { store[k] = v; }, random, wait: () => {}});
{
  const v = verse8(), a = phone(), b = phone(), c = phone(); for (const [p, id] of [[a, 'a'], [b, 'b'], [c, 'c']]) await p.link(v.as(id));
  a.add(15, 9000); await settle(); b.add(15, 9500); await settle(); c.add(20, 100); await settle(); a.add(12, 99999); await settle();
  ok(a.state === 'on' && a.me.rank === 3 && a.me.layers === 15 && a.total === 3 && a.top.map(e => e.layers).join() === '20,15,15' && a.top[1].name === b.name && a.top.filter(e => e.me).length === 1, '유저마다 최고 기록 하나씩, 층이 높은 순(같으면 점수 순)', a.top.map(e => `${e.rank}위 ${e.layers}층`).join(' '));
  const n = a.chase(16); ok(n.more === 5 && n.rank === 1 && n.name === c.name && a.chase(15).self && a.chase(15).more === 1 && a.chase(21).first, '바로 위 상대까지 몇 층 남았는지 맞게 셈', `16층에서 ${n.more}층 더 쌓으면 ${n.rank}위`);
  ok(a.next().more === 1 && a.next().rank === 2 && c.me.rank === 1, '점수로 밀린 자리는 한 층만 더 쌓으면 올라간다고 알려 줌', `${a.me.rank}위 → ${a.next().rank}위`);
  a.add(21, 500); await settle(); ok(a.me.rank === 1 && a.before === 3 && a.rankAt(21) === 1, '신기록을 세우면 순위가 오름', `${a.before}위 → ${a.me.rank}위`);
  const was = a.name; a.rename(); await settle(); ok(a.name !== was && a.top[0].name === a.name && v.rows.get('a').layers === 21, '이름을 바꿔도 기록은 그대로', `${Rank.nameOf(a.name, 'ko')} · ${Rank.nameOf(a.name, 'en')}`);
  ok(!JSON.stringify(await v.as('b').call('board', [])).includes('account'), '다른 사람의 계정 정보는 내보내지 않음');
  const bad = []; for (const args of [[15.5, 1, 1], [500, 1, 1], ['20', 1, 1], [20, -1, 1], [20, 1, 1e9], [20, NaN, 1]]) bad.push(await v.as('x').call('climb', args).then(() => 1, () => 0)); const cut = await v.as('x').call('climb', [10, 9999999, 5]); ok(!bad.some(Boolean) && cut.me.score < 90000, '말이 안 되는 기록은 서버가 거절하거나 깎음');
}
{
  const v = verse8(), store = {}; v.down = true; const a = phone(store); await a.link(v.as('a')); a.add(17, 4000); await settle(); const off = a.state; v.down = false; await a.sync(); await settle();
  ok(off === 'off' && a.state === 'on' && v.rows.get('a').layers === 17, '연결이 끊겨도 기록을 잃지 않고, 다시 이어지면 보냄');
  const asked = v.asked, again = phone(store); await again.link(v.as('a')); ok(again.best().layers === 17 && again.me.rank === 1 && v.asked === asked + 1, '다시 열어도 내 기록과 이름이 그대로');
  const p = phone({'hanCheungManDeo.bestLayers': '14'}); ok(p.best().layers === 14 && p.state === 'solo' && p.rankAt(20) === null && p.chase(14).more === 1, '서버가 없는 곳에서는 이 기기의 기록만(예전 최고 기록 이어받기)');
  for (let i = 0; i < 60; i++) await v.as('p' + i).call('climb', [30 - i % 3, 1000 + i, i]); await again.sync(); ok(again.top.length === 50 && again.total === 61 && again.me.rank === 61 && again.rankAt(18) === null && again.chase(18).rank === 41, '사람이 많아도 순위가 맞음', `61명 중 ${again.me.rank}위`);
  { const v = verse8(), store = {}; let g = phone(store); await g.link(v.as('visit1', true)); g.add(16, 5000); await settle(); g = phone(store); await g.link(v.as('visit2', true)); await settle(); const one = v.rows.size, seen = g.me && g.me.layers; g = phone(store); await g.link(v.as('0xme')); await settle();
    ok(one === 1 && seen === 16 && v.rows.size === 1 && v.rows.has('0xme') && g.me.layers === 16 && !JSON.stringify(g.top).includes(store['oneMoreLayer.guest']), '손님으로 여러 번 와도 한 줄만, 로그인하면 그 기록이 이어짐'); }
  { const v = verse8(), a = phone(), b = phone(); await a.link(v.as('me')); a.add(22, 7000); await settle(); await b.link(v.as('me')); await settle(); ok(b.best().layers === 22 && b.name === a.name && b.me.rank === 1 && v.rows.size === 1, '같은 계정이면 다른 기기에서도 기록과 이름이 이어짐'); }
  let most = 0; for (let k = 0; k < 6; k++) { const s = T.create({customer: k, seed: k + 1}); run(s, {aim: .02, more: 40, secs: 500}); most = Math.max(most, s.result.score / (20000 + s.result.height * 1500 + s.result.height ** 2 * 400)); } ok(most > .05 && most < .8, '정직한 최고 점수는 깎이지 않음', `한도의 ${Math.round(most * 100)}%`);
}
console.log('── 4 · 화면 기준: 글자 30px@1080, 누르는 곳 44pt, 겹침과 잘림 0');
for (const view of [[320, 568], [360, 640], [390, 760], [430, 932], [768, 1024], [844, 390], [1280, 720]]) for (const lang of ['en-US', 'ko-KR']) tryIt(`${view.join('×')} ${lang.slice(0, 2)}: 제목, 게임 방법, 일시정지, 튜토리얼, 선택, 결과 화면`, () => {
  const r = screen({view, lang, desktop: view[0] > 1000}), {G, look} = r; r.frames(1.2); r.click('help'); r.frames(.3); r.click('ok'); r.frames(.2); r.click('play'); r.frames(.6); r.click('pause'); r.frames(.3); r.click('resume'); r.frames(.1);
  r.play(s => s.tutorial === 0); r.play(s => s.phase === 'offer'); r.frames(.9); r.click('more'); r.play(s => s.phase === 'offer' || s.phase === 'result'); r.frames(.9); if (G.state.phase === 'offer') { r.click('deliver'); r.play(s => s.phase === 'result'); } r.frames(2.5);
  r.click('again'); r.frames(1); G.state.customer = 5; G.state.phase = 'offer'; G.state.leg = 7; r.frames(1); r.click('deliver'); r.play(s => s.phase === 'result'); r.frames(2.6); r.click('main'); r.frames(1.5); r.click('homeB'); r.frames(1);
  r.click('rank'); r.frames(.3); r.click('ok'); r.frames(.2); G.rank.state = 'on'; G.rank.linked = () => true; G.rank.sync = () => {}; for (let i = 0; i < 256; i += 8) { G.rank.top = Array.from({length: 10}, (_, k) => ({rank: k + 1, name: 98 * 256 + (i + k) % 256, layers: 128 - k, score: 99999, me: k === (i % 16 ? 1 : 9)})); G.rank.total = 1234; G.rank.me = {rank: 10, layers: 119, score: 99999}; if (!i) { r.click('rank'); } r.frames(.03); } r.click('newName'); r.frames(.1); r.click('ok'); r.frames(.2); r.click('play'); r.frames(.5); G.state.phase = 'offer'; G.state.leg = 7; r.frames(1); r.click('deliver'); r.play(s => s.phase === 'result'); r.frames(2.6); r.click('rank'); r.frames(.3); if (G.mode !== 'rank') throw new Error('no ranking from the card'); r.click('ok'); r.frames(.2); if (G.state.phase !== 'result') throw new Error('card lost');
  const bad = Object.entries({...look, tight: G.tight}).filter(([, v]) => v.size).map(([k, v]) => `${k}: ${[...v].slice(0, 6).join(', ')}`); if (bad.length) throw new Error(bad.join(' | ')); });

console.log('── 5 · 파일, 소리, 문구');
{
  const html = src('index.html'), game = src('game.js'), root = src('../../index.html');
  const r = screen(); r.frames(.2); const art = [...new Set(r.seen)]; ok(art.length > 40 && art.every(f => existsSync(new URL(f, here))), '게임이 부르는 그림이 모두 있음', `${art.length}장`);
  // every shape on screen is a picture: no path drawing, no emoji, nothing filled but the whole screen (or a tint over a loaded picture)
  const paths = game.match(/\.(arc|arcTo|ellipse|lineTo|moveTo|quadraticCurveTo|bezierCurveTo|rect|roundRect|stroke|fill|clip|beginPath|closePath|setLineDash|strokeRect)\(/g) || [], fills = [...game.matchAll(/\.fillRect\(([^)]*)\)/g)].map(m => m[1]).filter(a => !['0, 0, W, H', '0, 0, c.width, c.height', '0, H * .55, W, H * .45'].includes(a));
  ok(!paths.length && !fills.length && !/Path2D|<svg/i.test(game + html), '코드로 그린 도형이 하나도 없음: 모두 그림 파일', [...paths, ...fills].slice(0, 4).join(' '));
  ok(!/\p{Extended_Pictographic}/u.test(game + html + src('tower.js') + src('rank.js')), '시스템 이모지가 없음');
  const FACELESS = ['berrytart', 'cookie', 'snowcake', 'treeloaf', 'wreath', 'yulelog'];      // looked at one by one: none has a face
  ok(readdirSync(new URL('assets/treats', here)).every(f => FACELESS.includes(f.replace('.webp', ''))) && T.TREATS.every(k => FACELESS.includes(k)), '얼굴 있는 빵이 없음', `특별 빵 ${T.TREATS.length}종`);
  const size = d => readdirSync(new URL(d, here), {withFileTypes: true}).reduce((a, f) => a + (f.isDirectory() ? size(`${d}/${f.name}`) : statSync(new URL(`${d}/${f.name}`, here)).size), 0);
  ok(size('assets') - size('assets/models') < 2.5e6 && statSync(new URL('sounds.js', here)).size < 4.5e6, '첫 로딩이 가벼움', `그림·글꼴 ${((size('assets') - size('assets/models')) / 1e6).toFixed(1)} MB, 소리 ${(statSync(new URL('sounds.js', here)).size / 1e6).toFixed(1)} MB(나중에 읽음)`);
  ok([...html.matchAll(/src="([^"?]+)/g)].every(m => existsSync(new URL(m[1], here))) && !/https?:\/\//.test(html + game), '바깥 주소를 부르지 않음');
  const S = new Function(src('sounds.js') + ';return {sums:BT_SOUND_SUMS,mix:BT_SOUND_MIX,map:BT_SOUNDS};')(), ids = [...new Set([...game.matchAll(/'(S\d\dG?)'/g)].map(m => m[1])), 'BGM_main'];
  ok(ids.every(id => id === 'S50G' || (S.map[id] && S.mix[id].gain > 0)), '게임이 쓰는 소리가 모두 있음', `${Object.keys(S.map).length}개`);
  ok(Object.keys(S.map).every(id => createHash('sha256').update(Buffer.from(S.map[id], 'base64')).digest('hex') === S.sums[id].sha256 && root.includes(`id="${id}" data-original="${S.sums[id].original}">${S.map[id]}`)), '소리 파일이 본판과 한 바이트도 다르지 않음(ElevenLabs판)');
  ok(!/varco/i.test(src('sounds.js').slice(0, 400)) && Object.values(S.sums).every(v => !/varco|jam-only/i.test(v.original)) && !existsSync(new URL('../../christmas-jam-only', here)), 'VARCO 소리는 이 브랜치에 없음(출품판에만)');
  ok(!/createOscillator|createBuffer\(/.test(game), '합성음 없음: 모두 녹음된 소리');
  ok(MIX.order[0] === 'warn' && MIX.buses.warn.db > MIX.buses.ambience.db && MIX.buses.ambience.db > MIX.buses.bgm.db - 3, '소리 우선순위: 경고가 가장 잘 들림');
  const W = vm.runInNewContext(`(${game.slice(game.indexOf('const WORDS = ') + 14, game.indexOf('\n};', game.indexOf('const WORDS = ')) + 2)})`, {R: RULES, Math}), shape = o => Object.keys(o).sort().map(k => k + ':' + (Array.isArray(o[k]) ? 'a' : typeof o[k])).join();
  ok(shape(W.en) === shape(W.ko), '영어와 한국어 문구가 빠짐없이 짝이 맞음', `${Object.keys(W.en).length}개`);
  const letters = new Set(src('asset-tools/jua-letters.txt')), lack = [...new Set((game + src('tower.js') + src('rank.js')).replace(/^\s*\/\/.*$/gm, '').match(/[가-힣]/g))].filter(c => !letters.has(c)); ok(!lack.length, '글꼴에 빠진 글자가 없음', lack.join(''));
  ok(!/[가-힣]/.test(JSON.stringify(W.en, (k, v) => typeof v === 'function' ? String(v) : k === 'other' ? '' : v)), '영어 화면에 한글이 섞이지 않음');
}
console.log(`\n${count - failed}/${count} 통과`); process.exit(failed ? 1 : 0);
