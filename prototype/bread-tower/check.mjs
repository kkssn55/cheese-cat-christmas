// node prototype/bread-tower/check.mjs · rule checks for 한 층만 더 (피클 최종 델타 + 2026-12-20 조작 완화 · 튜토리얼 · 영어판 · 게이지 없는 빵)
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const require = createRequire(import.meta.url);
const T = require('./tower.js');
const {RULES, DEG, INPUT, MIX, CAMERA, LAYOUT} = T;
const here = new URL('.', import.meta.url);
const src = f => readFileSync(new URL(f, here), 'utf8');
const towerSrc = src('tower.js'), html = src('index.html');
const dt = 1 / 120;
let failed = 0, count = 0;
const ok = (cond, label, extra = '') => { count++; console.log((cond ? 'PASS ' : 'FAIL ') + label + (extra ? ' · ' + extra : '')); if (!cond) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
const pd = s => Math.max(-1, Math.min(1, 2.5 * s.theta + .8 * s.omega));   // a careful player
// step until a condition (or a time limit), collecting events
function run(s, secs, stick = pd, until = () => false) {
  const evs = []; let t = 0;
  while (t < secs && s.phase !== 'result' && !until(s)) { const k = typeof stick === 'function' ? stick(s) : stick; T.step(s, dt, k, k !== 0); evs.push(...s.events.map(e => ({...e, t: s.time}))); t += dt; }
  return evs;
}
// A careful player: drag against the lean, tap when the bread is over the target.
function play(customer, {aim = .015, until = () => false, max = 120} = {}) {
  const s = T.create({customer}); let t = 0; const evs = [];
  while (s.phase !== 'result' && t < max && !until(s)) {
    T.step(s, dt, pd(s), true); evs.push(...s.events.map(e => ({...e, t: s.time})));
    if (T.ready(s) && Math.abs(T.swingX(s) - T.targetX(s)) < aim) { T.tap(s); evs.push(...s.events.map(e => ({...e, t: s.time}))); s.events.length = 0; }
    t += dt;
  }
  s.evs = evs; return s;
}
const toReady = s => run(s, 5, pd, T.ready);
const lineUp = s => { s.swing = 0; while (Math.abs(T.swingX(s) - T.targetX(s)) > .01) s.swing += .001; };
const forceCatch = s => { s.phase = 'catch'; s.hold = 0; s.env = null; s.approach = 0; s.hitstop = 0; s.cells = 1; s.leg = 1; lineUp(s); };

// ── Physics (final delta correction) ──
ok(INPUT.uMax === 4.4 && INPUT.deadPx === 5 && INPUT.fullPx === 56 && INPUT.smooth === .06 && INPUT.release === .12,
  '입력(완화): u_max 4.4 · 데드존 ±5px · 56px 풀입력 · 평활 0.06초 · 복귀 0.12초');
ok(T.stickFromDrag(5) === 0 && T.stickFromDrag(-5) === 0 && T.stickFromDrag(6) > 0 && near(T.stickFromDrag(30.5), .5) && T.stickFromDrag(56) === 1 && T.stickFromDrag(300) === 1 && T.stickFromDrag(-56) === -1,
  '드래그 거리 → 입력: ±5px까지 0, 56px부터 최대', `30.5px → ${T.stickFromDrag(30.5)}`);
{
  // the drag origin follows the finger past 56 px, so turning back answers at once
  const f = T.followOrigin;
  ok(f(100, 130) === 100 && f(100, 156) === 100 && f(100, 200) === 144 && f(100, 44) === 100 && f(100, 0) === 56, '끄는 기준점: 56px 안에서는 그대로, 넘으면 손가락을 따라옴', `200px → 기준 ${f(100, 200)} · 0px → 기준 ${f(100, 0)}`);
  let x0 = 100; for (const x of [150, 220, 300]) x0 = f(x0, x);
  ok(T.stickFromDrag(300 - x0) === 1 && T.stickFromDrag(300 - 112 - x0) === -1, '멀리 끈 뒤에도 112px(56px×2)만 되돌리면 반대쪽 최대 입력', `기준 ${x0}`);
}
{
  const s = T.create(); s.approach = 0; s.startHold = 0;
  s.theta = 10 * DEG; s.omega = .3; s.stick = 0; const row = T.kcRow(s), c = row.c * T.avgDamp(s);
  const om0 = s.omega, th0 = s.theta;
  T.step(s, dt, 0, false);
  const alpha = row.k * Math.sin(th0) - c * om0;
  ok(near(s.omega, om0 + alpha * dt, 1e-9), "운동식 θ'' = +k·sinθ − c·ω + u + w", `α=${alpha.toFixed(3)}`);
}
{
  const s = T.create(); let t = 0; while (t < 1) { T.step(s, dt, 1, true); s.theta = 0; s.omega = 0; t += dt; }
  ok(near(s.stick, 1, 1e-3) && near(s.u, -4.4, 3e-3), '최대 입력이면 u = ∓4.4 rad/s²', `u=${s.u.toFixed(3)}`);
}
{
  const h = .01, s = T.create(); for (let i = 0; i < 6; i++) T.step(s, h, 1, true);
  ok(near(s.stick, 1 - Math.exp(-1), .02), '입력 평활 0.06초(시상수)', `0.06초 뒤 ${s.stick.toFixed(3)}`);
  const s2 = T.create(); s2.stick = 1; for (let i = 0; i < 6; i++) T.step(s2, h, 0, false);
  const half = s2.stick; for (let i = 0; i < 6; i++) T.step(s2, h, 0, false);
  ok(near(half, .5, .02) && s2.stick === 0, '손 떼면 0.12초 안에 입력 0', `0.06초 ${half.toFixed(2)} → 0.12초 ${s2.stick}`);
}
{
  const a = T.create(); a.approach = 0; a.startHold = 0; let t = 0;
  while (t < .49) { a.theta = 33 * DEG; a.omega = 0; T.step(a, dt, 0, false); t += dt; }
  ok(a.phase !== 'result' && RULES.collapseHold === .5, '32° 초과 0.49초는 버팀(완화: 0.3초 → 0.5초)');
  run(a, .05, 0); ok(a.phase === 'result' && !a.result.delivered, '32° 초과 0.5초면 붕괴');
}
// k table (confirmed, 커밋 큐 C) and the eased u_max · c (2026-12-20) · boundary values by layer count
{
  const K = {1: 2.2, 2: 2.4, 5: 3.0, 6: 3.35, 7: 3.7, 9: 4.4, 10: 4.8, 11: 5.3, 12: 5.8};
  ok(Object.entries(K).every(([n, k]) => near(T.kAt(+n), k, 1e-9)), 'k 경계: 1층 2.2 · 5층 3.0 · 6층 3.35 · 9층 4.4 · 10층 4.8 · 11층 5.3', Object.keys(K).map(n => `${n}층 ${T.kAt(+n).toFixed(2)}`).join(' '));
  const step = (a, b) => { const d = []; for (let n = a; n < b; n++) d.push(+(T.kAt(n + 1) - T.kAt(n)).toFixed(9)); return d; };
  ok(step(1, 5).every(d => near(d, .2, 1e-9)), 'k 1~5층: 층마다 +0.2', step(1, 5).join(','));
  ok(step(6, 9).every(d => near(d, .35, 1e-9)), 'k 6~9층: 층마다 +0.35', step(6, 9).join(','));
  ok(step(10, 14).every(d => near(d, .5, 1e-9)), 'k 10층부터: 층마다 +0.5', step(10, 14).join(','));
  ok(near(T.kAt(6) - T.kAt(5), .35, 1e-9) && near(T.kAt(10) - T.kAt(9), .4, 1e-9), 'k 구간 경계: 5→6층 +0.35, 9→10층 +0.4(표 그대로)');
  ok([1, 5, 6, 8, 9].every(n => T.uMaxAt(n) === 4.4), 'u_max 1~9층 4.4 고정(완화: 2.4 → 4.4)', [1, 5, 6, 8, 9].map(n => T.uMaxAt(n)).join(','));
  ok(near(T.uMaxAt(10), 4.67, 1e-9) && near(T.uMaxAt(11), 4.94, 1e-9) && near(T.uMaxAt(15), 6.02, 1e-9), 'u_max 10층부터 4.4 + 0.27·(층−9)', `10층 ${T.uMaxAt(10).toFixed(2)} · 11층 ${T.uMaxAt(11).toFixed(2)} · 15층 ${T.uMaxAt(15).toFixed(2)}`);
  ok([1, 3, 6, 9, 12, 20].every(n => T.cAt(n) === 4.2) && T.C_ROWS.length === 1, 'c는 모든 층에서 4.2(완화: 1.4~0.95 → 4.2)', [1, 3, 6, 9, 12].map(n => T.cAt(n)).join(','));
  ok(/k table by layer count n \(confirmed, 커밋 큐 C · unchanged\)/.test(towerSrc) && /EASED u_max and c \(2026-12-20\)/.test(towerSrc), 'k는 확정 표 그대로, u_max·c는 12/20 완화값으로 표시');
  const s = T.create(); ok(near(T.kcRow(s).k, 2.6, 1e-9) && T.kcRow(s).uMax === 4.4 && T.kcRow(s).c === 4.2, '3층 시작: k 2.6 · u_max 4.4 · c 4.2');
  {
    // full drag near upright moves the tower at about u_max / c; a let-go tower drifts off slowly
    const v = n => T.uMaxAt(n) / T.cAt(n) / DEG, edge = n => (T.uMaxAt(n) - T.kAt(n) * Math.sin(32 * DEG)) / T.cAt(n) / DEG;
    ok([3, 6, 9, 12].every(n => v(n) > 55 && v(n) < 75), '끝까지 끌면 초당 약 60° 속도로 기울기가 움직임(3~12층)', [3, 6, 9, 12].map(n => `${n}층 ${v(n).toFixed(0)}°/s`).join(' · '));
    ok([3, 6, 9, 12].every(n => edge(n) > 25), '32°에서도 끝까지 끌면 초당 25° 넘게 되돌아옴(3~12층)', [3, 6, 9, 12].map(n => `${n}층 ${edge(n).toFixed(0)}°/s`).join(' · '));
  }
  // the step really uses the table: 6 layers, and full drag at 10 layers
  const a = T.create(); a.approach = 0; a.startHold = 0; a.layers = Array.from({length: 6}, () => ({kind: 'milk', offset: 0})); a.theta = 10 * DEG; a.omega = 0; a.stick = 0;
  T.step(a, dt, 0, false); ok(near(a.omega, T.kAt(6) * Math.sin(10 * DEG) * dt, 1e-9), '물리 계산이 층수별 k를 씀(6층 k 3.35)');
  const b = T.create(); b.layers = Array.from({length: 10}, () => ({kind: 'milk', offset: 0})); let t = 0;
  while (t < 1) { b.theta = 0; b.omega = 0; T.step(b, dt, 1, true); t += dt; }
  ok(near(b.u, -4.67, 3e-3), '10층에서 끝까지 끌면 u = −4.67', b.u.toFixed(3));
  const hold = n => Math.asin(Math.min(1, T.uMaxAt(n) / T.kAt(n))) / DEG;
  ok([1, 3, 5, 6, 9, 10, 12, 15].every(n => hold(n) > 32), '1~15층: 32°에서도 끝까지 끌면 되돌릴 수 있음', [3, 9, 12, 15].map(n => `${n}층 ${hold(n).toFixed(1)}°까지`).join(' · '));
}
{
  const s = T.create(); run(s, 20, 0);
  ok(s.phase === 'result' && !s.result.delivered, '드래그 없으면 무너짐', `${s.time.toFixed(1)}초`);
}
{
  const res = T.CUSTOMERS.map((_, i) => play(i));
  ok(res.every(s => s.result && s.result.delivered), '드래그 균형+타이밍 꽂기로 손님 6명 모두 배달', res.map(s => s.result && s.result.height + '층').join(' '));
}
// 2026-12-20 · a player with human limits: sees the tower late, touches the
// screen late, and lifts the finger for every tap (no drag while tapping).
// With the old values this player lost every run at 1.1 s.
function human(customer, {delay = .24, first = .7, gap = .32, kp = 3, kd = .3, aim = .06} = {}) {
  const s = T.create({customer}), hist = []; let t = 0, lift = 0, tapAt = -1;
  while (s.phase !== 'result' && t < 90) {
    hist.push([s.theta, s.omega]); const [th, om] = hist[Math.max(0, hist.length - 1 - Math.round(delay / dt))];
    const down = t >= first && t >= lift;
    T.step(s, dt, down ? Math.max(-1, Math.min(1, kp * th + kd * om)) : 0, down);
    if (T.ready(s) && t >= first && t > lift + .15 && tapAt < 0 && Math.abs(T.swingX(s) - T.targetX(s)) < aim) { lift = t + gap; tapAt = t + gap * .45; }
    if (tapAt > 0 && t >= tapAt) { tapAt = -1; if (T.ready(s)) T.tap(s); }
    t += dt;
  }
  return s;
}
{
  const avg = T.CUSTOMERS.map((_, i) => human(i));
  ok(avg.every(s => s.result.delivered), '사람 손(0.24초 늦게 보고, 0.7초에 첫 터치, 톡할 때 0.32초 손 뗌)으로 손님 6명 모두 배달', avg.map(s => s.result.height + '층').join(' '));
  const slow = [0, 1, 2].map(i => human(i, {delay: .32, first: 1.1, gap: .42, kp: 2, kd: .1, aim: .09}));
  ok(slow.every(s => s.result.delivered), '느린 손(0.32초 늦게 보고, 1.1초에 첫 터치, 0.42초 손 뗌)도 앞 손님 3명 배달', slow.map(s => s.result.height + '층').join(' '));
  const late = T.create(); let t = 0; while (t < 2) { T.step(late, dt, 0, false); t += dt; }
  ok(late.phase !== 'result' && Math.abs(late.theta) < RULES.collapseAngle, '2초 동안 손을 안 대도 아직 무너지지 않음(전에는 1.1초에 붕괴)', `${(late.theta / DEG).toFixed(1)}°`);
}

// ── 5) customers ──
ok(T.CUSTOMERS.map(c => c.name).join() === '포슬,카카오,유키,푸름,메리,초롱', '손님 6명 순서: 포슬→카카오→유키→푸름→메리→초롱');
ok(T.CUSTOMERS.every(c => [...c.bubble].length <= RULES.bubbleMax) && RULES.bubbleMax === 15, '말풍선 15자 이하', T.CUSTOMERS.map(c => [...c.bubble].length).join(','));
ok(T.CUSTOMERS.map(c => c.note).join() === 'bell,dingdong,chime,holly,candy,star', '손님별 한 음: 종·딩동·얼음 차임·호랑가시 방울·캔디 클릭·별 반짝');
ok(T.CUSTOMERS.every(c => c.side === 1 || c.side === -1), '손님은 화면 가장자리(좌/우)에서 등장');
{
  const s = T.create({customer: 1}); const xs = [0, 1, 2, 3].map(i => { s.leg = i; return T.targetX(s); });
  ok(xs.join() === '-0.2,0.2,-0.2,0.2', '카카오: 지그재그 표적', xs.join());
  s.leg = 0; const a = T.targetCell(s); s.leg = 1; ok(a === 0 && T.targetCell(s) === 2, '지그재그 표적은 왼쪽 칸/오른쪽 칸');
  const m = T.create({customer: 4}), p = T.create({customer: 0});
  ok(T.perfectWindow(m) < T.CUSTOMERS[0].perfect && T.CUSTOMERS[4].perfectScore === 1.5, '메리: 좁은 표적·Perfect 1.5배');
  const c = T.create({customer: 5}); c.time = 0; const x0 = T.targetX(c); c.time = 1; ok(x0 !== T.targetX(c), '초롱: 움직이는 표적');
  ok(T.CUSTOMERS[3].arriveTilt === 12 * DEG && T.CUSTOMERS[3].arriveBonus === 300, '푸름: 무거운 빵·도착 12° 보너스');
  ok(T.targetX(p) === 0 && T.CELLS.join() === '-0.2,0,0.2', '표적 3칸(가운데 표적은 가운데 칸)');
}

// ── 5/6) approach and lure ──
{
  const s = T.create(); ok(s.approach === RULES.approachSeconds && RULES.approachSeconds === 1.5 && s.events.some(e => e.type === 'approach'), '손님 1.5초 전 접근 시작');
  ok(T.tap(s) === null, '접근 중 탭은 무시');
  const evs = run(s, 1.6, pd, x => x.hitstop > 0);
  const steps = evs.filter(e => e.type === 'footstep');
  ok(steps.length === 5 && steps.every((e, i) => i === 0 || e.near > steps[i - 1].near), '발소리 5번(S11~S15), 갈수록 가까이', steps.map(e => e.t.toFixed(2)).join(' '));
  const lure = evs.find(e => e.type === 'lure');
  ok(lure && near(lure.t, 1.5, dt * 1.01) && lure.bubble === T.CUSTOMERS[0].bubble && lure.note === 'bell', '1.5초에 유혹: 말풍선 + 손님 한 음', lure && lure.t.toFixed(3) + '초');
  const t0 = s.time, th0 = s.theta; T.step(s, .05, 1, true); T.step(s, .029, 1, true);
  ok(s.time === t0 && s.theta === th0 && s.hitstop > 0 && RULES.hitstop === .08, '유혹 히트스톱 0.08초 동안 멈춤');
  T.step(s, .002, 0, false); T.step(s, dt);
  ok(T.ready(s) && near(RULES.cellsSweep, .15), '히트스톱 뒤 표적 3칸 등장(0.15초 동안 왼쪽→오른쪽)');
}

// ── 1/2/3/4) environment warnings ──
{
  ok(/PROVISIONAL schedule/.test(towerSrc) && T.ENV.length === 2, '환경 일정(얼음판·돌풍 구간)은 잠정값으로 표시', T.ENV.map(e => `${e.leg}구간 ${e.type}`).join(', '));
  const s = play(0, {until: x => x.leg >= 5 && x.phase === 'catch'});
  const wi = s.evs.find(e => e.type === 'warn' && e.env === 'ice'), ice = s.evs.find(e => e.type === 'ice');
  ok(wi && ice && near(ice.t - wi.t, 1, dt * 1.5), '얼음판 1초 전 예고', wi && ice && (ice.t - wi.t).toFixed(3) + '초');
  const wg = s.evs.find(e => e.type === 'warn' && e.env === 'gust'), gu = s.evs.find(e => e.type === 'gust'), gr = s.evs.find(e => e.type === 'grace');
  ok(wg && gu && near(gu.t - wg.t, 1, dt * 1.5), '돌풍 1초 전 예고', wg && gu && (gu.t - wg.t).toFixed(3) + '초');
  ok(gr && gu && near(gr.t - gu.t, RULES.gust.seconds, dt * 1.5), '돌풍 0.5초 뒤 회복 유예 시작');
}
{
  const s = T.create(); s.approach = 0;
  s.env = {type: 'gust', side: -1, t: RULES.warnSeconds}; const ws = [], cm = [];
  let t = 0; while (t < .9) { T.step(s, dt, pd(s), true); ws.push(s.w); cm.push(s.grace); t += dt; }
  const on = ws.filter(w => w !== 0);
  ok(on.length && on.every(w => w === 2.6) && near(on.length * dt, .5, dt * 1.5), '돌풍 w = ±2.6 rad/s² · 0.5초(손님 쪽 가장자리에서 반대로 · 완화: c를 올려 1.8 → 2.6)', `${(on.length * dt).toFixed(3)}초`);
  ok(near(cm.filter(Boolean).length * dt, .3, dt * 1.5) && RULES.grace.damp === 1.5, '돌풍 뒤 0.3초 감쇠 c×1.5');
}
{
  const mk = () => { const s = T.create(); s.approach = 0; s.env = {type: 'gust', side: 1, t: RULES.warnSeconds + RULES.gust.seconds}; return s; };
  const a = mk(); a.stick = 1; let t = 0; while (t < .29) { a.theta = 34 * DEG; a.omega = 0; T.step(a, dt, 1, true); t += dt; }
  const b = mk(); b.startHold = 0; t = 0; while (t < .49 && b.phase !== 'result') { b.theta = 34 * DEG; b.omega = 0; T.step(b, dt, 0, false); t += dt; }
  b.theta = 34 * DEG; run(b, .05, 0);
  ok(a.phase !== 'result' && a.over === 0 && b.phase === 'result', '회복 유예 중 되돌려 끌면 생존(안 끌면 붕괴)');
}
{
  const s = T.create(); s.approach = 0; s.leg = 1; s.phase = 'walk'; s.phaseTime = 0;
  const evs = run(s, 2.6, pd);
  const warn = evs.find(e => e.type === 'warn'), target = evs.find(e => e.type === 'target');
  ok(warn && target && target.t - warn.t >= RULES.warnSeconds - dt, '환경 예고 1초 동안 새 손님 표적 보류(예고 우선)', warn && target && `${(target.t - warn.t).toFixed(2)}초 뒤 표적`);
  const s2 = T.create(); s2.approach = 0; s2.env = {type: 'ice', side: 0, t: 0}; s2.phaseTime = 3; s2.patience = .9;
  run(s2, .5, pd);
  ok(s2.phaseTime === 3 && s2.patience === .9 && !T.ready(s2), '예고 중 유혹 타이머 정지(인내심도 그대로)');
  ok(T.tap(s2) === null, '예고 중 탭은 무시');
  ok(RULES.ice.damp === .5 && /PROVISIONAL: the ice effect/.test(towerSrc), '얼음판 효과(c×0.5, 1초)는 잠정값으로 표시');
}

// ── 7) combo and fever ──
{
  const s = T.create(); toReady(s); const ticks = [];
  for (let i = 0; i < 5; i++) { forceCatch(s); s.events.length = 0; T.tap(s); ticks.push(...s.events.filter(e => e.type === 'tick' || e.type === 'fever').map(e => e.type === 'tick' ? e.semitone : 'F')); }
  ok(ticks.join() === '0,2,4,5,F', 'Perfect 1~4연속 "딱!" 도·레·미·파, 5연속 피버', ticks.join(' '));
  ok(s.fever === 5 && RULES.feverSeconds === 5, '피버 5초');
  s.phase = 'walk'; s.phaseTime = -50;
  const evs = run(s, 5.1, pd); ok(evs.some(e => e.type === 'feverEnd' && e.reason === 'time') && s.fever === 0, '5초 뒤 피버 끝(원래대로)');
  ok(MIX.fever.semitones === 2 && MIX.fever.tempo === 1.1, '피버: 배경음 +2반음 · 템포 1.1배');
  forceCatch(s); s.fever = 3; s.streak = 5; s.events.length = 0;
  while (Math.abs(T.swingX(s) - T.targetX(s)) < .3) s.swing += .01;
  T.tap(s);
  ok(s.events.some(e => e.type === 'comboBreak') && s.events.some(e => e.type === 'feverEnd' && e.reason === 'break') && s.fever === 0 && s.streak === 0, '끊기면 낮은 "쿵" + 피버 복원');
  ok(/function thud\(\)/.test(html) && /'comboBreak'\)thud\(\)/.test(html) && /'feverEnd'\)setBgmRate\(1\)/.test(html), '"쿵" 소리와 배경음 복원 연결');
}

// ── 8) mix ──
{
  const pr = MIX.order.map(b => MIX.buses[b].priority);
  ok(MIX.order.join() === 'warn,lure,perfect,ui,steps,bgm' && pr.every((p, i) => !i || p < pr[i - 1]), '소리 우선순위: 예고음 > 유혹 한 음 > Perfect "딱!" > 발소리 > 배경음');
  ok(MIX.duck.by.join() === 'warn,lure' && MIX.duck.target === 'bgm' && MIX.duck.db === -6 && MIX.duck.seconds === .5, '예고·유혹 때 배경음 −6 dB · 0.5초 덕킹');
  ok(MIX.stepsOffAtCombo === 3 && /s\.streak>=T\.MIX\.stepsOffAtCombo/.test(html), '콤보 3 이상이면 발소리 끔');
  ok(MIX.master === -3 && MIX.limiter.ratio >= 10 && MIX.voices === 6, '마스터 −3 dB + 리미터 · 동시 6음');
  ok(/dB levels are PROVISIONAL/.test(towerSrc), '버스 dB 값은 잠정값으로 표시');
  const sounds = src('sounds.js'), root = src('../../index.html');
  const map = JSON.parse(sounds.match(/var BT_SOUNDS=(\{[\s\S]*\});?\s*$/)[1]);
  const sums = JSON.parse(sounds.match(/var BT_SOUND_SUMS=(\{[\s\S]*?\});/)[1]);
  const same = Object.keys(map).every(id => { const m = root.match(new RegExp(`<script type="audio/mpeg" id="${id}"[^>]*>([^<]*)</script>`)); return m && m[1].trim() === map[id]; });
  const hashes = Object.keys(map).every(id => createHash('sha256').update(Buffer.from(map[id], 'base64')).digest('hex') === sums[id].sha256);
  ok(Object.keys(map).join() === 'S03,S11,S12,S13,S14,S15,S50,BGM_main' && same && hashes, '소리 8개는 본게임 ElevenLabs 파일 그대로(배경음 파일 무수정)');
  ok(!/varco[\w-]*\.(wav|mp3)|christmas-jam-only|S\d\d_v\b/i.test(html) && Object.values(sums).every(v => !/varco/i.test(v.original)), 'VARCO 소리 사용 없음');
  ok(/playbackRate/.test(html) && /FEVER_RATE=Math\.pow\(2,T\.MIX\.fever\.semitones\/12\)/.test(html) && !/BT_SOUNDS\.BGM_main\s*=/.test(html), '피버 피치는 재생 속도로만(파일 그대로)');
  ok(/'S03',\{detune:300/.test(html) && /'S50',\{offset:1,dur:\.3/.test(html), '얼음판 예고음: S50 0.3초 + S03 +3반음 "철컥"');
  ok(/'S50',\{rate:1\.6,offset:\.5,dur:1/.test(html), '돌풍 예고음: S50 피치 올려 1초 "휘이잉"');
  ok(/sample\('step:S1'\+\(i\+1\)/.test(html) && /vol:\.25\+\.75\*near/.test(html), '접근 발소리 S11~S15, 가까울수록 크게');
}

// ── 9/10/11/12) HUD, input, camera, layout ──
{
  ok(!/function intro\(|ZONE|orderSlots|T\.preview|controlRow|dragMeter|previewBox/.test(html), '띠 없음: 손님 소개 띠·주문서·엄지 구역(B안) 코드 제거');
  ok(/outlined\(String\(n\)/.test(html) && /g\.fillText\(TX\.best\(Math\.max\(bestLayers,s\.best\)\),/.test(html) && /best:n=>`최고 \$\{n\}층`/.test(html) && /#c9cfdc/.test(html), 'HUD 왼쪽 위: 현재 층수(큰 숫자·검은 외곽선) + 최고 M층(작게·회색)');
  ok(/n5=T\.RULES\.feverAfter/.test(html) && /for\(let i=0;i<n5;i\+\+\)\{const x=x0\+i\*\(r\*2\+gap\),on=i<lit/.test(html) && /if\(on\)put\(STAR,x,cy,/.test(html) && /else\{g\.globalAlpha=\.32;put\(tinted\(STAR,'#ffffff'\),x,cy,/.test(html), 'HUD 오른쪽 위: 별 그림 콤보 칸 5개 금색 점등(꺼진 칸은 흐린 별)');
  ok(LAYOUT.top === .12 && LAYOUT.feet === .72 && LAYOUT.safeBottom === .28 && near(LAYOUT.feet + LAYOUT.safeBottom, 1), '배치: 탑·고양이 12%~72%, 하단 28% 안전 여백');
  ok(LAYOUT.ring === 56 && LAYOUT.ring === INPUT.fullPx && LAYOUT.ringSeconds === .3 && /T\.stickFromDrag\(ptr\.dx\)/.test(html) && !/inZone/.test(html), '화면 어디서나 드래그 · 시작점 56px 링 0.3초(끝까지 끄는 거리)');
  ok(/ptr\.x0=T\.followOrigin\(ptr\.x0,e\.clientX\);ptr\.dx=e\.clientX-ptr\.x0;/.test(html), '화면 코드가 끄는 기준점을 손가락 따라 옮김(T.followOrigin)');
  ok(/<script src="tower\.js\?v=\d{8}[a-z]?"><\/script>/.test(html), '규칙 파일에 버전 표시: 캐시에 남은 옛 tower.js가 새 화면과 섞이지 않게');
  ok(/const taps=new Map\(\)/.test(html) && /if\(ptr&&e\.pointerId!==ptr\.id\)\{taps\.set\(/.test(html) && /if\(!cancelled&&T\.isTap\(performance\.now\(\)-tp\.t,tp\.moved\)\)press\(\)/.test(html), '두 번째 손가락은 톡만: 끌던 손가락은 그대로 유지');
  ok(/for\(const type of \['touchstart','touchmove','touchend','touchcancel'\]\)cv\.addEventListener\(type,e=>\{if\(e\.cancelable\)e\.preventDefault\(\);\},\{passive:false\}\)/.test(html)
    && /-webkit-touch-callout:none/.test(html) && /'contextmenu','selectstart','dragstart','gesturestart','gesturechange'/.test(html), '아이폰 사파리: 길게 눌러도 돋보기·메뉴·확대가 뜨지 않게 막음');
  ok(CAMERA.feet === .72 && CAMERA.topLimit === .14 && CAMERA.perLayer === .03 && CAMERA.minZoom === .65, '카메라: 발 72% 고정 · 꼭대기 14% · 층당 3% · 최대 0.65배');
  ok(T.zoomFor(9, null) === 1 && near(T.zoomFor(8, 8), .97) && near(T.zoomFor(10, 8), .91) && T.zoomFor(30, 8) === .65 && T.zoomFor(9, 8, .8) === .8 && T.zoomFor(9, 8, .3) === .65, '줌: 14% 닿은 뒤 층당 −3%(넘칠 땐 더), 0.65 아래로는 안 감');
  // 2026-12-20 (냥펭): the target strip (3 cells, perfect bar, patience bar) is gone; only the bread moves above the tower top
  ok(/const swingAt=x=>topAt\[0\]\+x\*SWING_W\*unit\(\)\*LAYER_W\*scene\.zoom/.test(html) && /const SWING_W=2\.6;/.test(html) && /by=topAt\[1\]-u\*\.2\*z/.test(html)
    && /bread\(kind,bx,by,bw,bh,show\)/.test(html) && /breadSwing\(u\);/.test(html), '꽂을 빵: 탑 꼭대기 바로 위에서 좌우로 움직임(탑 층과 같은 크기)');
  ok(!/cellsStrip/.test(html) && !/rects\.cells/.test(html) && !/T\.CELLS/.test(html) && !/pbw/.test(html) && !/const sx=/.test(html), '게이지 없음: 표적 3칸·Perfect 막대·인내심 줄을 그리지 않음');
  ok(/if\(tx!==0\)bread\(kind,swingAt\(tx\),by,bw,bh,\.42\*show\)/.test(html), '놓을 자리가 탑 한가운데가 아닌 손님(지그재그·움직이는 표적)만 흐린 빵으로 자리 표시');
  ok(/function impatientMark\(fig,u\)/.test(html) && /if\(!fig\|\|s\.phase!=='catch'\|\|!s\.impatient\)return;/.test(html) && /bubble\(fig,u\);impatientMark\(fig,u\);/.test(html), '인내심 30% 아래: 줄 대신 손님 머리 위 느낌표');
  ok(/blue flash/.test(html) && /if\(warn&&e\.t<\.3\)\{g\.fillStyle=`rgba\(120,190,255,/.test(html) && /const fog=/.test(html) && /fl=warn&&!reduce\?\.5\+\.5\*Math\.sin\(e\.t\*30\):1;/.test(html) && /put\('props\/ice\.png',px,feetY/.test(html), '얼음판 예고 화면: 화면 파랗게 번쩍 + 깜빡이는 얼음판 그림 + 서리 안개');
  ok(/if\(e\.t<\.3\)\{g\.globalAlpha=\.9\*\(1-e\.t\/\.3\);\s*for\(let r=0;r<10;r\+\+\)[^\n]*put\('props\/snow\.png'/.test(html) && /if\(on\)for\(const k of \[0,1\]\)put\('props\/arrow\.png'/.test(html) && /on=reduce\|\|Math\.floor\(e\.t\*8\)%2===0/.test(html)
    && /for\(const p of scene\.particles\)[^\n]*put\('props\/snow\.png',p\.x,p\.y,p\.leaf\?9:5\.5\)/.test(html), '돌풍 예고 화면: 바람 쪽 0.3초 눈 소용돌이 + 크고 작은 눈송이 + 화살표 그림 2개 깜빡임');
  ok(/if\(s\.grace\)\{const gr=/.test(html) && /if\(s\.grace&&!fall\)/.test(html), '회복 유예 0.3초: 가장자리 밝아짐');
  ok(/put\(s\.approach>0\?tinted\(key,'#1a2246'\):key,x,feetY,pw,ph/.test(html) && /a small arrow at the edge/.test(html) && /if\(s\.approach>0\)\{const ay=[^\n]*\n[^\n]*put\('props\/arrow\.png'/.test(html), '접근: 가장자리 실루엣(손님 그림 윤곽 그대로) + 작은 화살표 그림');
  ok(/fig\.headY-bh/.test(html) && /fig\.side<0/.test(html), '말풍선은 손님 머리 위(가장자리 쪽)에만');
}

// ── tap boundary (완화: 200 ms · 16 px, was B안 120 ms · 10 px) ──
{
  ok(INPUT.tapMs === 200 && INPUT.tapPx === 16, '톡 판정(완화): 200 ms · 16 px', `tapMs ${INPUT.tapMs} · tapPx ${INPUT.tapPx}`);
  const inside = [[0, 0], [60, 5], [119, 0], [150, 9], [199.9, 15], [0, 15.9], [199, -15]], outside = [[200, 0], [0, 16], [200, 16], [201, 3], [50, 17], [80, -16], [250, 0], [100, 18]];
  ok(inside.every(([ms, px]) => T.isTap(ms, px)), '경계 안쪽(200 ms 미만이고 16 px 미만)은 톡', inside.map(v => v.join('ms/') + 'px').join(', '));
  ok(outside.every(([ms, px]) => !T.isTap(ms, px)), '경계 바깥(200 ms 이상이거나 16 px 이상)은 톡이 아님', outside.map(v => v.join('ms/') + 'px').join(', '));
  ok(T.isTap(150, 0) && T.isTap(0, 11) && T.isTap(120, 14), '120 ms · 10 px 기준으로는 놓치던 150 ms 톡, 11 px·14 px 미끄러진 톡도 꽂힘');
  ok(/const quick=T\.isTap\(performance\.now\(\)-ptr\.t,ptr\.moved\)/.test(html) && !/<250&&ptr\.moved<12/.test(html), '화면 코드가 T.isTap(200 ms · 16 px)으로 판정');
  // 2026-12-20 (냥펭): a touch of 0.2 s or less never changes the tilt
  ok([[0, 0], [50, 0], [120, 40], [199, 200], [200, 300]].every(([ms, px]) => !T.dragLive(ms, px)) && [[200.1, 0], [201, 0], [250, 60], [1000, 0]].every(([ms, px]) => T.dragLive(ms, px)),
    '짧은 터치: 0.2초까지는 얼마나 미끄러져도 탑을 밀지 않음, 0.2초를 넘기면 끌기');
  ok(/function dragOn\(\)\{return !!ptr&&T\.dragLive\(performance\.now\(\)-ptr\.t,ptr\.moved\);\}/.test(html) && /function stickNow\(\)\{return ptr\?\(dragOn\(\)\?T\.stickFromDrag\(ptr\.dx\):0\):keyStick;\}/.test(html)
    && /T\.step\(s,dt,stick,dragOn\(\)\|\|keyStick!==0\);/.test(html), '화면 코드: 0.2초 전에는 스틱 0 · 누름 아님으로 규칙에 넘김');
  {
    // a tap-length touch leaves the physics exactly as an untouched run
    const a = T.create(), b = T.create(); a.startHold = b.startHold = 0;
    for (let t = 0; t < .2; t += dt) { T.step(a, dt, 0, false); T.step(b, dt, T.dragLive(t * 1000, 80) ? 1 : 0, T.dragLive(t * 1000, 80)); }
    ok(a.theta === b.theta && a.omega === b.omega && b.stick === 0, '0.2초 동안 80px을 미끄러진 터치: 기울기·각속도가 손 안 댄 판과 똑같음', `${(b.theta / DEG).toFixed(3)}°`);
  }
}

// ── first 5 seconds, no words (첫 플레이어블 점검) ──
{
  ok(RULES.startTilt === 12 * DEG && near(T.create().theta / DEG, 12), '시작 기울기 실제 값 12°(완화: 20° → 12°)', (T.create().theta / DEG).toFixed(1) + '°');
  {
    // start hold: the tower waits for the first touch, at most 2.5 s
    const w = T.create(); let t = 0; while (t < 2.4) { T.step(w, dt, 0, false); t += dt; }
    ok(RULES.startHold === 2.5 && w.startHold > 0 && near(w.theta, 12 * DEG, 1e-12) && w.omega === 0 && w.time > 2.3, '시작 대기: 손대기 전 2.4초 동안 탑이 12° 그대로(시간·손님 접근은 흐름)', `${(w.theta / DEG).toFixed(1)}° · 손님 접근 ${w.approach}`);
    const h = T.create(); T.step(h, dt, 0, true);
    ok(h.startHold === 0 && h.omega !== 0, '시작 대기: 손을 대는 순간 풀림(끌지 않고 대기만 해도)');
    const idle = T.create(); run(idle, 20, 0);
    ok(idle.phase === 'result' && !idle.result.delivered && idle.time > 2.5 + 1, '시작 대기: 2.5초가 지나면 손대지 않아도 움직이기 시작해 무너짐', `${idle.time.toFixed(1)}초`);
    const c = T.create(); c.result = {restartFrom: 'start'}; c.phase = 'result'; T.restart(c);
    ok(c.startHold === RULES.startHold && near(c.theta, 12 * DEG), '재시작한 판도 첫 손대기를 기다림');
    ok(/if\(s\.tutorial===1\|\|s\.startHold>0\|\|s\.time<1\)\{\s*scene\.tutorial='drag'/.test(html) && /const waitShake=s\.startHold>0/.test(html), '화면: 기다리는 동안 탑이 살짝 떨리고 끌기 안내가 계속 보임');
  }
  ok(!/fillText\('어디서나 좌우로/.test(html) && /if\(s\.tutorial===1\)lines=TX\.coach\.drag;/.test(html) && /else if\(scene\.coachDone>0&&scene\.coachDone<4\)\{lines=TX\.coach\.done;/.test(html) && /if\(!lines\)return;/.test(html),
    '설명 글귀는 첫 판 튜토리얼(coach) 때만, 그 밖에는 없음');
  ok(/function tutorial\(u\)/.test(html) && /for\(const d of \[-1,1\]\)/.test(html) && /const lean=Math\.sign\(s\.theta\)\|\|1/.test(html) && /hand\(W\/2\+lean\*ease\(ph\/\.7\)\*u\*1\.1/.test(html), '튜토리얼: 기운 3층 + 좌우 화살표(기운 쪽이 또렷) + 기운 쪽으로 쓸어 주는 손가락');
  ok(!/scene\.tutorial='tap'/.test(html) && /s\.customer!==0\|\|s\.resumed\|\|s\.leg!==0\|\|s\.judgments\.length/.test(html)
    && /if\(T\.isFirstBread\(s\)&&Math\.abs\(T\.swingX\(s\)-tx\)<=T\.perfectWindow\(s\)\)bread\(kind,bx,by\+bh\*\.095,bw\*1\.18,bh\*1\.18,show,'#ffd23c'\);/.test(html), '톡 손가락 아이콘 없음(게이지와 함께 뺌) · 첫 빵은 맞는 순간 빵 테두리가 금색');
  const s = T.create(); run(s, 5, pd, T.ready);
  ok(T.ready(s) && s.time < 5 && T.customer(s).name === '포슬', '첫 빵이 나오는 때는 5초 안(포슬)', s.time.toFixed(2) + '초');
}

// ── kept from earlier deltas ──
{
  const s = T.create();
  ok(s.layers.length === 3 && near(s.theta, 12 * DEG), '빵 3층·12° 기울어진 시작', `${s.layers.length}층, ${(s.theta / DEG).toFixed(1)}°`);
  toReady(s); lineUp(s); T.tap(s);
  let t = 0; while (s.phase === 'walk') { T.step(s, dt, pd(s), true); t += dt; }
  ok(near(t, 2, dt * 1.5), '탭 후 2초 걷기', t.toFixed(3) + '초');
}
ok(Object.keys(T.MATERIALS).length === 5, '빵 물성 5종');
{
  const s = play(0); const bulbs = s.evs.filter(e => e.type === 'bulb');
  ok(bulbs.length === 20 && bulbs.every((b, i) => !i || near(b.t - bulbs[i - 1].t, .08, dt * 1.5)), '트리 도착 0.08초 간격 점등');
  ok(s.result.delivered && s.result.restartFrom === 'next' && T.tap(s).restart === 'next' && s.customer === 1, '결과 카드 1탭 재시작(성공 → 다음 손님)');
}
{
  const s = T.create(); s.leg = 3; s.approach = 0; s.theta = 40 * DEG; run(s, 1, 0);
  ok(s.result.restartFrom === 'start', '70% 미만은 처음부터');
  const b = play(0, {until: x => x.leg >= 6 && x.phase === 'catch'}); b.theta = 40 * DEG; run(b, 1, 0);
  ok(b.result.restartFrom === 'checkpoint', '70% 이상은 70% 지점부터');
  const before = b.checkpoint.layers.length; T.tap(b);
  ok(b.layers.length === before && b.lure === 1 && b.resumed && b.approach === 0, '70% 지점 재시작은 쌓은 빵 그대로 · 바로 유혹');
}
ok(T.COMBOS.length === 3, '조합 3개');
{
  const s = T.create(); s.layers = [{kind: 'milk', offset: 0}]; forceCatch(s); s.leg = 4; lineUp(s);   // 포슬 order[4] = cheese
  T.tap(s); ok(s.combos[0] === '치즈 밀크', '조합 발동: 우유 위 치즈 → 치즈 밀크');
}
ok(T.FACES.length === 4 && T.JUICE.length === 2, '표정 4종 · 뽕맛 2개');
{
  const s = T.create({customer: 5}); s.result = {restartFrom: 'day'}; s.phase = 'result'; T.tap(s);
  ok(s.customer === 0, '엔들리스 없음: 여섯 번째 손님 뒤 하루 끝 → 첫 손님부터');
  ok(!/endless/i.test(towerSrc.replace(/no endless mode/g, '')), '엔들리스 모드 코드 없음');
  ok(!/도감|collection|pokedex/i.test(towerSrc + html), '도감 없음');
}
ok(T.TITLE === '한 층만 더' && /<title>한 층만 더<\/title>/.test(html), '제목 "한 층만 더"');
{
  const tk = T.resultTicks({progress: 5 / 7, tilt: 20});
  ok(tk.legs.length === 8 && tk.resume === .7 && tk.tilt.length === 9 && /ruler\(/.test(html), '결과 카드 눈금(진행 0~7 + 70% 표시, 기울기 0~32°)');
}
{
  const a = T.create(); a.approach = 0; a.phase = 'walk'; a.phaseTime = -50; a.theta = 25 * DEG; a.omega = 0; run(a, dt, 0); a.theta = 5 * DEG; a.omega = 0; run(a, dt, 0);
  ok(a.saves === 1 && a.score === RULES.saveBonus, '아슬아슬: 24° 이상 → 8° 이하 복귀 +80');
}
{
  const s = T.create(); ok(T.isFirstBread(s) && near(T.perfectWindow(s), .06 * 1.8), '첫 빵만 Perfect 폭 1.8배');
  ok(near(T.streakMult(1), 1) && near(T.streakMult(3), 1.2) && near(T.streakMult(9), 1.4), '연속 배율 ×1.0 → 최대 ×1.4');
  toReady(s); const p0 = s.patience; let t = 0; while (t < 1.9) { T.step(s, dt, pd(s), true); t += dt; }
  ok(s.patience === p0, '인내심: 처음 2초는 그대로');
  while (t < 3) { T.step(s, dt, pd(s), true); t += dt; }
  ok(near(s.patience, 1 - RULES.patienceDrain * (s.phaseTime - 2), .02), '인내심: 그 뒤 초당 0.22 감소', s.patience.toFixed(3));
  const d = T.create(); toReady(d); t = 0; while (d.phase === 'catch' && t < 6) { T.step(d, dt, pd(d), true); t += dt; }
  ok(d.judgments.length === 1 && near(t, RULES.autoDrop, .1), '안 눌러도 5초면 빵이 떨어짐(유혹 타이머)', t.toFixed(2) + '초');
}
{
  const s = T.create(); let t = 0, firstTap = -1;
  while (s.phase !== 'result' && t < 90) {
    T.step(s, dt, pd(s), true); t += dt;
    if (T.ready(s) && Math.abs(T.swingX(s) - T.targetX(s)) <= T.perfectWindow(s)) { T.tap(s); if (firstTap < 0) firstTap = t; }
  }
  ok(s.result.delivered && firstTap < 10 && t < 60, '첫 주문 10초 안에 진입 · 첫 배달 카드까지 1분 안', `첫 꽂기 ${firstTap.toFixed(1)}s · 카드 ${t.toFixed(1)}s`);
  ok(s.result.tip === Math.round(s.patience * RULES.tipMax) && s.result.height === s.layers.length && s.best === s.layers.length, '팁 = 인내심 × 200 · 결과에 탑 높이·최고 층');
}

// ── 재시작 카운터 (breadTowerStats.v1 · 12/22 판정 = 재시작 / 결과 카드 ≥ 70 %) ──
{
  const S = require('./stats.js');
  const mkStore = () => { const m = new Map(); return {m, getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)}; };
  let tick = 0; const clock = () => `2026-12-18T00:00:${String(tick++).padStart(2, '0')}Z`;
  ok(S.KEY === 'breadTowerStats.v1' && S.PASS === .7, '카운터 저장 키 breadTowerStats.v1 · 판정선 70%');
  // a page: first run → card (drawn 3 times) → 1-tap restart → card → restart → card, no restart
  const st = mkStore(), a = S.create(st, clock);
  a.runStarted(); const first = [a.resultShown(), a.resultShown(), a.resultShown()];
  ok(first[0] === true && first[1] === false && first[2] === false && a.get().resultsShown === 1, '중복 결과 카드 가드: 같은 판에서 3번 그려도 결과 카드 1', JSON.stringify(first));
  ok(a.restarted() === true && a.restarted() === false, '같은 판 재시작은 1번만');
  a.runStarted(); a.resultShown(); a.restarted(); a.runStarted(); a.resultShown();
  const v = a.get(), saved = JSON.parse(st.getItem(S.KEY));
  ok(v.runsStarted === 3 && v.resultsShown === 3 && v.restarts === 2, '판 시작 3 · 결과 카드 3 · 재시작 2', JSON.stringify([v.runsStarted, v.resultsShown, v.restarts]));
  ok(Object.keys(saved).join() === 'runsStarted,resultsShown,restarts,firstAt,lastAt' && saved.firstAt === '2026-12-18T00:00:00Z' && saved.lastAt > saved.firstAt, '저장 값 { runsStarted, resultsShown, restarts, firstAt, lastAt }');
  ok(near(v.ratio, 2 / 3) && v.pass === false && S.format(v) === '판 시작 3 · 결과 카드 3 · 재시작 2 · 비율 67%', '비율 = 재시작 / 결과 카드 = 2/3 → 67% (70% 미만 불통과)', S.format(v));
  ok(S.ratio({restarts: 7, resultsShown: 10}) === .7 && S.ratio({restarts: 69, resultsShown: 100}) < S.PASS && S.ratio({restarts: 0, resultsShown: 0}) === null
    && S.format({runsStarted: 0, resultsShown: 0, restarts: 0}) === '판 시작 0 · 결과 카드 0 · 재시작 0 · 비율 –%', '비율 경계: 7/10 = 70% 통과 · 69/100 불통과 · 결과 카드 0이면 비율 없음');
  // reload: a new page on the same storage starts a run but no restart; a restart before any card is ignored
  const b = S.create(st, clock); b.runStarted();
  ok(b.restarted() === false && b.get().runsStarted === 4 && b.get().restarts === 2, '새로고침·첫 시작은 재시작이 아님(판 시작만 +1)');
  // reset clears storage; the run under way stays uncounted
  b.resultShown(); const r = b.reset();
  ok(!st.m.has(S.KEY) && r.runsStarted === 0 && b.resultShown() === false && b.restarted() === false && b.get().restarts === 0, '초기화: 저장 값 삭제 · 진행 중인 판은 세지 않음');
  // no localStorage, or one that throws: memory values, no throw
  const bad = {getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); }};
  let threw = false, c, d;
  try { c = S.create(bad); c.runStarted(); c.resultShown(); c.restarted(); c.reset(); c.runStarted(); d = S.create(null); d.runStarted(); } catch (e) { threw = true; }
  ok(!threw && c.get().storage === 'memory' && c.get().runsStarted === 1 && d.get().storage === 'memory' && d.get().runsStarted === 1, 'localStorage를 못 쓰면 메모리로 떨어지고 멈추지 않음');
  const full = {getItem: () => null, setItem() { throw new Error('quota'); }, removeItem() {}};
  const q = S.create(full); q.runStarted(); q.runStarted();
  ok(q.get().runsStarted === 2 && q.get().storage === 'memory', '저장 실패(용량 초과)도 메모리로 계속 셈');
  // the rules' own run → result → restart, with the same hooks as index.html
  const g = S.create(mkStore()); const s = T.create(); g.runStarted();
  const hook = evs => { for (const e of evs) if (e.type === 'collapse' || e.type === 'delivered') g.resultShown(); };
  hook(run(s, 10, 0)); hook([{type: 'collapse'}]);   // the card drawn again: same run
  const r1 = T.tap(s); if (r1 && r1.restart) { g.restarted(); g.runStarted(); }
  ok(s.phase !== 'result' && r1.restart && JSON.stringify([g.get().runsStarted, g.get().resultsShown, g.get().restarts]) === '[2,1,1]', '규칙 흐름: 무너짐 → 결과 카드 → 1탭 재시작 = 판 2 · 카드 1 · 재시작 1');
  // index.html: hooks in place, overlay and reset only behind ?stats=1
  const ovl = html.slice(html.indexOf("get('stats')==='1'"));
  ok(/<script src="stats\.js"><\/script>/.test(html) && /window\.__breadTowerStats=\(\)=>stats\.get\(\)/.test(html)
    && /if\(r&&r\.restart\)\{stats\.restarted\(\);stats\.runStarted\(\);/.test(html)
    && /'collapse'\)\{stats\.resultShown\(\);/.test(html) && /'delivered'\)\{stats\.resultShown\(\);/.test(html)
    && (html.match(/stats\.runStarted\(\)/g) || []).length === 2, 'index.html: 판 시작·결과 카드·재시작 훅과 window.__breadTowerStats');
  ok(html.includes("if(new URLSearchParams(location.search).get('stats')==='1'){") && /confirm\(/.test(ovl) && /stats\.reset\(\)/.test(ovl)
    && html.indexOf('stats.reset()') > html.indexOf("get('stats')==='1'") && html.indexOf('confirm(') > html.indexOf("get('stats')==='1'"), '오버레이·초기화(한 번 더 확인)는 ?stats=1에서만');
}

// ── 로우폴리 빵 에셋 (assets/bread-<종류>.png · assets/models/*.glb) ──
{
  const {existsSync, statSync} = await import('node:fs');
  const kinds = Object.keys(T.MATERIALS);
  const png = kinds.map(k => new URL('assets/bread-' + k + '.png', here)), glb = kinds.map(k => new URL('assets/models/bread-' + k + '-lowpoly.glb', here));
  const head = (u, n) => readFileSync(u).subarray(0, n);
  ok(kinds.length === 5 && png.every(u => existsSync(u) && head(u, 4).toString('hex') === '89504e47' && statSync(u).size < 100000), '빵 그림 5장(PNG, 각 100KB 미만)', kinds.join(','));
  ok(glb.every(u => existsSync(u) && head(u, 4).toString() === 'glTF' && statSync(u).size < 300000), '로우폴리 모델 5개(GLB, 각 300KB 미만)');
  ok(/g\.drawImage\(tint\?tinted\(path,tint\):PIC\[path\]\.im,x-w\*\.53,y-h\*1\.1,w\*1\.06,h\*1\.14\)/.test(html), '빵 그리기: 늘 그림으로, 같은 칸에');
  const cats = ['idle', 'cheer', 'ouch', ...Array.from({length: 12}, (_, i) => 'run' + String(i).padStart(2, '0'))].map(k => new URL('assets/cat/' + k + '.webp', here));
  ok(cats.every(u => existsSync(u) && head(u, 4).toString() === 'RIFF' && head(u, 12).subarray(8).toString() === 'WEBP' && statSync(u).size < 30000), '산타복 치즈캣 그림 15장(WEBP, 각 30KB 미만)');
  ok(/f==='happy'\?'cheer':f==='cry'\?'ouch':'idle'/.test(html) && /put\(key,x,y\+bob,d,d,0,\.5,feet\/size,run\);/.test(html) && /if\(f==='tense'\)put\('props\/drop\.png'/.test(html), '고양이: 표정별 산타 치즈캣 그림(땀·눈물도 그림)');
  ok(/const BREAD_SCALE=\.65,LAYER_W=1\.45\*BREAD_SCALE,LAYER_H=\.62\*BREAD_SCALE;/.test(html) && /h\+=u\*LAYER_H\*T\.MATERIALS/.test(html) && /bw=u\*LAYER_W;/.test(html), '빵 크기 65%: 그리기와 탑 높이(카메라)가 같은 값을 씀');
  const webp = u => existsSync(u) && head(u, 4).toString() === 'RIFF' && head(u, 12).subarray(8).toString() === 'WEBP' && statSync(u).size < 30000;
  const scene = ['house', 'lamp', 'kiosk', 'tree'].map(k => new URL('assets/scene/' + k + '.webp', here));
  const custs = ['posul', 'kakao', 'yuki', 'pureum', 'meri', 'chorong'].map(k => new URL('assets/customers/' + k + '.webp', here));
  ok(scene.every(webp) && custs.every(webp) && T.CUSTOMERS.length === 6, '배경 소품 4장 + 손님 6장(WEBP, 각 30KB 미만)');
  ok(/const path='scene\/tree\.webp',th=u\*4\.5/.test(html) && /const ph=uu\*1\.7/.test(html) && /function props\(ly\)/.test(html) && /put\('props\/pine\.png'|tinted\('props\/pine\.png'/.test(html), '트리하우스·손님·마을 소품·전나무 그림');
  const F_RULERS = [...html.matchAll(/rulers:(\[\[[^\n]*?\]\])/g)].map(m => JSON.parse(m[1].replace(/([[,])\./g, '$10.')).length);
  const ui = ['U03', 'U04', 'U06'].map(k => new URL('assets/ui/' + k + '.webp', here));
  ok(ui.every(u => existsSync(u) && head(u, 4).toString() === 'RIFF' && statSync(u).size < 120000), '결과 카드 틀 3장(WEBP, 각 120KB 미만)');
  ok(/key=!r\.delivered\?'U06':best\.isNew\?'U04':'U03'/.test(html) && !/cardPlain|cardFramed/.test(html) && /if\(s\.phase==='result'\)card\(\);/.test(html)
    && /F\.rulers\.forEach/.test(html) && F_RULERS.length === 3 && F_RULERS.every(n => n === 2) && /const next=TX\.next\(r\);/.test(html) && /next:r=>'탭 · '\+\(/.test(html), '결과 카드: 늘 성공 U03·최고 기록 U04·무너짐 U06 틀로, 점수·빵·눈금 2개·다음 단계');
  ok(/if\(p>=1\)\{loading=false;/.test(html) && !/loadT0/.test(html) && /if\(loading&&loadingFrame\(now\)\)\{requestAnimationFrame\(frame\);return;\}/.test(html)
    && (html.match(/if\(loading\)\{retryPics\(\);return;\}/g) || []).length === 2, '처음 불러올 때: 그림이 모두 들어온 뒤에만 판이 시작됨, 그동안의 입력은 못 받은 그림을 다시 받기만 함');
  ok(/H\*\.4-p\.t\*u\*\.5-p\.slot\*u\*\.66/.test(html) && /while\(used\.includes\(k\)\)k\+\+;p\.slot=k;/.test(html), '같이 뜬 판정 글자는 겹치지 않게 위로 쌓임');
  ok(/const SHADE='#283c78';/.test(html) && /g\.globalAlpha=a\*\.16;put\(tinted\(path,SHADE\)/.test(html) && (html.match(/^\s*(?:if\(s\.approach<=0\))?shadow\((?:key|path),x/gm) || []).length === 3, '고양이·손님·트리하우스 발밑 그림자(각 그림의 윤곽)');

  // ── 2026-12-26 · 코드로 그린 도형·시스템 이모지·얼굴 있는 빵 금지 ──
  // The page draws pictures, words and whole-canvas washes, nothing else. No stand-in is left to fall back to.
  const code = html.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
  const shapes = code.match(/\b(?:g|x)\.(?:arc|arcTo|ellipse|rect|roundRect|lineTo|moveTo|quadraticCurveTo|bezierCurveTo|beginPath|closePath|clip|strokeRect|clearRect|fill|stroke|setLineDash)\(|new Path2D/g) || [];
  ok(shapes.length === 0, '화면에 코드로 그린 도형이 하나도 없음(원·선·사각형·곡선)', shapes.join(' '));
  const washes = [...code.matchAll(/\.fillRect\(([^)]*)\)/g)].map(m => m[1]);
  ok(washes.length > 0 && washes.every(w => w === '0,0,W,H' || w === '0,0,c.width,c.height'), '색 채우기는 화면 전체(하늘·번쩍임·어둡게)와 그림 물들이기에만', washes.length + '곳');
  const emoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;
  ok([html, towerSrc, src('stats.js')].every(t => !emoji.test(t)), '시스템 이모지 없음(화면·규칙·통계 코드)');
  const sizes = [...code.matchAll(/\$\{([^}]*)\}px system-ui/g)].map(m => m[1]);
  ok(sizes.length >= 12 && sizes.every(z => /^fpx\(/.test(z) || /^(?:fz|fs|ms|wm)$/.test(z)) && ['fz=fpx(', 'fs=fpx(', 'ms=fpx(', 'wm=fpx('].every(d => code.includes(d))
    && [...code.matchAll(/\bfs=([^;,]*)/g)].every(m => m[1].startsWith('fpx(')) && /const fpx=v=>Math\.max\(Math\.ceil\(W\*30\/1080\),Math\.round\(v\)\);/.test(code), '글자 크기: 모두 1080 폭 기준 30px 아래로 내려가지 않음', sizes.length + '곳');
  // every picture the page asks for is listed, exists and is what its name says
  const PICS = new Function('T', html.slice(html.indexOf('const PICS=['), html.indexOf('const PIC={}')) + 'return PICS;')(T);
  const kind = u => { const h = head(u, 12); return h.toString('hex', 0, 4) === '89504e47' ? 'png' : h.toString('latin1', 0, 4) === 'RIFF' && h.toString('latin1', 8, 12) === 'WEBP' ? 'webp' : ''; };
  const files = PICS.map(k => new URL('assets/' + k, here));
  ok(PICS.length === 48 && new Set(PICS).size === PICS.length && files.every((u, i) => existsSync(u) && kind(u) === PICS[i].split('.').pop() && statSync(u).size < 120000), '쓰는 그림이 모두 파일로 있고 형식이 맞음', PICS.length + '장 · ' + Math.round(files.reduce((n, u) => n + statSync(u).size, 0) / 1000) + 'KB');
  const used = [...code.matchAll(/'((?:props|scene|ui|cat|customers)\/[\w-]+\.(?:png|webp))'/g)].map(m => m[1]);
  ok(used.length >= 15 && used.every(k => PICS.includes(k)), '코드가 부르는 그림은 모두 먼저 불러오는 목록에 있음', [...new Set(used)].length + '종');
  ok(/if\(document\.hidden\)\{heldSound=ac\.state==='running';if\(heldSound\)ac\.suspend\(\);\}\s*else if\(heldSound\)\{heldSound=false;ac\.resume\(\);\}/.test(html), '다른 앱·탭으로 가면 소리가 멈추고 돌아오면 이어짐');
}

// ── 2026-12-20 · tutorial (first play, in words) ──
{
  ok(T.create().tutorial === 0 && T.create({customer: 0}).tutorial === 0 && T.create({customer: 1, tutorial: true}).tutorial === 0, '튜토리얼: 요청한 첫 손님 판에서만 켜짐(기본은 꺼짐)');
  const s = T.create({customer: 0, tutorial: true});
  ok(s.tutorial === 1 && s.events.some(e => e.type === 'tutorial' && e.step === 1), '튜토리얼 1단계(끌어서 세우기)로 시작');
  run(s, 12, 0);
  ok(s.tutorial === 1 && near(s.theta, 12 * DEG, 1e-12) && s.approach === RULES.approachSeconds && s.phase === 'catch', '1단계: 손대기 전에는 12초가 지나도 탑·손님이 그대로 기다림', `${(s.theta / DEG).toFixed(1)}° · 접근 ${s.approach}`);
  // holding without dragging: the tower falls onto the 32° line and stays (no collapse)
  const h = T.create({customer: 0, tutorial: true}); let t = 0; while (t < 8) { T.step(h, dt, 0, true); t += dt; }
  ok(h.phase !== 'result' && near(Math.abs(h.theta), RULES.collapseAngle, 1e-9) && h.over === 0 && h.tutorial === 1, '1단계: 누르기만 하면 32°까지 기울지만 무너지지 않음', `${(h.theta / DEG).toFixed(1)}°`);
  const e2 = run(s, 6, pd, s => s.tutorial === 2);
  ok(s.tutorial === 2 && Math.abs(s.theta) <= RULES.tutorialUpright + 1e-9 && e2.some(e => e.type === 'tutorial' && e.step === 2) && RULES.tutorialUpright === 5 * DEG, '끌어서 5° 안으로 세우면 2단계(빵 톡)', `${(s.theta / DEG).toFixed(1)}° · ${s.time.toFixed(1)}초`);
  run(s, 5, pd, T.ready);
  const p0 = s.patience; run(s, 9, pd);
  ok(T.ready(s) && s.patience === p0 && s.phase === 'catch' && s.judgments.length === 0, '2단계: 9초를 기다려도 인내심이 줄지 않고 빵이 저절로 떨어지지 않음');
  lineUp(s); const j = T.tap(s);
  ok(j && j.judge === 'perfect' && s.tutorial === 3 && s.events.some(e => e.type === 'tutorial' && e.step === 3), '빵을 꽂으면 3단계(걸으며 균형)');
  const e3 = run(s, 6, pd, s => s.tutorial === 0);
  ok(s.tutorial === 0 && s.phase === 'catch' && s.leg === 1 && e3.some(e => e.type === 'tutorial' && e.step === 0) && Math.abs(s.theta) <= RULES.tutorialSafe, '첫 걸음을 마치면 튜토리얼 끝', `${s.time.toFixed(1)}초`);
  // after the tutorial the normal rules are back: the tower can fall, and a restart has no tutorial
  run(s, 30, 0);
  ok(s.phase === 'result' && !s.result.delivered, '튜토리얼이 끝난 뒤에는 원래대로 무너질 수 있음');
  T.restart(s);
  ok(s.tutorial === 0 && s.startHold === RULES.startHold, '다시 시작한 판에는 튜토리얼이 없음');
  // a full careful run with the tutorial still delivers
  const full = T.create({customer: 0, tutorial: true}); let tt = 0;
  while (full.phase !== 'result' && tt < 120) { T.step(full, dt, pd(full), true); if (T.ready(full) && Math.abs(T.swingX(full) - T.targetX(full)) < .015) T.tap(full); tt += dt; }
  ok(full.phase === 'result' && full.result.delivered && full.tutorial === 0, '튜토리얼로 시작한 판도 끝까지 배달됨', `${full.time.toFixed(1)}초`);
  ok(/const TUT_KEY='hanCheungManDeo\.tutorialDone';/.test(html) && /QS\.get\('tutorial'\)/.test(html) && /T\.create\(\{customer:0,tutorial:wantTutorial\}\)/.test(html)
    && /if\(ev\.step===0\)\{scene\.coachDone=\.0001;try\{localStorage\.setItem\(TUT_KEY,'1'\);\}catch\{\}\}/.test(html), '화면: 처음 한 번만(기기에 기억), ?tutorial=1 다시 보기 · ?tutorial=0 건너뛰기');
  ok(/function coach\(u\)/.test(html) && /tutorial\(u\);coach\(u\);/.test(html) && /else if\(s\.tutorial===2\)lines=T\.ready\(s\)&&s\.cells>=T\.RULES\.cellsSweep\?TX\.coach\.tap:TX\.coach\.come;/.test(html)
    && /else if\(s\.tutorial===3\)lines=TX\.coach\.walk;/.test(html), '화면: 단계마다 안내 글(끌기 → 손님 오는 중 → 톡 → 걷기 → 마무리)');
}

// ── 2026-12-20 · English version ──
{
  const hangul = /[\u3131-\u318e\uac00-\ud7a3]/, ascii = v => typeof v === 'string' && v.length > 0 && !hangul.test(v);
  ok(T.TITLE_EN === 'One More Layer' && T.TITLE === '한 층만 더', '제목: 한 층만 더 / One More Layer');
  ok(Object.values(T.MATERIALS).every(m => ascii(m.en)) && T.COMBOS.every(c => ascii(c.en)) && T.CUSTOMERS.every(c => c.en && ascii(c.en.name) && ascii(c.en.rule) && ascii(c.en.bubble)), '빵 5종·조합 3종·손님 6명에 영어 이름과 말풍선');
  ok(/const LANG=\(\(\)=>\{const q=QS\.get\('lang'\);/.test(html) && /if\(q==='en'\|\|q==='ko'\)return q;/.test(html) && !/LANG_KEY/.test(html)
    && /return \/\^ko\\b\/i\.test\(typeof navigator!=='undefined'&&navigator\.language\|\|''\)\?'ko':'en';/.test(html), '언어: ?lang=en · ?lang=ko로 고름(그 방문만), 아니면 한국어 브라우저만 한국어 · 나머지는 영어');
  // both text tables: same keys, and no Korean left in the English one
  const a = html.indexOf('const TX=EN?{'), b = html.indexOf('\n}:{\n', a), c = html.indexOf('\n};\n', b);
  const mk = lit => new Function('T', 'cName', 'cRule', 'pct', 'return (' + lit + ')')(T, c => c.en.name, c => c.en.rule, v => Math.round(v * 100));
  const en = mk(html.slice(a + 12, b + 2)), ko = mk(html.slice(b + 3, c + 2));
  const flat = (o, out = []) => { for (const v of Object.values(o)) { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) out.push(...v); else if (typeof v === 'object') flat(v, out); } return out; };
  const r = {restartFrom: 'next', delivered: true, perfects: 3, goods: 2, misses: 1, bestStreak: 3, tilt: 4, progress: .7, fevers: 1, saves: 1, tip: 120, patience: .6, combos: []};
  const calls = t => [t.combo('Cheese Milk', 60), t.save(50), t.best(9), t.seal(9), t.height(9), t.score(900), t.bonus(60), t.bonusIn(60), t.stat1(r), t.stat2(r), t.stat2({...r, delivered: false}), t.tip(r), t.bestScore(900),
    ...['start', 'checkpoint', 'next', 'day'].flatMap(k => [t.ahead({...r, restartFrom: k}, T.CUSTOMERS[0], T.CUSTOMERS[1]), t.next({...r, restartFrom: k}), t.ttl({...r, restartFrom: k}), t.ttl({...r, restartFrom: k, delivered: false})])];
  ok(JSON.stringify(Object.keys(en)) === JSON.stringify(Object.keys(ko)) && JSON.stringify(Object.keys(en.coach)) === JSON.stringify(Object.keys(ko.coach)), '글 표: 한국어와 영어의 항목이 같음', Object.keys(en).length + '개');
  const enAll = [...flat(en), ...calls(en)], koAll = [...flat(ko), ...calls(ko)];
  ok(enAll.every(ascii), '영어판: 한글이 한 글자도 남지 않음', enAll.filter(v => !ascii(v)).join(' | '));
  ok(koAll.every(v => typeof v === 'string' && v.length > 0) && ko.best(9) === '최고 9층' && ko.next({restartFrom: 'start'}) === '탭 · 처음부터 다시' && ko.ttl({delivered: false}) === '탑이 무너졌어요', '한국어판: 글귀는 그대로');
  // every drawn literal goes through the table: no Korean string literal is left in a draw call
  const body = html.slice(html.indexOf('\n};\ntry{document.documentElement.lang'));
  const left = body.split('\n').filter(l => !/^\s*\/\//.test(l)).map(l => l.replace(/\/\/.*$/, '')).filter(l => /fillText\([^)]*[\uac00-\ud7a3]|outlined\('[^']*[\uac00-\ud7a3]|text:'[^']*[\uac00-\ud7a3]/.test(l));
  ok(left.length === 0, '화면에 그리는 글귀는 모두 글 표(TX)를 거침', left.map(l => l.trim().slice(0, 60)).join(' | '));
  ok(/,TITLE=EN\?T\.TITLE_EN:T\.TITLE;/.test(html) && !/T\.TITLE[,)]/.test(html.replace('EN?T.TITLE_EN:T.TITLE', '')) && /scene\.bubbleText=cBubble\(T\.customer\(s\)\)/.test(html) && /TX\.combo\(comboName\(ev\.name\),ev\.bonus\)/.test(html),
    '제목·손님 말풍선·조합 이름도 언어를 따름');
  ok(/document\.documentElement\.lang=LANG;document\.title=TITLE;cv\.setAttribute\('aria-label',TX\.aria\);document\.getElementById\('turn'\)\.textContent=TX\.turn;/.test(html), '문서 언어·제목·화면 읽기 설명·가로 안내도 바뀜');
}

console.log(failed ? `\n${failed}/${count} FAILED` : `\nALL PASS (${count})`);
process.exit(failed ? 1 : 0);
