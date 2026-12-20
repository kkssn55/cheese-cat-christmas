// 한 층만 더 (빵 탑 배달 v2.0.1 · 피클 최종 델타) · game rules without any
// drawing, so they can be tested.
// One run: a 3-layer tower starts tilted. A customer approaches (1.5 s), then
// tempts: a target of 3 cells appears above the tower top and a bread swings.
// A tap drops it (timing stick); the cat walks 2 s while the player drags to
// keep the tower upright. Ice plates and gusts are announced 1 s ahead.
// After the last leg the cat reaches the tree house, bulbs light, a result
// card opens. Values the final delta did not fix are marked PROVISIONAL.
// 2026-12-20 · easier controls (냥펭's play test: "the left/right control is too
// tight"). Marked EASED below: the tower waits for the first touch, starts at
// 12°, the drag is shorter and stronger, and the tower no longer swings wildly.
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;
  const RULES = {
    startTilt: 12 * DEG,         // EASED: the tower starts leaning 12° (was 20°: one second from falling)
    startHold: 2.5,              // EASED: the tower waits for the first touch, at most this long
    // Tutorial (first play only, create({tutorial: true})): 1 drag the tower upright,
    // 2 tap the first bread, 3 balance through the first walk, then 0 (done).
    // While it runs the tower cannot fall, the customer waits for step 1, and
    // the lure timer (patience, auto-drop) does not run.
    tutorialUpright: 5 * DEG,    // step 1 is done once the tower is within 5° of upright
    tutorialSafe: 20 * DEG,      // after the first walk the tutorial ends once the tower is within 20°
    startLayers: 3,
    legs: 7,                     // breads to stick per customer
    walkSeconds: 2,              // after each catch, 2 s of walking
    collapseAngle: 32 * DEG,     // |θ| over this angle...
    collapseHold: .5,            // ...for this long, the tower falls (EASED: was 0.3 s)
    bulbs: 20,
    bulbInterval: .08,           // one bulb every 0.08 s at the tree house
    resumeAt: .7,                // restart rule: 70 % checkpoint
    feverAfter: 5,               // five Perfects in a row
    feverSeconds: 5,             // final delta 7: BGM +2 semitones, tempo x1.1, for 5 s
    autoDrop: 5,                 // lure timer: a bread left swinging drops on its own
    // Final delta 5 · a customer approaches 1.5 s before tempting.
    approachSeconds: 1.5, approachSteps: [0, .3, .6, .9, 1.2],   // S11..S15, closer each step
    // Final delta 6 · lure: 0.08 s hit-stop, bubble pop (≤15 chars), 3 cells left→right in 0.15 s.
    hitstop: .08, cellsSweep: .15, bubbleMax: 15,
    // Final delta 1/2/4 · environment warning 1 s ahead; while it runs the
    // next target is held and the lure timer stops.
    warnSeconds: 1,
    gust: {w: 2.6, seconds: .5},                 // final delta 2: 0.5 s gust. EASED: w = ±2.6 (was 1.8) to keep its push with the higher c
    grace: {seconds: .3, damp: 1.5},             // final delta 3: c × 1.5 for 0.3 s after a gust
    ice: {seconds: 1, damp: .5},                 // PROVISIONAL: the ice effect was not specified
    // Kept from earlier deltas (no conflict with the final delta).
    saveFrom: 24 * DEG, saveTo: 8 * DEG, saveBonus: 80,
    firstWindow: 1.8,
    patienceGrace: 2, patienceDrain: .22, patienceRefill: .15, tipMax: 200,
    streakStep: .1, streakCap: 4,
  };
  // Final delta · physics: θ'' = +k·sinθ − c·ω + u + w.
  // u is the drag: u = −u_max × stick (dragging toward the lean pushes back).
  // Tap: a touch lifted within 200 ms that moved less than 12 px is a tap
  // (stick the bread); anything else is a drag. EASED: was 120 ms · 10 px (B안),
  // which dropped slower taps.
  // EASED drag: dead zone ±5 px, full input from 56 px (was ±8 px, 96 px), and
  // the drag origin follows the finger past 56 px (followOrigin), so turning
  // back answers at once.
  const INPUT = {uMax: 4.4, deadPx: 5, fullPx: 56, smooth: .06, release: .12, tapMs: 200, tapPx: 16};
  // k table by layer count n (confirmed, 커밋 큐 C · unchanged):
  //   k:     n 1~5  2.2 + 0.2·(n−1)   (2.2 → 3.0)
  //          n 6~9  3.35 + 0.35·(n−6) (3.35 → 4.4)
  //          n 10+  4.8 + 0.5·(n−10)
  // EASED u_max and c (2026-12-20):
  //   u_max: n 1~9  4.4;  n 10+  4.4 + 0.27·(n−9)   (was 2.4, +0.06 per layer)
  //   c:     4.2 at every height                     (was 1.4 → 0.95)
  // With c this high the drag sets the tilt speed (about 60°/s at full drag near
  // upright) instead of an acceleration to be caught again, and a let-go tower
  // drifts off slowly (it doubles its lean in about 1.2 s at 3 layers, 0.7 s at 9).
  const kAt = n => n <= 5 ? 2.2 + .2 * (Math.max(1, n) - 1) : n <= 9 ? 3.35 + .35 * (n - 6) : 4.8 + .5 * (n - 10);
  const uMaxAt = n => n <= 9 ? INPUT.uMax : INPUT.uMax + .27 * (n - 9);
  const C_ROWS = [
    {from: 1, to: Infinity, c: 4.2},
  ];
  const cAt = n => (C_ROWS.find(r => n >= r.from && n <= r.to) || C_ROWS[C_ROWS.length - 1]).c;
  const kcRow = s => { const n = s.layers.length; return {n, k: kAt(n), c: cAt(n), uMax: uMaxAt(n)}; };
  // Drag distance (px from the touch start) → stick in [-1, 1]: dead zone ±8 px,
  // full input from |dx| ≥ 96 px.
  function stickFromDrag(dx) {
    const a = Math.abs(dx);
    if (a <= INPUT.deadPx) return 0;
    return Math.sign(dx) * Math.min(1, (a - INPUT.deadPx) / (INPUT.fullPx - INPUT.deadPx));
  }
  // The drag origin follows the finger once it is more than fullPx away, so the
  // stick never needs more than 2 × fullPx of travel to go from full to full.
  const followOrigin = (x0, x) => x - x0 > INPUT.fullPx ? x - INPUT.fullPx : x0 - x > INPUT.fullPx ? x + INPUT.fullPx : x0;
  // Inside the 200 ms / 12 px boundary is a tap; on or past it is a drag.
  const isTap = (ms, px) => ms < INPUT.tapMs && Math.abs(px) < INPUT.tapPx;
  // 2026-12-20 (냥펭): a short touch must not change the tilt. A touch starts
  // to move the tower only after it has been held longer than tapMs (0.2 s),
  // however far the finger slid in that time.
  const dragLive = (ms, px) => ms > INPUT.tapMs;
  // Five bread materials. mass/slip: kick of an off-centre landing; damp:
  // scales c; height: layer height on screen; stick: how much of the landing
  // offset the bread keeps.
  const MATERIALS = {
    milk:   {name: '우유빵', en: 'Milk Bread', mass: 1.0, height: .9, damp: 1.0, slip: 1.0, wobble: .2, stick: 1.0, color: '#fff3dc', crust: '#e9b872'},
    cheese: {name: '치즈빵', en: 'Cheese Bun', mass: 1.6, height: .7, damp: 1.2, slip: .7, wobble: .1, stick: 1.0, color: '#ffd45a', crust: '#e0a020'},
    berry:  {name: '딸기빵', en: 'Berry Bun', mass: .8, height: 1.0, damp: .7, slip: 1.1, wobble: .6, stick: 1.0, color: '#ffc2cf', crust: '#e2587a'},
    honey:  {name: '꿀빵', en: 'Honey Cake', mass: 1.1, height: .8, damp: 1.6, slip: .5, wobble: .15, stick: .6, color: '#ffcf7a', crust: '#c9862a'},
    apple:  {name: '사과빵', en: 'Apple Pie', mass: 1.2, height: 1.1, damp: .9, slip: 1.5, wobble: .35, stick: 1.0, color: '#ffe0b0', crust: '#c94a3a'},
  };
  // Final delta 12 · the target is 3 cells right above the tower top.
  const CELLS = [-.2, 0, .2], CELL_W = .2;
  // Final delta 5 · six customers in this order. Target rules reuse the
  // existing rule types (no new rules); side: the edge they come from.
  const CUSTOMERS = [
    {name: '포슬', rule: '가운데 표적', side: -1, bubble: '따끈한 빵 7개 부탁해요!', note: 'bell',
      en: {name: 'Posul', rule: 'center target', bubble: '7 warm loaves, please!'},
      order: ['milk', 'milk', 'berry', 'milk', 'cheese', 'milk', 'honey'], target: () => 0, perfect: .06},
    {name: '카카오', rule: '지그재그 표적', side: 1, bubble: '왼쪽 오른쪽 번갈아요!', note: 'dingdong',
      en: {name: 'Cacao', rule: 'zigzag target', bubble: 'Left, right, left, right!'},
      order: ['cheese', 'milk', 'apple', 'milk', 'berry', 'honey', 'milk'], target: i => (i % 2 ? .2 : -.2), perfect: .06},
    {name: '유키', rule: '가운데 표적', side: -1, bubble: '한가운데로 쏙!', note: 'chime',
      en: {name: 'Yuki', rule: 'center target', bubble: 'Right in the middle!'},
      order: ['milk', 'berry', 'milk', 'cheese', 'milk', 'berry', 'milk'], target: () => 0, perfect: .06},
    {name: '푸름', rule: '무거운 가운데 표적', side: 1, bubble: '무거운 빵, 반듯하게요', note: 'holly',
      en: {name: 'Pureum', rule: 'heavy loaves, center target', bubble: 'Heavy loaves. Keep it level!'},
      order: ['cheese', 'apple', 'cheese', 'apple', 'cheese', 'apple', 'cheese'], target: () => 0, perfect: .06, arriveTilt: 12 * DEG, arriveBonus: 300},
    {name: '메리', rule: '좁은 표적', side: -1, bubble: '딱 가운데만 받아요', note: 'candy',
      en: {name: 'Merry', rule: 'narrow target', bubble: 'Dead center only!'},
      order: ['berry', 'berry', 'milk', 'berry', 'honey', 'berry', 'milk'], target: () => 0, perfect: .035, perfectScore: 1.5},
    {name: '초롱', rule: '움직이는 표적', side: 1, bubble: '표적이 살랑살랑!', note: 'star',
      en: {name: 'Chorong', rule: 'moving target', bubble: 'The target sways!'},
      order: ['honey', 'milk', 'honey', 'apple', 'milk', 'honey', 'cheese'], target: (i, t) => .2 * Math.sin(t * 1.3), perfect: .06},
  ];
  // PROVISIONAL schedule: which catch gets an environment event. The warning
  // starts 0.5 s before the walk ends and holds the next target 0.5 s more.
  // A gust blows from the customer's side.
  const ENV = [{leg: 2, type: 'ice'}, {leg: 4, type: 'gust'}];
  const COMBOS = [
    {pair: ['milk', 'cheese'], name: '치즈 밀크', en: 'Cheese Milk', bonus: 150},
    {pair: ['milk', 'berry'], name: '딸기 우유', en: 'Strawberry Milk', bonus: 150},
    {pair: ['honey', 'apple'], name: '꿀사과', en: 'Honey Apple', bonus: 200},
  ];
  const FACES = ['calm', 'tense', 'happy', 'cry'];
  const JUICE = ['perfectPop', 'arrivalCascade'];
  const JUDGE = {good: .2, lost: .42};
  // EASED: was 1.1; raised so an off-centre landing still tips the tower with the higher c.
  // 2026-12-20: 2.2 → 1.5, because a touch now waits 0.2 s before it moves the tower
  // (dragLive) and the hand is that much later after sticking a bread.
  const PHYS = {kick: 1.5};
  const TITLE = '한 층만 더', TITLE_EN = 'One More Layer';
  // Final delta 7 · combo notes for Perfect 1..4 in a row: do re mi fa (semitones above do).
  const COMBO_NOTES = [0, 2, 4, 5];
  // Final delta 8 · sound priority (high first) and ducking. dB levels are PROVISIONAL.
  const MIX = {
    order: ['warn', 'lure', 'perfect', 'ui', 'steps', 'bgm'],
    buses: {warn: {db: -4, priority: 6}, lure: {db: -6, priority: 5}, perfect: {db: -6, priority: 4},
      ui: {db: -10, priority: 3}, steps: {db: -14, priority: 2}, bgm: {db: -16, priority: 1}},
    duck: {by: ['warn', 'lure'], target: 'bgm', db: -6, seconds: .5},
    stepsOffAtCombo: 3,
    fever: {semitones: 2, tempo: 1.1},
    master: -3, limiter: {threshold: -6, ratio: 12, attack: .003, release: .12}, voices: 6,
  };
  // Final delta 11 · camera: feet fixed at 72 % of the height; once the top
  // reaches 14 % from the top, zoom out 3 % per further layer, down to 0.65.
  const CAMERA = {feet: .72, topLimit: .14, perLayer: .03, minZoom: .65};
  // Final delta 10 · layout: the tower and the cat live between 12 % and 72 %;
  // the bottom 28 % is a safe margin. The joystick ring (the full-drag distance,
  // 56 px) shows for 0.3 s.
  const LAYOUT = {top: .12, feet: .72, safeBottom: .28, ring: INPUT.fullPx, ringSeconds: .3};

  function resultTicks(r) {
    const legs = [];
    for (let i = 0; i <= RULES.legs; i++) legs.push({at: i / RULES.legs, label: i, reached: i / RULES.legs <= r.progress + 1e-9});
    const tilt = [];
    for (let d = 0; d <= 32; d += 4) tilt.push({at: d / 32, label: d, danger: d >= 24});
    return {legs, resume: RULES.resumeAt, progress: r.progress, tilt, tiltValue: Math.min(1, r.tilt / 32)};
  }

  function create(opts = {}) {
    const s = {customer: opts.customer ?? 0, seed: opts.seed ?? 7, served: 0, best: 0, wantTutorial: !!opts.tutorial};
    reset(s, opts.from);
    return s;
  }

  function reset(s, from) {
    Object.assign(s, {
      phase: 'catch', time: 0, phaseTime: 0, theta: RULES.startTilt, omega: 0, over: 0,
      layers: [], leg: 0, score: 0, streak: 0, bestStreak: 0, fever: 0, feverCount: 0,
      perfects: 0, goods: 0, misses: 0, judgments: [], saves: 0, edge: false, patience: 1, impatient: false,
      swing: 0, lit: 0, arriveAt: 0, result: null, resumed: false, events: [], combos: [], faceUntil: 0, faceHit: '',
      stick: 0, u: 0, w: 0, hitstop: 0, hold: 0, approach: 0, lure: 0, env: null, grace: 0, ice: 0, cells: 0,
      startHold: RULES.startHold, tutorial: 0,
    });
    for (let i = 0; i < RULES.startLayers; i++) s.layers.push({kind: i === 1 ? 'cheese' : 'milk', offset: 0});
    if (from) {
      s.layers = from.layers.map(l => ({...l}));
      s.leg = from.leg; s.score = from.score;
      s.perfects = from.perfects; s.goods = from.goods; s.misses = from.misses;
      s.resumed = true;
      s.lure = 1;                            // the customer is already here: tempt again at once
    } else {
      s.approach = RULES.approachSeconds;    // a new customer walks in from the edge
      s.events.push({type: 'approach', side: customer(s).side});
      if (s.wantTutorial && s.customer === 0) { s.tutorial = 1; s.events.push({type: 'tutorial', step: 1}); }
    }
    s.checkpoint = from ? {...from, layers: from.layers.map(l => ({...l}))} : null;
  }

  const customer = s => CUSTOMERS[s.customer % CUSTOMERS.length];
  const nextKind = s => customer(s).order[s.leg % customer(s).order.length];
  const envFor = leg => ENV.find(e => e.leg === leg) || null;

  function avgDamp(s) { let d = 0; for (const l of s.layers) d += MATERIALS[l.kind].damp; return d / s.layers.length; }
  function swingX(s) {
    const period = Math.max(1.05, 1.7 - s.leg * .08);
    return .45 * Math.sin(2 * Math.PI * s.swing / period);
  }
  function targetX(s) { return customer(s).target(s.leg, s.time); }
  // Which of the 3 cells holds the target (the one nearest to it).
  function targetCell(s) { const x = targetX(s); let b = 0; CELLS.forEach((c, i) => { if (Math.abs(c - x) < Math.abs(CELLS[b] - x)) b = i; }); return b; }
  const isFirstBread = s => s.customer === 0 && s.leg === 0 && !s.resumed;
  function perfectWindow(s) { return customer(s).perfect * (s.fever > 0 ? 1.6 : 1) * (isFirstBread(s) ? RULES.firstWindow : 1); }
  const streakMult = streak => 1 + RULES.streakStep * Math.min(RULES.streakCap, Math.max(0, streak - 1));
  // Is the target on screen and the bread ready to be stuck?
  const ready = s => s.phase === 'catch' && s.hold <= 0 && s.approach <= 0 && s.hitstop <= 0 && s.cells > 0;

  // stick: [-1, 1] from stickFromDrag (+ = dragging right); held: a finger is down.
  function step(s, dt, stick = 0, held = stick !== 0) {
    s.events.length = 0;
    if (s.phase === 'result') return s;
    if (s.hitstop > 0) { s.hitstop = Math.max(0, s.hitstop - dt); return s; }   // final delta 6
    s.time += dt; s.phaseTime += dt;
    if (s.fever > 0) { s.fever = Math.max(0, s.fever - dt); if (!s.fever) s.events.push({type: 'feverEnd', reason: 'time'}); }
    if (s.phase === 'arrive') {
      const lit = Math.min(RULES.bulbs, Math.floor(s.phaseTime / RULES.bulbInterval + 1e-9) + 1);
      while (s.lit < lit) { s.lit++; s.events.push({type: 'bulb', index: s.lit - 1, at: s.time}); }
      if (s.phaseTime >= RULES.bulbs * RULES.bulbInterval + .5) finish(s, true);
      return s;
    }
    // input shaping: 0.06 s smoothing while held; back to 0 within 0.12 s on release
    const target = Math.max(-1, Math.min(1, stick));
    if (held) s.stick += (target - s.stick) * (1 - Math.exp(-dt / INPUT.smooth));
    else s.stick = Math.sign(s.stick) * Math.max(0, Math.abs(s.stick) - dt / INPUT.release);
    s.u = -uMaxAt(s.layers.length) * s.stick;

    // customer approach (final delta 5), then the lure (final delta 6)
    if (s.approach > 0 && s.tutorial !== 1) {
      const before = RULES.approachSeconds - s.approach;
      s.approach = Math.max(0, s.approach - dt);
      const now = RULES.approachSeconds - s.approach;
      RULES.approachSteps.forEach((t, i) => { if (before <= t && now > t) s.events.push({type: 'footstep', index: i, near: (i + 1) / RULES.approachSteps.length}); });
      if (s.approach === 0) s.lure = 1;
    }
    if (s.lure > 0) {
      s.lure = 0; s.hitstop = RULES.hitstop; s.cells = .0001;
      const c = customer(s);
      s.events.push({type: 'lure', name: c.name, bubble: c.bubble, note: c.note, side: c.side});
    }

    // environment: 1 s warning, then the effect
    let w = 0, cMul = 1;
    s.grace = 0; s.ice = 0;
    if (s.env) {
      const e = s.env; e.t += dt;
      if (e.t < RULES.warnSeconds) {
        if (!e.warned) { e.warned = true; s.events.push({type: 'warn', env: e.type, side: e.side}); }
      } else {
        if (!e.fired) { e.fired = true; s.events.push({type: e.type, side: e.side}); }
        const t = e.t - RULES.warnSeconds;
        if (e.type === 'gust') {
          if (t < RULES.gust.seconds) w = -e.side * RULES.gust.w;            // blows away from the windy edge
          else if (t < RULES.gust.seconds + RULES.grace.seconds) {
            cMul = RULES.grace.damp; s.grace = 1;
            if (!e.graced) { e.graced = true; s.events.push({type: 'grace'}); }
          } else s.env = null;
        } else if (t < RULES.ice.seconds) { cMul = RULES.ice.damp; s.ice = 1; }
        else s.env = null;
      }
    }
    s.w = w;
    s.hold = s.env && s.env.t < RULES.warnSeconds ? RULES.warnSeconds - s.env.t : 0;

    // EASED · start hold: the tower keeps its lean until the first touch (or key),
    // at most startHold seconds, so nobody loses before they have started.
    if (s.startHold > 0) s.startHold = held ? 0 : s.tutorial === 1 ? s.startHold : Math.max(0, s.startHold - dt);
    // θ'' = +k·sinθ − c·ω + u + w
    const row = kcRow(s);
    const c = row.c * avgDamp(s) * (s.fever > 0 ? 1.8 : 1) * cMul;
    if (!(s.startHold > 0)) {
      const alpha = row.k * Math.sin(s.theta) - c * s.omega + s.u + w;
      s.omega += alpha * dt;
      s.theta += s.omega * dt;
    }
    if (s.tutorial && Math.abs(s.theta) > RULES.collapseAngle) {
      // tutorial: the tower leans on the 32° line instead of falling
      s.theta = Math.sign(s.theta) * RULES.collapseAngle; s.over = 0;
      if (s.omega * s.theta > 0) s.omega = 0;
    } else if (Math.abs(s.theta) > RULES.collapseAngle) {
      // final delta 3: during the 0.3 s grace, dragging back keeps the tower alive
      const draggingBack = s.grace && s.stick * Math.sign(s.theta) > .2;
      if (!draggingBack) s.over += dt;
      if (s.over >= RULES.collapseHold - 1e-9) { finish(s, false); return s; }
    } else s.over = 0;
    if (s.tutorial === 1 && !(s.startHold > 0) && Math.abs(s.theta) <= RULES.tutorialUpright) {
      s.tutorial = 2; s.events.push({type: 'tutorial', step: 2});
    }
    // step 3 ends after the first walk, once the tower is back inside 20° (it never ends on the edge)
    if (s.tutorial === 3 && s.phase === 'catch' && Math.abs(s.theta) <= RULES.tutorialSafe) {
      s.tutorial = 0; s.wantTutorial = false; s.events.push({type: 'tutorial', step: 0});
    }
    const lean = Math.abs(s.theta);
    if (lean >= RULES.saveFrom) s.edge = true;
    else if (s.edge && lean <= RULES.saveTo) {
      s.edge = false; s.saves++;
      const bonus = RULES.saveBonus * (s.fever > 0 ? 2 : 1);
      s.score += bonus; s.events.push({type: 'save', bonus});
    }
    if (s.phase === 'catch') {
      if (s.hold <= 0 && s.approach <= 0 && !s.cells) { s.cells = .0001; s.events.push({type: 'target', note: customer(s).note}); }
      if (!ready(s)) { s.phaseTime -= dt; return s; }       // final delta 4: the lure timer stops
      s.cells += dt;
      s.swing += dt;
      if (s.tutorial) s.phaseTime = Math.min(s.phaseTime, RULES.patienceGrace);   // tutorial: no patience drain, no auto-drop
      if (s.phaseTime > RULES.patienceGrace) {
        s.patience = Math.max(0, s.patience - RULES.patienceDrain * dt);
        if (s.patience < .3 && !s.impatient) { s.impatient = true; s.events.push({type: 'impatient'}); }
      }
      if (s.phaseTime >= RULES.autoDrop) tap(s);
    } else if (s.phase === 'walk') {
      const next = s.leg + 1, e = envFor(next);
      if (e && !s.env && next < RULES.legs && s.phaseTime >= RULES.walkSeconds - .5 - 1e-9)
        s.env = {type: e.type, side: e.type === 'gust' ? customer(s).side : 0, t: 0};
      if (s.phaseTime >= RULES.walkSeconds - 1e-9) {
        s.leg++;
        if (s.leg >= RULES.legs) { s.phase = 'arrive'; s.phaseTime = 0; s.arriveAt = s.time; s.lit = 0; s.env = null; s.events.push({type: 'arrive'}); }
        else {
          s.phase = 'catch'; s.phaseTime = 0; s.swing = 0; s.cells = 0;
          if (!s.checkpoint && s.leg >= Math.ceil(RULES.legs * RULES.resumeAt - 1e-9)) {
            s.checkpoint = {leg: s.leg, layers: s.layers.map(l => ({...l})), score: s.score, perfects: s.perfects, goods: s.goods, misses: s.misses};
            s.events.push({type: 'checkpoint', leg: s.leg});
          }
        }
      }
    }
    return s;
  }

  function tap(s) {
    if (s.phase === 'result') return restart(s);
    if (!ready(s)) return null;
    const c = customer(s), kind = nextKind(s), m = MATERIALS[kind];
    const x = swingX(s), d = Math.abs(x - targetX(s));
    const judge = d <= perfectWindow(s) ? 'perfect' : d <= JUDGE.good ? 'good' : 'miss';
    const lost = d > JUDGE.lost;
    let combo = null;
    if (!lost) {
      const below = s.layers[s.layers.length - 1];
      s.layers.push({kind, offset: x * m.stick});
      s.omega += x * m.mass * m.slip * PHYS.kick * (judge === 'perfect' ? .25 : 1);
      if (judge !== 'miss') combo = COMBOS.find(c => c.pair.includes(kind) && c.pair.includes(below.kind) && kind !== below.kind) || null;
      if (combo) { s.score += combo.bonus; s.omega *= .5; s.combos.push(combo.name); s.events.push({type: 'combo', name: combo.name, bonus: combo.bonus}); }
    }
    const mult = s.fever > 0 ? 2 : 1;
    if (judge === 'perfect') {
      s.perfects++; s.streak++; s.score += Math.round(100 * (c.perfectScore || 1) * mult * streakMult(s.streak));
      s.patience = Math.min(1, s.patience + RULES.patienceRefill);
      if (s.patience >= .3) s.impatient = false;
      if (s.streak < RULES.feverAfter) s.events.push({type: 'tick', streak: s.streak, semitone: COMBO_NOTES[s.streak - 1]});
      if (s.streak >= RULES.feverAfter && s.fever === 0 && s.streak % RULES.feverAfter === 0) {
        s.fever = RULES.feverSeconds; s.feverCount++; s.events.push({type: 'fever'});
      }
    } else {
      if (judge === 'good') { s.goods++; s.score += 40 * mult; } else s.misses++;
      if (s.streak > 0) s.events.push({type: 'comboBreak', streak: s.streak});
      if (s.fever > 0) { s.fever = 0; s.events.push({type: 'feverEnd', reason: 'break'}); }
      s.streak = 0;
    }
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    const j = {leg: s.leg, judge, lost, offset: +(x - targetX(s)).toFixed(3), kind, combo: combo && combo.name};
    s.faceUntil = s.time + .8; s.faceHit = judge;
    s.judgments.push(j); s.events.push({type: 'judge', ...j});
    s.phase = 'walk'; s.phaseTime = 0; s.cells = 0;
    s.startHold = 0;                                   // a stuck bread starts the run too
    if (s.tutorial === 2) { s.tutorial = 3; s.events.push({type: 'tutorial', step: 3}); }
    return j;
  }

  function finish(s, delivered) {
    const c = customer(s);
    const tilt = Math.abs(s.theta) / DEG;
    let bonus = 0;
    if (delivered) {
      bonus += Math.max(0, Math.round((32 - tilt) * 5));
      if (c.arriveTilt && Math.abs(s.theta) <= c.arriveTilt) bonus += c.arriveBonus;
    }
    const tip = delivered ? Math.round(s.patience * RULES.tipMax) : 0;
    bonus += tip;
    s.score += bonus;
    s.best = Math.max(s.best, s.layers.length);
    const progress = Math.min(1, s.leg / RULES.legs);
    const resume = !delivered && progress >= RULES.resumeAt && s.checkpoint;
    s.result = {delivered, score: s.score, bonus, tilt: +tilt.toFixed(1), progress: +progress.toFixed(2),
      perfects: s.perfects, goods: s.goods, misses: s.misses, bestStreak: s.bestStreak, fevers: s.feverCount, saves: s.saves,
      tip, patience: +s.patience.toFixed(2), height: s.layers.length, combos: s.combos.slice(),
      restartFrom: delivered ? (s.customer === CUSTOMERS.length - 1 ? 'day' : 'next') : resume ? 'checkpoint' : 'start'};
    if (delivered) s.served = Math.max(s.served, s.customer + 1);
    s.phase = 'result'; s.phaseTime = 0; s.env = null; s.w = 0;
    if (s.fever > 0) { s.fever = 0; s.events.push({type: 'feverEnd', reason: 'end'}); }
    s.events.push({type: delivered ? 'delivered' : 'collapse', result: s.result});
  }

  function restart(s) {
    const r = s.result;
    if (!r) return null;
    if (r.restartFrom === 'next') { s.customer++; reset(s); }
    else if (r.restartFrom === 'day') { s.customer = 0; s.served = 0; reset(s); }   // no endless mode
    else if (r.restartFrom === 'checkpoint') reset(s, s.checkpoint);
    else reset(s);
    s.events.push({type: 'restart', from: r.restartFrom});
    return {restart: r.restartFrom};
  }

  // Final delta 11 · zoom. reachedAt: the layer count at which the top first
  // reached the 14 % line (null while it has not). Each further layer: −3 %.
  // fit: the zoom that puts the top exactly on the 14 % line (interpretation:
  // the 3 % per layer is the least zoom-out; when a layer is taller than that,
  // the camera zooms out further so the top never passes 14 %, still ≥ 0.65).
  function zoomFor(layers, reachedAt, fit = 1) {
    if (reachedAt == null) return Math.max(CAMERA.minZoom, Math.min(1, fit));
    return Math.max(CAMERA.minZoom, Math.min(1 - CAMERA.perLayer * Math.max(0, layers - reachedAt + 1), fit));
  }

  function face(s) {
    if (s.phase === 'result') return s.result.delivered ? 'happy' : 'cry';
    if (s.phase === 'arrive' || s.fever > 0) return 'happy';
    if (s.time < s.faceUntil && s.faceHit === 'perfect') return 'happy';
    if (s.over > 0 || Math.abs(s.theta) > 20 * DEG || (s.time < s.faceUntil && s.faceHit === 'miss')) return 'tense';
    return 'calm';
  }

  const api = {INPUT, kAt, uMaxAt, cAt, C_ROWS, kcRow, stickFromDrag, followOrigin, isTap, dragLive, TITLE_EN, CELLS, CELL_W, targetCell, ENV, envFor, COMBO_NOTES, MIX, CAMERA, LAYOUT, zoomFor, ready,
    isFirstBread, streakMult, TITLE, resultTicks, COMBOS, FACES, JUICE, face, RULES, MATERIALS, CUSTOMERS, JUDGE, PHYS, DEG,
    create, step, tap, restart, swingX, targetX, perfectWindow, customer, nextKind, avgDamp};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BreadTower = api;
})(this);
