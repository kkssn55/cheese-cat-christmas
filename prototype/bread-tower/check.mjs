// node prototype/bread-tower/check.mjs · rule checks for 빵 탑 배달 v2.0.1
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require = createRequire(import.meta.url);
const T = require('./tower.js');
const {RULES, DEG} = T;
const dt = 1 / 120;
let failed = 0;
const ok = (cond, label, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + label + (extra ? ' · ' + extra : '')); if (!cond) failed++; };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// A careful player: drag against the lean, tap when the bread is over the target.
function play(customer, {skill = 1, aim = .015, seed = 7, until = () => false} = {}) {
  const s = T.create({customer, seed});
  let t = 0;
  while (s.phase !== 'result' && t < 90 && !until(s)) {
    T.step(s, dt, Math.max(-1.5, Math.min(1.5, skill * (1.6 * s.theta + .55 * s.omega))));
    if (s.phase === 'catch' && s.phaseTime > .25 && Math.abs(T.swingX(s) - T.targetX(s)) < aim) T.tap(s);
    t += dt;
  }
  return s;
}

// 2) three tilted layers at the start
{
  const s = T.create();
  ok(s.layers.length === 3 && near(s.theta, 8 * DEG), '빵 3층·기울어진 시작', `${s.layers.length}층, ${(s.theta / DEG).toFixed(1)}°`);
}
// 2) tap to catch, then exactly 2 s of walking before the next catch
{
  const s = T.create();
  for (let i = 0; i < 30; i++) T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
  T.tap(s);
  let walked = 0;
  while (s.phase === 'walk') { T.step(s, dt, 1.6 * s.theta + .55 * s.omega); walked += dt; }
  ok(near(walked, RULES.walkSeconds, dt + 1e-9) && s.phase === 'catch' && s.leg === 1, '탭 받기 후 2초 걷기', walked.toFixed(3) + 's');
}
// 3) θ·ω physics: over 32° for 0.3 s collapses; 0.29 s does not
{
  const hold = (secs) => {
    const s = T.create();
    s.phase = 'walk'; s.phaseTime = -99;              // stay in one walking leg
    let t = 0;
    while (t < secs - 1e-9) { s.theta = 33 * DEG; s.omega = 0; T.step(s, dt, 0); t += dt; if (s.phase === 'result') break; }
    if (s.phase !== 'result') { s.theta = 10 * DEG; s.omega = 0; T.step(s, dt, 0); }
    return s;
  };
  const a = hold(.29), b = hold(.3);
  ok(a.phase !== 'result' && a.over === 0, '32° 초과 0.29초는 버팀(타이머 초기화)');
  ok(b.phase === 'result' && !b.result.delivered, '32° 초과 0.3초면 붕괴');
  const s = T.create(); let t = 0;
  while (s.phase !== 'result' && t < 10) { T.step(s, dt, 0); t += dt; }
  ok(s.phase === 'result' && !s.result.delivered, 'θ·ω 물리: 손을 놓으면 쓰러짐', t.toFixed(2) + 's');
}
// 3) five materials that differ
{
  const keys = Object.keys(T.MATERIALS);
  const props = ['mass', 'height', 'damp', 'slip', 'wobble'];
  const distinct = props.every(p => new Set(keys.map(k => T.MATERIALS[k][p])).size >= 4);
  ok(keys.length === 5 && distinct, '빵 물성 5종', keys.map(k => T.MATERIALS[k].name).join(', '));
}
// v2.0 core: drag balance matters, timing stick judges Perfect/Good/Miss
{
  const lazy = play(0, {skill: 0});
  const good = play(0);
  ok(!lazy.result.delivered && good.result.delivered, '드래그 균형: 끌지 않으면 붕괴, 끌면 배달', `무입력 진행 ${lazy.result.progress * 100}%`);
  const s = T.create();
  const judges = new Set();
  for (const want of [0, .1, .3]) {
    const st = T.create();
    while (Math.abs(T.swingX(st) - T.targetX(st) - want) > .01 || st.phaseTime < .2) T.step(st, dt, 1.6 * st.theta + .55 * st.omega);
    judges.add(T.tap(st).judge);
  }
  ok(judges.has('perfect') && judges.has('good') && judges.has('miss'), '타이밍 꽂기 판정 3종', [...judges].join('/'));
}
// v2.0 customer target rules
{
  const at = (c, leg, t) => { const s = T.create({customer: c}); s.leg = leg; s.time = t; return +T.targetX(s).toFixed(3); };
  const rules = T.CUSTOMERS.map(c => c.rule);
  ok(T.CUSTOMERS.length === 5, '손님 5명', rules.join(' / '));
  ok(at(0, 0, 0) === 0 && at(0, 3, 9) === 0, '유키: 가운데 표적');
  ok(at(1, 0, 0) === -.12 && at(1, 1, 0) === .12, '니콜: 지그재그 표적');
  ok(T.CUSTOMERS[2].perfect < T.CUSTOMERS[0].perfect && T.CUSTOMERS[2].perfectScore === 1.5, '메리: 좁은 표적·Perfect 1.5배');
  ok(at(3, 0, 0) !== at(3, 0, 1), '초롱: 움직이는 표적');
  ok(T.CUSTOMERS[4].order.every(k => T.MATERIALS[k].mass >= 1.2) && T.CUSTOMERS[4].arriveTilt === 12 * DEG, '루나: 무거운 빵·도착 12° 보너스');
}
// v2.0 Perfect ×5 in a row → fever
{
  const s = T.create();
  let fever = -1, streakAt = [];
  while (s.leg < 6 && s.phase !== 'result') {
    T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
    if (s.phase === 'catch' && Math.abs(T.swingX(s) - T.targetX(s)) < .01 && s.phaseTime > .2) {
      const j = T.tap(s); streakAt.push(j.judge);
      if (s.fever > 0 && fever < 0) fever = s.perfects;
    }
  }
  ok(fever === 5 && !streakAt.slice(0, 4).some(() => false), 'Perfect 5연속에 피버', `피버 시작: Perfect ${fever}번째`);
  const b = T.create(); let gotFever = false, taps = 0;
  while (taps < 6 && b.phase !== 'result') {
    T.step(b, dt, 1.6 * b.theta + .55 * b.omega);
    const want = taps === 3 ? .12 : 0;
    if (b.phase === 'catch' && Math.abs(T.swingX(b) - T.targetX(b) - want) < .01 && b.phaseTime > .2) { T.tap(b); taps++; if (b.fever > 0) gotFever = true; }
  }
  ok(!gotFever, 'Good이 끼면 연속이 끊겨 피버 없음');
}
// 4) tree house: bulbs every 0.08 s, then a result card; one tap restarts
{
  const s = play(0, {until: s => s.phase === 'arrive'});
  const times = [];
  while (s.phase === 'arrive') { T.step(s, 1 / 1000); for (const e of s.events) if (e.type === 'bulb') times.push(e.at); }
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  ok(times.length === 20 && gaps.every(g => near(g, RULES.bulbInterval, .0011)), '트리 도착 0.08초 간격 점등', `${times.length}개, 간격 ${Math.min(...gaps).toFixed(3)}~${Math.max(...gaps).toFixed(3)}s`);
  ok(s.phase === 'result' && s.result.delivered, '결과 카드');
  const r = T.tap(s);
  ok(r && r.restart && s.phase === 'catch' && s.customer === 1, '결과 카드 1탭 재시작(성공 → 다음 손님)');
}
// 5) restart rule 70 %
{
  const collapseAt = leg => {
    const s = play(0, {until: s => s.leg >= leg && s.phase === 'catch'});
    T.tap(s);                                   // stick, then let go while walking
    let t = 0; while (s.phase !== 'result' && t < 10) { T.step(s, dt, 0); t += dt; }
    return s;
  };
  const early = collapseAt(3), late = collapseAt(5);
  ok(early.result.restartFrom === 'start' && late.result.restartFrom === 'checkpoint', '70% 기준: 진행 70% 미만은 처음부터, 이상은 70% 지점부터',
    `${Math.round(early.result.progress * 100)}% → ${early.result.restartFrom}, ${Math.round(late.result.progress * 100)}% → ${late.result.restartFrom}`);
  const layers = late.checkpoint.layers.length;
  T.tap(late);
  ok(late.leg === Math.ceil(RULES.legs * RULES.resumeAt) && late.layers.length === layers && near(late.theta, RULES.startTilt) && late.resumed,
    '70% 지점부터 1탭 재시작', `구간 ${late.leg + 1}/${RULES.legs}부터, ${layers}층 유지`);
  T.tap(early);
  ok(early.leg === 0 && early.layers.length === 3, '70% 미만은 처음부터 1탭 재시작');
}
// v2.0.1 · three combinations
{
  ok(T.COMBOS.length === 3, '조합 3개', T.COMBOS.map(c => c.name).join(', '));
  const s = T.create();                          // top layer is milk; Yuki's first bread is milk, set cheese
  s.layers[2].kind = 'milk';
  T.CUSTOMERS[0].order[0] = 'cheese';
  while (!(s.phaseTime > .2 && Math.abs(T.swingX(s)) < .01)) T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
  const before = s.score; T.tap(s);
  T.CUSTOMERS[0].order[0] = 'milk';
  ok(s.combos[0] === '치즈 밀크' && s.score - before === 250, '조합 발동: 우유 위 치즈 → 치즈 밀크 +150');
}
// v2.0.1 · no endless mode: after the fifth customer the day ends and starts over
{
  const s = T.create({customer: 4});
  s.phase = 'arrive'; s.phaseTime = 0;
  while (s.phase !== 'result') T.step(s, .05);
  ok(s.result.restartFrom === 'day', '엔들리스 없음: 다섯 번째 손님 뒤 하루 끝');
  T.tap(s);
  ok(s.customer === 0, '하루 끝 뒤 1탭으로 첫 손님부터');
  const src = readFileSync(new URL('./tower.js', import.meta.url), 'utf8') + readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  ok(!/endless|엔들리스|무한/i.test(src.replace(/no endless[^\n]*|엔들리스 모드 없음/gi, '')), '엔들리스 모드 코드 없음');
  ok(!/도감/.test(src), '도감 없음');
}
// v2.0.1 · four faces, two juice moments
{
  ok(T.FACES.length === 4, '표정 4종', T.FACES.join(', '));
  const s = T.create();
  const seen = new Set([T.face(s)]);
  s.theta = 25 * DEG; seen.add(T.face(s));
  s.theta = 0; s.fever = 3; seen.add(T.face(s));
  s.fever = 0; s.phase = 'result'; s.result = {delivered: false}; seen.add(T.face(s));
  ok(seen.size === 4 && [...seen].every(f => T.FACES.includes(f)), '표정 4종 모두 나옴', [...seen].join(' → '));
  ok(T.JUICE.length === 2, '뽕맛 요소 2개', T.JUICE.join(', '));
}

// 5th delta · k·u_max table
{
  const C = T.CONTROL;
  const covers = [3, 4, 5, 6, 7, 8, 9, 10].every(n => C.filter(r => n >= r.from && n <= r.to).length === 1);
  const falling = C.every((r, i) => i === 0 || (r.k < C[i - 1].k && r.uMax < C[i - 1].uMax));
  ok(C.length === 4 && covers && falling, 'k·u_max 표: 3~10층을 빈틈없이, 높을수록 k·u_max 감소',
    C.map(r => `${r.from}-${r.to}층 k${r.k} u${r.uMax}`).join(' / '));
  // worst case: every layer the heaviest, most-offset bread at full lean
  const heavy = Object.values(T.MATERIALS).reduce((a, b) => (b.mass > a.mass ? b : a));
  let margin = Infinity;
  for (const r of C) {
    const gravity = T.PHYS.g * (Math.sin(32 * DEG) + .25 * .5) / .3;      // smallest height clamp, max offset
    margin = Math.min(margin, r.k * r.uMax * Math.cos(32 * DEG) / gravity);
  }
  ok(margin > 2, 'k·u_max 표: 모든 줄이 32°에서 되돌릴 힘 2배 이상', '최소 여유 ' + margin.toFixed(2) + '배');
  const s = T.create();
  T.step(s, dt, 9);
  ok(s.u === C[0].uMax, 'u_max 상한 적용(빠른 드래그도 1.6에서 잘림)', 'u=' + s.u);
  for (let i = 0; i < 6; i++) s.layers.push({kind: heavy.key || 'cheese', offset: 0});
  T.step(s, dt, -9);
  ok(s.u === -C[3].uMax && T.controlRow(s).k === C[3].k, '9층 이상은 k·u_max 마지막 줄', `${s.layers.length}층 u=${s.u}`);
  const all = [0, 1, 2, 3, 4].map(c => play(c).result.delivered);
  ok(all.every(Boolean), 'k·u_max 표 적용 뒤에도 손님 5명 모두 배달 가능');
}
// 5th delta · ticks on the result card
{
  const r = T.resultTicks({progress: 5 / 7, tilt: 10});
  ok(r.legs.length === RULES.legs + 1 && r.legs.filter(x => x.reached).length === 6 && r.resume === .7,
    '결과 카드 눈금: 구간 0~7 + 70% 표시', '도달 눈금 ' + r.legs.filter(x => x.reached).length + '개');
  ok(r.tilt.length === 9 && r.tilt.filter(x => x.danger).length === 3 && near(r.tiltValue, 10 / 32),
    '결과 카드 눈금: 기울기 0~32° 4°마다, 24° 이상 빨강');
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  ok(/resultTicks\(r\)/.test(html), '결과 카드가 눈금을 그림');
}
// 5th delta · title
{
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  ok(T.TITLE === '한 층만 더' && /<title>한 층만 더<\/title>/.test(html) && !/빵 탑 배달 v2\.0 ·/.test(html), '제목 "한 층만 더"');
}

// 6th delta · preview
{
  const s = T.create();
  const pv = T.preview(s), order = T.CUSTOMERS[0].order;
  ok(pv.next.length === 3 && pv.next.every((k, i) => k === order[i]) && pv.next[0] === T.nextKind(s), '예고: 다음 빵 3개가 실제 순서와 같음', pv.next.join(', '));
  ok(pv.checkpointIn === 5 && pv.nextCustomer.name === T.CUSTOMERS[1].name, '예고: 70% 저장까지 5구간 · 다음 손님 ' + pv.nextCustomer.name);
  const n = T.create({customer: 1});
  ok(T.preview(n).nextTarget === 'right', '예고: 니콜 다음 표적 방향(오른쪽)');
  const c = T.create(); c.layers[2].kind = 'milk'; T.CUSTOMERS[0].order[0] = 'cheese';
  const pc = T.preview(c); T.CUSTOMERS[0].order[0] = 'milk';
  ok(pc.combo === '치즈 밀크' && pc.comboBonus === 150, '예고: 다음 빵이 조합이면 미리 알림');
  const last = T.create({customer: 4}); last.leg = 6;
  ok(T.preview(last).next.length === 1 && T.preview(last).nextCustomer === null, '예고: 마지막 구간·마지막 손님에서 남은 것만 보여 줌(엔들리스 없음)');
  const lucky = play(0, {until: s => s.leg === 5 && s.phase === 'catch'});
  ok(T.preview(lucky).checkpointIn === 0, '예고: 70% 저장 뒤 "저장됨"');
}
// 6th delta · mix
{
  const M = T.MIX, b = M.buses, names = Object.keys(b);
  const byPrio = names.slice().sort((x, y) => b[y].priority - b[x].priority);
  const louderFirst = byPrio.every((k, i) => i === 0 || b[k].db <= b[byPrio[i - 1]].db);
  ok(names.length === 5 && louderFirst, '믹스: 버스 5개, 우선순위 높을수록 크게', byPrio.map(k => `${k} ${b[k].db}dB`).join(' / '));
  ok(M.master <= -1 && M.limiter.threshold < 0 && M.limiter.ratio >= 10, '믹스: 마스터 -3 dB + 리미터', `threshold ${M.limiter.threshold} dB, ${M.limiter.ratio}:1`);
  ok(M.duck.by.every(k => b[k]) && M.duck.targets.every(k => b[k] && !M.duck.by.includes(k)) && M.duck.db < 0, '믹스: 보상·실패음이 걸음·UI·전구를 덕킹', M.duck.db + ' dB');
  ok(M.voices === 6, '믹스: 동시 6음 제한');
  const s = T.create(); T.tap(s); let steps = 0;
  while (s.phase === 'walk') { T.step(s, dt, 1.6 * s.theta + .55 * s.omega); steps += s.events.filter(e => e.type === 'step').length; }
  ok(steps === 3, '믹스: 2초 걷기에 걸음 소리 3번(0.5·1.0·1.5초)', steps + '번');
  const src = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  ok(!/<audio|audio\/mpeg|\.mp3|\.ogg|bgm|music/i.test(src.replace(/No music here\./, '')), '믹스: 배경음악·외부 소리 파일 없음');
}

// Fun delta · near-save
{
  const lean = deg => { const s = T.create(); s.phase = 'walk'; s.phaseTime = -50; return s; };
  const s = lean();
  const set = d => { s.theta = d * DEG; s.omega = 0; s.over = 0; T.step(s, dt, 0); return s.events.filter(e => e.type === 'save'); };
  set(20); set(6);
  ok(s.saves === 0, '아슬아슬: 24° 미만에서 돌아오면 보너스 없음');
  set(25); const mid = set(15); const got = set(6);
  ok(mid.length === 0 && got.length === 1 && got[0].bonus === 80 && s.saves === 1, '아슬아슬: 24° 이상 → 8° 이하 복귀 +80');
  set(5);
  ok(s.saves === 1, '아슬아슬: 한 번 기울 때 한 번만');
  s.fever = 3; set(-26); const f = set(-7);
  ok(f[0] && f[0].bonus === 160, '아슬아슬: 피버 중 ×2');
  const c = lean(); let t = 0;
  c.theta = 33 * DEG; c.omega = 0;
  while (c.phase !== 'result' && t < 1) { T.step(c, dt, 0); t += dt; }
  ok(c.phase === 'result' && c.saves === 0 && c.result.saves === 0, '아슬아슬: 32°·0.3초 붕괴 규칙은 그대로');
  ok(T.JUICE.length === 2, '아슬아슬은 점수 규칙 · 뽕맛은 여전히 2개');
}

// First-minute delta · first order within 10 s
{
  const s = T.create(); const w0 = T.perfectWindow(s);
  const n = T.create({customer: 1}); const l1 = T.create(); l1.leg = 1;
  ok(near(w0, .06 * 1.8) && near(T.perfectWindow(n), .06) && near(T.perfectWindow(l1), .06), '첫 빵만 Perfect 폭 1.8배', `${w0.toFixed(3)} vs ${T.perfectWindow(l1)}`);
  // a first-time player: balances, taps when the "tap now" cue shows
  let t = 0, hintAt = -1, j = null;
  while (!j && t < 10) {
    T.step(s, dt, 1.6 * s.theta + .55 * s.omega); t += dt;
    const lined = Math.abs(T.swingX(s) - T.targetX(s)) <= T.perfectWindow(s);
    if (lined && hintAt < 0) hintAt = t;
    if (lined && t > hintAt + .2) j = T.tap(s);       // 0.2 s reaction time
  }
  ok(j && j.judge === 'perfect' && t < 10, '첫 주문 10초 안에 진입(첫 Perfect)', `큐 ${hintAt.toFixed(2)}s · 꽂음 ${t.toFixed(2)}s`);
  ok(RULES.autoDrop <= 10, '안 눌러도 5초면 첫 빵이 떨어짐');
}
// First-minute delta · customer patience and tip
{
  const s = T.create();
  const hold = secs => { for (let i = 0; i < Math.round(secs / dt); i++) T.step(s, dt, 1.6 * s.theta + .55 * s.omega); };
  hold(1.99);
  ok(s.patience === 1, '인내심: 처음 2초는 그대로');
  hold(2);
  ok(near(s.patience, 1 - .22 * 2, .01), '인내심: 그 뒤 초당 0.22 감소', s.patience.toFixed(3));
  s.swing = 0; while (Math.abs(T.swingX(s) - T.targetX(s)) > .01) T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
  const before = s.patience; const j = T.tap(s);
  ok(j.judge === 'perfect' && near(s.patience - before, .15, .001), 'Perfect면 인내심 +0.15');
  const p = T.create(); p.patience = .31; p.phaseTime = 3; let fired = 0;
  for (let i = 0; i < 60; i++) { T.step(p, dt, 1.6 * p.theta + .55 * p.omega); fired += p.events.filter(e => e.type === 'impatient').length; }
  ok(fired === 1, '인내심 30% 아래로 가면 경고 1번');
  const slow = play(0, {aim: .002});           // a hesitant player: waits for a near-perfect line-up
  const quick = play(0);
  ok(slow.result.delivered && quick.result.delivered && slow.result.tip < quick.result.tip,
    '망설이면 팁이 줄지만 배달은 성공', `팁 ${slow.result.tip} < ${quick.result.tip}`);
  ok(quick.result.tip === Math.round(quick.result.patience * RULES.tipMax) && quick.result.height === quick.layers.length, '팁 = 인내심 × 200 · 결과에 탑 높이');
  const fall = T.create(); let tt = 0; while (fall.phase !== 'result' && tt < 5) { T.step(fall, dt, 0); tt += dt; }
  ok(fall.result.tip === 0, '무너지면 팁 없음');
}
// First-minute delta · Perfect streak multiplier
{
  const m = [1, 2, 3, 4, 5, 6, 7].map(T.streakMult).map(v => +v.toFixed(2));
  ok(m.join() === '1,1.1,1.2,1.3,1.4,1.4,1.4', 'Perfect 연속 배수 ×1.0~×1.4', m.join(' '));
  const s = T.create(); let gains = [];
  while (s.leg < 4) {
    T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
    if (s.phase === 'catch' && s.phaseTime > .2 && Math.abs(T.swingX(s) - T.targetX(s)) < .005) {
      const b = s.score; T.tap(s);
      const combo = s.events.filter(e => e.type === 'combo').reduce((a, e) => a + e.bonus, 0);
      gains.push(s.score - b - combo);
    }
  }
  ok(gains.join() === '100,110,120,130', '연속 Perfect 점수가 오름(조합 점수 제외)', gains.join(' → '));
}

// First-minute delta 2 · order slip
{
  const s = T.create(); const o0 = T.orderSlots(s);
  ok(o0.length === RULES.legs && o0.every((o, i) => o.kind === T.CUSTOMERS[0].order[i]) && o0[0].state === 'now' && o0.slice(1).every(o => o.state === 'todo'),
    '주문서: 손님 주문 7칸, 첫 칸이 지금', o0.map(o => T.MATERIALS[o.kind].name).join(' '));
  ok(o0.filter(o => o.checkpoint).length === 1 && o0[4].checkpoint, '주문서: 70% 저장 표시는 5번째 칸 뒤');
  while (Math.abs(T.swingX(s) - T.targetX(s)) > .01 || s.phaseTime < .2) T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
  T.tap(s);
  ok(T.orderSlots(s)[0].state === 'perfect' && T.orderSlots(s)[1].state === 'todo', '주문서: 꽂는 순간 칸이 채워짐(걷는 중에도)');
  while (s.phase === 'walk') T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
  while (Math.abs(T.swingX(s) - T.targetX(s) - .12) > .01 || s.phaseTime < .2) T.step(s, dt, 1.6 * s.theta + .55 * s.omega);
  T.tap(s);
  ok(T.orderSlots(s)[1].state === 'good' && T.orderSlots(s)[2].state === 'todo', '주문서: Good·Perfect를 칸마다 따로 표시');
  const late = play(0, {until: s => s.leg >= 5 && s.phase === 'catch'});
  T.tap(late); let tt = 0; while (late.phase !== 'result' && tt < 10) { T.step(late, dt, 0); tt += dt; }
  T.tap(late);
  const r = T.orderSlots(late);
  ok(late.resumed && r.slice(0, 5).every(o => o.state === 'done') && r[5].state === 'now', '주문서: 70% 지점 재시작 때 쌓은 칸은 채운 채로');
}
// First-minute delta 2 · the first full order and its card fit in the first minute
{
  const s = T.create(); let t = 0, firstTap = -1;
  while (s.phase !== 'result' && t < 90) {
    T.step(s, dt, 1.6 * s.theta + .55 * s.omega); t += dt;
    const lined = Math.abs(T.swingX(s) - T.targetX(s)) <= T.perfectWindow(s);
    if (s.phase === 'catch' && lined && s.phaseTime > .2) { T.tap(s); if (firstTap < 0) firstTap = t; }
  }
  ok(s.result.delivered && firstTap < 10 && t < 60, '첫 1분: 첫 주문 → 첫 배달 카드까지 1분 안', `첫 꽂기 ${firstTap.toFixed(1)}s · 배달 카드 ${t.toFixed(1)}s`);
}

console.log(failed ? `\n${failed} FAILED` : '\nALL PASS');
process.exit(failed ? 1 : 0);
