// 한 층만 더 · One More Layer (v3, jam rework 2026-12-26)
// Game rules without any drawing, so they can be tested in Node (check.mjs).
//
// One customer = one run:
//   catch  a loaf swings above the tower; a tap drops it (timing)
//   walk   the cat walks 2 s; the player drags to keep the tower upright
//   ... 7 loaves ...
//   offer  time stops: deliver now, or ONE MORE LAYER: on to the next 5th layer (15, 20, 25 ...)
//          for a growing bonus. Nothing interrupts the climb in between.
//   arrive the tree house lights up
//   result card, then the next customer
//
// v3 exists because a review turned the game down for "cannot stack more than
// five layers" and "no tutorial". What changed in the rules:
//   · a tower that tips over drops its top loaf and costs a heart (3 per customer)
//     instead of ending the run
//   · running out of hearts continues from the same loaf, never from the start
//   · while a loaf swings the cat stands still and the tower is calm (steady), so
//     timing and balancing are asked for one after the other
//   · each customer adds one difficulty; ice and gusts start with the third
//   · after the 7th loaf the player may push on, with the bonus at stake
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;
  const RULES = {
    startTilt: 12 * DEG,
    startHold: 2.5,              // the tower waits for the first touch, at most this long
    tutorialUpright: 5 * DEG,    // tutorial step 1 is done once the tower is within 5° of upright
    tutorialSafe: 20 * DEG,
    startLayers: 3,
    minLayers: 2,                // a slip never takes the tower below this
    legs: 7,                     // loaves per customer
    walkSeconds: 2,
    collapseAngle: 32 * DEG,     // |θ| over this angle...
    collapseHold: .5,            // ...for this long: the top loaf slips off (or, in overtime, the tower falls)
    hearts: 3,
    slipTilt: 8 * DEG,           // after a slip the tower is caught at this lean
    guardSeconds: 1.3,           // and stays calm for this long
    bulbs: 20, bulbInterval: .08,
    feverAfter: 5, feverSeconds: 5,
    approachSeconds: 1.5, approachSteps: [0, .3, .6, .9, 1.2],
    hitstop: .08, cellsSweep: .15, bubbleMax: 15,
    warnSeconds: 1,
    gust: {w: 2.6, seconds: .5},
    grace: {seconds: .3, damp: 1.5},
    ice: {seconds: 1, damp: .5},
    saveFrom: 24 * DEG, saveTo: 8 * DEG, saveBonus: 80,
    firstWindow: 1.8,
    patienceGrace: 2.5, patienceDrain: .12, patienceRefill: .15, tipMax: 200,
    streakStep: .1, streakCap: 4,
    heartBonus: 100,
    offerEvery: 5,               // after the first delivery the choice comes back on every 5th layer
    potStep: 200,                // the n-th extra layer adds n × this to the pot
    potPerfect: 1.5,             // × for a Perfect
    guardGravity: .1,
    dayGravity: .12,             // each further day is a little heavier
  };
  // Physics: θ'' = +g·k·sinθ − c·ω + u + w + b
  //   g: how much gravity counts (gravityAt), u: the drag, w: gust, b: the sway of the walk
  const INPUT = {uMax: 4.4, deadPx: 5, fullPx: 56, smooth: .06, release: .12, tapMs: 200, tapPx: 16};
  const kAt = n => n <= 5 ? 2.2 + .2 * (Math.max(1, n) - 1) : n <= 9 ? 3.35 + .35 * (n - 6) : 4.8 + .5 * (n - 10);
  const uMaxAt = n => n <= 9 ? INPUT.uMax : INPUT.uMax + .27 * (n - 9);
  const C = 4.2;
  const kcRow = s => { const n = s.layers.length; return {n, k: kAt(n), c: C, uMax: uMaxAt(n)}; };
  function stickFromDrag(dx) {
    const a = Math.abs(dx);
    if (a <= INPUT.deadPx) return 0;
    return Math.sign(dx) * Math.min(1, (a - INPUT.deadPx) / (INPUT.fullPx - INPUT.deadPx));
  }
  // The drag origin follows the finger past fullPx, so turning back answers at once.
  const followOrigin = (x0, x) => x - x0 > INPUT.fullPx ? x - INPUT.fullPx : x0 - x > INPUT.fullPx ? x + INPUT.fullPx : x0;
  const isTap = (ms, px) => ms < INPUT.tapMs && Math.abs(px) < INPUT.tapPx;
  // 냥펭, 2026-12-20: a touch shorter than 0.2 s never moves the tower.
  const dragLive = ms => ms > INPUT.tapMs;

  // Loaves. mass/slip: kick of an off-centre landing; damp: scales c; height and
  // width: size on screen; stick: how much of the landing offset the loaf keeps.
  const MATERIALS = {
    milk:   {name: '우유빵', en: 'Milk Bread', mass: 1.0, height: .9, width: 1, damp: 1.0, slip: 1.0, stick: 1.0, color: '#fff3dc'},
    cheese: {name: '치즈빵', en: 'Cheese Bun', mass: 1.6, height: .8, width: 1, damp: 1.2, slip: .7, stick: 1.0, color: '#ffd45a'},
    berry:  {name: '딸기빵', en: 'Berry Bun', mass: .8, height: .9, width: 1, damp: .7, slip: 1.1, stick: 1.0, color: '#ffc2cf'},
    honey:  {name: '꿀빵', en: 'Honey Cake', mass: 1.1, height: .95, width: .98, damp: 1.6, slip: .5, stick: .6, color: '#ffcf7a'},
    apple:  {name: '사과빵', en: 'Apple Pie', mass: 1.2, height: .85, width: 1, damp: .9, slip: 1.2, stick: 1.0, color: '#ffe0b0'},
    // Christmas treats: only as extra layers (overtime)
    cookie: {name: '버터쿠키', en: 'Butter Cookie', mass: .9, height: 1.15, width: .9, damp: 1.0, slip: .9, stick: .9, color: '#ffd45a', treat: true},
    snowcake: {name: '첫눈 케이크', en: 'First Snow Cake', mass: 1.0, height: 1.35, width: .8, damp: 1.0, slip: .9, stick: .9, color: '#ff9ab8', treat: true},
    berrytart: {name: '딸기 타르트', en: 'Strawberry Tart', mass: 1.2, height: 1.3, width: .95, damp: 1.0, slip: .9, stick: .9, color: '#ff7a6a', treat: true},
    yulelog: {name: '부쉬 드 노엘', en: 'Yule Log', mass: 1.2, height: 1.05, width: 1, damp: 1.1, slip: .9, stick: .9, color: '#e9c9a0', treat: true},
    wreath: {name: '성탄 리스', en: 'Fruit Wreath', mass: 1.0, height: 1.0, width: .95, damp: 1.0, slip: 1.0, stick: .9, color: '#ffe08a', treat: true},
    treeloaf: {name: '별빛 트리빵', en: 'Starlit Tree', mass: 1.1, height: 1.5, width: .8, damp: 1.0, slip: 1.0, stick: .9, color: '#8fe0a0', treat: true},
  };
  const TREATS = ['cookie', 'snowcake', 'berrytart', 'yulelog', 'wreath', 'treeloaf'];

  // Six customers, one new difficulty each.
  //   steady: gravity while a loaf swings; gravity: while walking; sway: push of the walk;
  //   pace: swing period ×; env: ice / gust by the loaf number they come before
  const CUSTOMERS = [
    {name: '포슬', id: 'posul', side: -1, bubble: '따끈한 빵 7개 부탁해요!', note: 'bell', lesson: '빵 7개를 배달해요',
      en: {name: 'Posul', bubble: '7 warm loaves, please!', lesson: 'Deliver 7 loaves'},
      order: ['milk', 'milk', 'berry', 'milk', 'cheese', 'milk', 'honey'], target: () => 0, perfect: .07,
      steady: .15, gravity: .7, sway: .3, pace: 1.25, env: []},
    {name: '카카오', id: 'kakao', side: 1, bubble: '왼쪽 오른쪽 번갈아요!', note: 'dingdong', lesson: '흐린 빵 자리에 맞춰요',
      en: {name: 'Cacao', bubble: 'Left, right, left, right!', lesson: 'Aim for the faint loaf'},
      order: ['cheese', 'milk', 'apple', 'milk', 'berry', 'honey', 'milk'], target: i => (i % 2 ? .16 : -.16), perfect: .07,
      steady: .2, gravity: .8, sway: .35, pace: 1.12, env: []},
    {name: '유키', id: 'yuki', side: -1, bubble: '빙판길 조심해요!', note: 'chime', lesson: '빙판에서는 미끄러워요',
      en: {name: 'Yuki', bubble: 'Mind the icy road!', lesson: 'Ice makes the tower slide'},
      order: ['milk', 'berry', 'milk', 'cheese', 'milk', 'berry', 'milk'], target: () => 0, perfect: .06,
      steady: .25, gravity: .9, sway: .4, pace: 1.05, env: [{leg: 2, type: 'ice'}, {leg: 5, type: 'ice'}]},
    {name: '푸름', id: 'pureum', side: 1, bubble: '바람 부는 날이에요!', note: 'holly', lesson: '돌풍은 반대로 버텨요',
      en: {name: 'Pureum', bubble: 'It is a windy day!', lesson: 'Lean against the gusts'},
      order: ['cheese', 'apple', 'cheese', 'apple', 'cheese', 'apple', 'cheese'], target: () => 0, perfect: .06,
      steady: .3, gravity: 1, sway: .4, pace: 1, env: [{leg: 2, type: 'gust'}, {leg: 5, type: 'gust'}]},
    {name: '메리', id: 'meri', side: -1, bubble: '딱 가운데만 받아요', note: 'candy', lesson: 'Perfect 폭이 좁아요',
      en: {name: 'Merry', bubble: 'Dead center only!', lesson: 'Perfect is narrower'},
      order: ['berry', 'berry', 'milk', 'berry', 'honey', 'berry', 'milk'], target: () => 0, perfect: .04, perfectScore: 1.5,
      steady: .35, gravity: 1.05, sway: .45, pace: 1, env: [{leg: 3, type: 'ice'}, {leg: 6, type: 'gust'}]},
    {name: '초롱', id: 'chorong', side: 1, bubble: '표적이 살랑살랑!', note: 'star', lesson: '놓을 자리가 움직여요',
      en: {name: 'Chorong', bubble: 'The target sways!', lesson: 'The landing spot moves'},
      order: ['honey', 'milk', 'honey', 'apple', 'milk', 'honey', 'cheese'], target: (i, t) => .16 * Math.sin(t * 1.3), perfect: .06,
      steady: .4, gravity: 1.1, sway: .5, pace: 1, env: [{leg: 2, type: 'gust'}, {leg: 4, type: 'ice'}, {leg: 6, type: 'gust'}]},
  ];
  const COMBOS = [
    {pair: ['milk', 'cheese'], name: '치즈 밀크', en: 'Cheese Milk', bonus: 150},
    {pair: ['milk', 'berry'], name: '딸기 우유', en: 'Strawberry Milk', bonus: 150},
    {pair: ['honey', 'apple'], name: '꿀사과', en: 'Honey Apple', bonus: 200},
  ];
  const JUDGE = {good: .2, lost: .46};
  const PHYS = {kick: 1.5};
  const TITLE = '한 층만 더', TITLE_EN = 'One More Layer';
  const COMBO_NOTES = [0, 2, 4, 5];
  // Places the tower passes on its way up, by layer count.
  const SKY = [
    {at: 12, id: 'roofs', name: '지붕 위', en: 'Above the rooftops'},
    {at: 16, id: 'clouds', name: '구름 위', en: 'Above the clouds'},
    {at: 21, id: 'aurora', name: '오로라', en: 'Into the aurora'},
    {at: 27, id: 'moon', name: '치즈 달', en: 'The cheese moon'},
    {at: 34, id: 'donut', name: '도넛 은하', en: 'The donut galaxy'},
  ];
  // Sound priority (high first) and ducking.
  const MIX = {
    order: ['warn', 'lure', 'perfect', 'land', 'ui', 'steps', 'ambience', 'bgm'],
    buses: {warn: {db: -4, priority: 7}, lure: {db: -6, priority: 6}, perfect: {db: -5, priority: 5}, land: {db: -5, priority: 4},
      ui: {db: -8, priority: 3}, steps: {db: -13, priority: 2}, ambience: {db: -12, priority: 0}, bgm: {db: -17, priority: 0}},
    duck: {by: ['warn', 'lure'], target: 'bgm', db: -6, seconds: .5},
    fever: {semitones: 2},
    master: 1, limiter: {threshold: -6, ratio: 12, attack: .003, release: .12}, voices: 9,
  };

  // small deterministic random numbers, so a run can be replayed in a test
  function rand(s) { s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0; return s.rng / 4294967296; }

  function create(opts = {}) {
    const s = {customer: opts.customer ?? 0, day: opts.day ?? 0, seed: opts.seed ?? 7, rng: (opts.seed ?? 7) * 2654435761 >>> 0,
      best: 0, wantTutorial: !!opts.tutorial, daily: []};
    reset(s, opts.from);
    return s;
  }

  function reset(s, from) {
    Object.assign(s, {
      phase: 'catch', time: 0, phaseTime: 0, theta: RULES.startTilt, omega: 0, over: 0,
      layers: [], leg: 0, extra: 0, from: 0, goal: 0, pot: 0, score: 0, streak: 0, bestStreak: 0, fever: 0, feverCount: 0,
      perfects: 0, goods: 0, misses: 0, judgments: [], saves: 0, edge: false, patience: 1, impatient: false,
      hearts: RULES.hearts, heartsLost: 0, continues: 0, guard: 0, peak: 0, bias: 0, swayPh: 0,
      swing: 0, lit: 0, result: null, events: [], combos: [], faceUntil: 0, faceHit: '',
      stick: 0, u: 0, w: 0, hitstop: 0, hold: 0, approach: 0, lure: 0, env: null, grace: 0, ice: 0, cells: 0,
      startHold: RULES.startHold, tutorial: 0,
    });
    for (let i = 0; i < RULES.startLayers; i++) s.layers.push({kind: i === 1 ? 'cheese' : 'milk', offset: 0});
    if (from) {
      // continue from the loaf where the tower fell: same loaves, same score, full hearts
      s.layers = from.layers.map(l => ({...l}));
      for (const k of ['leg', 'score', 'perfects', 'goods', 'misses', 'heartsLost', 'continues', 'bestStreak', 'saves', 'feverCount']) s[k] = from[k] ?? s[k];
      s.theta = RULES.slipTilt;
      s.lure = 1;
    } else {
      s.approach = RULES.approachSeconds;
      s.events.push({type: 'approach', side: customer(s).side});
      if (s.wantTutorial && s.customer === 0) { s.tutorial = 1; s.events.push({type: 'tutorial', step: 1}); }
    }
    s.peak = s.layers.length;
    s.swing = swingStart(s);
  }

  const customer = s => CUSTOMERS[s.customer % CUSTOMERS.length];
  const overtime = s => s.extra > 0;
  const nextKind = s => overtime(s) ? TREATS[(s.extra - 1) % TREATS.length] : customer(s).order[s.leg % customer(s).order.length];
  // in overtime every other layer brings weather
  const envFor = (s, leg) => customer(s).env.find(e => e.leg === leg && !overtime(s)) ||
    (overtime(s) && s.extra >= 2 && s.extra % 2 === 0 ? {leg, type: s.extra % 4 === 0 ? 'ice' : 'gust'} : null);

  function avgDamp(s) { let d = 0; for (const l of s.layers) d += MATERIALS[l.kind].damp; return d / s.layers.length; }
  // How much gravity counts now. Calm while a loaf swings; the walk is where balance is asked for.
  function gravityAt(s) {
    const c = customer(s), day = s.day * RULES.dayGravity;
    if (s.guard > 0) return RULES.guardGravity;
    if (s.phase === 'walk') return c.gravity + day;
    return Math.min(.85, c.steady + day * .5 + s.extra * .03);
  }
  function swingPeriod(s) {
    const c = customer(s), base = Math.max(1.05, 1.7 - s.leg * .06) * c.pace - s.extra * .03 - s.day * .06;
    return Math.max(.85, base) * (s.tutorial ? 1.25 : 1);
  }
  const swingX = s => .45 * Math.sin(2 * Math.PI * s.swing);       // s.swing counts periods
  // each loaf comes in from the far side, left and right in turn: tapping at once is never a Perfect
  const swingStart = s => (s.leg + s.extra) % 2 ? .25 : .75;
  const targetX = s => overtime(s) ? 0 : customer(s).target(s.leg, s.time);
  const isFirstBread = s => s.customer === 0 && s.day === 0 && s.leg === 0 && !s.continues;
  function perfectWindow(s) { return (overtime(s) ? .06 : customer(s).perfect) * (s.fever > 0 ? 1.6 : 1) * (isFirstBread(s) ? RULES.firstWindow : 1); }
  const streakMult = streak => 1 + RULES.streakStep * Math.min(RULES.streakCap, Math.max(0, streak - 1));
  const ready = s => s.phase === 'catch' && s.hold <= 0 && s.approach <= 0 && s.hitstop <= 0 && s.cells > 0;
  // the layer where the next choice waits, and what the climb there adds to the pot (without Perfects)
  const nextGoal = s => (Math.floor(s.layers.length / RULES.offerEvery) + 1) * RULES.offerEvery;
  const potNext = s => { let sum = 0; for (let i = 1; i <= nextGoal(s) - s.layers.length; i++) sum += RULES.potStep * (s.extra + i); return sum; };

  // stick: [-1, 1] from stickFromDrag (+ = dragging right); held: a finger is down.
  function step(s, dt, stick = 0, held = stick !== 0) {
    s.events.length = 0;
    if (s.phase === 'result') return s;
    if (s.hitstop > 0) { s.hitstop = Math.max(0, s.hitstop - dt); return s; }
    s.time += dt; s.phaseTime += dt;
    if (s.phase === 'offer') {                       // time stands still for the choice; the cat steadies the tray
      s.theta *= Math.exp(-dt * 2); s.omega = 0; s.stick = 0; s.over = 0;
      return s;
    }
    if (s.fever > 0) { s.fever = Math.max(0, s.fever - dt); if (!s.fever) s.events.push({type: 'feverEnd', reason: 'time'}); }
    if (s.phase === 'arrive') {
      s.theta *= Math.exp(-dt * 2);
      const lit = Math.min(RULES.bulbs, Math.floor(s.phaseTime / RULES.bulbInterval + 1e-9) + 1);
      while (s.lit < lit) { s.lit++; s.events.push({type: 'bulb', index: s.lit - 1}); }
      if (s.phaseTime >= RULES.bulbs * RULES.bulbInterval + .7) finish(s, true);
      return s;
    }
    const target = Math.max(-1, Math.min(1, stick));
    if (held) s.stick += (target - s.stick) * (1 - Math.exp(-dt / INPUT.smooth));
    else s.stick = Math.sign(s.stick) * Math.max(0, Math.abs(s.stick) - dt / INPUT.release);
    s.u = -uMaxAt(s.layers.length) * s.stick;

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

    // weather: a 1 s warning, then the effect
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
          if (t < RULES.gust.seconds) w = -e.side * RULES.gust.w;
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
    if (s.guard > 0) s.guard = Math.max(0, s.guard - dt);

    if (s.startHold > 0) s.startHold = held ? 0 : s.tutorial === 1 ? s.startHold : Math.max(0, s.startHold - dt);
    const row = kcRow(s);
    const c = row.c * avgDamp(s) * (s.fever > 0 ? 1.5 : 1) * cMul;
    // the walk pushes the tower to one side (bias, drawn per leg) and rocks it a little with each step
    const b = s.phase === 'walk' && s.guard <= 0 ? s.bias * Math.min(1, s.phaseTime / .3) + .25 * customer(s).sway * Math.sin(s.phaseTime * 11 + s.swayPh) : 0;
    if (!(s.startHold > 0)) {
      const alpha = gravityAt(s) * row.k * Math.sin(s.theta) - c * s.omega + s.u + w + b;
      s.omega += alpha * dt;
      s.theta += s.omega * dt;
    }
    if (s.tutorial && Math.abs(s.theta) > RULES.collapseAngle) {
      s.theta = Math.sign(s.theta) * RULES.collapseAngle; s.over = 0;      // the tutorial cannot be lost
      if (s.omega * s.theta > 0) s.omega = 0;
    } else if (Math.abs(s.theta) > RULES.collapseAngle) {
      const draggingBack = s.grace && s.stick * Math.sign(s.theta) > .2;
      if (!draggingBack) s.over += dt;
      if (s.over >= RULES.collapseHold - 1e-9) { tip(s); if (s.phase === 'result') return s; }
    } else s.over = 0;
    if (s.tutorial === 1 && !(s.startHold > 0) && Math.abs(s.theta) <= RULES.tutorialUpright) {
      s.tutorial = 2; s.events.push({type: 'tutorial', step: 2});
    }
    if (s.tutorial === 3 && s.phase === 'catch' && Math.abs(s.theta) <= RULES.tutorialSafe) {
      s.tutorial = 0; s.wantTutorial = false; s.events.push({type: 'tutorial', step: 0});
    }
    const lean = Math.abs(s.theta);
    if (lean >= RULES.saveFrom) s.edge = true;
    else if (s.edge && lean <= RULES.saveTo) {
      s.edge = false;
      if (s.guard <= 0) {
        s.saves++;
        const bonus = RULES.saveBonus * (s.fever > 0 ? 2 : 1);
        s.score += bonus; s.events.push({type: 'save', bonus});
      }
    }
    if (s.phase === 'catch') {
      if (s.hold <= 0 && s.approach <= 0 && !s.cells) { s.cells = .0001; s.events.push({type: 'target', kind: nextKind(s)}); }
      if (!ready(s)) { s.phaseTime -= dt; return s; }
      s.cells += dt;
      s.swing += dt / swingPeriod(s);
      if (s.tutorial) s.phaseTime = Math.min(s.phaseTime, RULES.patienceGrace);
      if (s.phaseTime > RULES.patienceGrace && !overtime(s)) {
        s.patience = Math.max(0, s.patience - RULES.patienceDrain * dt);
        if (s.patience < .3 && !s.impatient) { s.impatient = true; s.events.push({type: 'impatient'}); }
      }
    } else if (s.phase === 'walk') {
      const next = s.leg + 1, e = envFor(s, next);
      if (e && !s.env && (next < RULES.legs || overtime(s)) && s.phaseTime >= (overtime(s) ? .3 : RULES.walkSeconds - .5) - 1e-9 && !s.envDone) {
        s.envDone = true;
        s.env = {type: e.type, side: e.type === 'gust' ? customer(s).side * (overtime(s) && s.extra % 3 === 0 ? -1 : 1) : 0, t: 0};
      }
      if (s.phaseTime >= RULES.walkSeconds - 1e-9 && !(overtime(s) && s.env)) {
        if (!overtime(s)) s.leg++;
        s.phaseTime = 0; s.cells = 0; s.envDone = false; s.swing = swingStart(s);
        if (overtime(s) && s.layers.length < s.goal) { s.extra++; s.phase = 'catch'; s.env = null; s.swing = swingStart(s); }     // keep climbing
        else if (s.leg >= RULES.legs) {
          s.phase = 'offer'; s.env = null; s.over = 0;
          s.events.push({type: 'offer', first: s.extra === 0, pot: s.pot, next: potNext(s)});
        } else s.phase = 'catch';
      }
    }
    return s;
  }

  // The tower went past 32° and stayed there.
  function tip(s) {
    if (overtime(s)) { finish(s, true, true); return; }     // pushed too far: the pot is gone, the 7 loaves are not
    s.hearts--; s.heartsLost++; s.streak = 0;
    if (s.fever > 0) { s.fever = 0; s.events.push({type: 'feverEnd', reason: 'break'}); }
    if (s.hearts <= 0) { finish(s, false); return; }
    const top = s.layers.length > RULES.minLayers ? s.layers.pop() : null;
    s.events.push({type: 'slip', kind: top && top.kind, offset: top ? top.offset : 0, theta: s.theta, hearts: s.hearts});
    s.theta = Math.sign(s.theta) * RULES.slipTilt; s.omega = 0; s.over = 0; s.edge = false; s.guard = RULES.guardSeconds;
  }

  // The choice after the 7th loaf and on every 5th layer: 'deliver' or 'more'.
  function choose(s, what) {
    if (s.phase !== 'offer') return null;
    s.phaseTime = 0;
    if (what === 'more') {
      s.from = s.layers.length; s.goal = nextGoal(s); s.extra++; s.phase = 'catch'; s.cells = 0; s.swing = swingStart(s); s.envDone = false;
      s.events.push({type: 'more', extra: s.extra, goal: s.goal});
    } else { s.phase = 'arrive'; s.lit = 0; s.env = null; s.events.push({type: 'arrive', pot: s.pot}); }
    return what;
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
      s.peak = Math.max(s.peak, s.layers.length);
      s.omega += x * m.mass * m.slip * PHYS.kick * (judge === 'perfect' ? .25 : 1);
      if (judge !== 'miss') combo = COMBOS.find(c => c.pair.includes(kind) && c.pair.includes(below.kind) && kind !== below.kind) || null;
      if (combo) { s.score += combo.bonus; s.omega *= .5; s.combos.push(combo.name); s.events.push({type: 'combo', name: combo.name, bonus: combo.bonus}); }
      if (overtime(s)) {
        const add = Math.round(RULES.potStep * s.extra * (judge === 'perfect' ? RULES.potPerfect : 1));
        s.pot += add; s.events.push({type: 'pot', add, pot: s.pot});
      }
      const sky = SKY.find(k => k.at === s.layers.length);
      if (sky) s.events.push({type: 'sky', ...sky});
    }
    const mult = s.fever > 0 ? 2 : 1;
    if (judge === 'perfect') {
      s.perfects++; s.streak++; s.score += Math.round(100 * (c.perfectScore || 1) * mult * streakMult(s.streak));
      s.patience = Math.min(1, s.patience + RULES.patienceRefill);
      if (s.patience >= .3) s.impatient = false;
      s.events.push({type: 'tick', streak: s.streak, semitone: COMBO_NOTES[Math.min(COMBO_NOTES.length, s.streak) - 1] + (s.streak > 4 ? 2 : 0)});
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
    const j = {leg: s.leg, judge, lost, x: +x.toFixed(3), offset: +(x - targetX(s)).toFixed(3), kind, combo: combo && combo.name};
    s.faceUntil = s.time + .8; s.faceHit = judge;
    s.judgments.push(j); s.events.push({type: 'judge', ...j});
    // the walk leans to a side of its own: away from the lean, or a coin toss when upright
    const side = Math.abs(s.theta) > 3 * DEG ? Math.sign(s.theta) : rand(s) < .5 ? -1 : 1;
    s.bias = side * c.sway * (.7 + .6 * rand(s)) * (s.tutorial === 2 ? 1.6 : 1); s.swayPh = rand(s) * 6.28;
    s.phase = 'walk'; s.phaseTime = 0; s.cells = 0; s.envDone = false;
    s.startHold = 0;
    if (s.tutorial === 2) { s.tutorial = 3; s.events.push({type: 'tutorial', step: 3}); }
    return j;
  }

  // ★ delivered · ★ at most one heart lost, no continue · ★ four Perfects or more
  function starsFor(r) { return !r.delivered ? 0 : 1 + (r.heartsLost <= 1 && !r.continues ? 1 : 0) + (r.perfects >= 4 ? 1 : 0); }

  function finish(s, delivered, toppled = false) {
    const tilt = Math.abs(s.theta) / DEG;
    let straight = 0, hearts = 0, tipBonus = 0, pot = 0;
    if (delivered) {
      straight = toppled ? 0 : Math.max(0, Math.round((32 - tilt) * 5));
      hearts = Math.max(0, s.hearts) * RULES.heartBonus;
      tipBonus = Math.round(s.patience * RULES.tipMax);
      pot = toppled ? 0 : s.pot;
    }
    const bonus = straight + hearts + tipBonus + pot;
    s.score += bonus;
    s.best = Math.max(s.best, s.peak);
    s.result = {delivered, toppled, score: s.score, bonus, straight, heartBonus: hearts, tip: tipBonus, pot, potLost: toppled ? s.pot : 0, extra: s.extra,
      tilt: +tilt.toFixed(1), leg: s.leg, progress: +Math.min(1, s.leg / RULES.legs).toFixed(2),
      perfects: s.perfects, goods: s.goods, misses: s.misses, bestStreak: s.bestStreak, fevers: s.feverCount, saves: s.saves,
      heartsLost: s.heartsLost, continues: s.continues, height: s.peak, combos: s.combos.slice(),
      layers: s.layers.map(l => ({...l})),
      restartFrom: delivered ? (s.customer === CUSTOMERS.length - 1 ? 'day' : 'next') : 'continue'};
    s.result.stars = starsFor(s.result);
    if (delivered) s.daily[s.customer] = {score: s.score, stars: s.result.stars, height: s.peak};
    s.phase = 'result'; s.phaseTime = 0; s.env = null; s.w = 0;
    if (s.fever > 0) { s.fever = 0; s.events.push({type: 'feverEnd', reason: 'end'}); }
    s.events.push({type: delivered && !toppled ? 'delivered' : toppled ? 'topple' : 'collapse', result: s.result});
  }

  // how: undefined = the main button; 'retry' = the same customer from the first loaf
  function restart(s, how) {
    const r = s.result;
    if (!r) return null;
    let from = r.restartFrom;
    if (how === 'retry') { from = 'retry'; reset(s); }
    else if (from === 'next') { s.customer++; reset(s); }
    else if (from === 'day') { s.customer = 0; s.day++; s.daily = []; reset(s); }
    else {
      const keep = r.layers.length > RULES.startLayers ? r.layers : r.layers.length >= RULES.startLayers ? r.layers : null;
      reset(s, {layers: keep || [{kind: 'milk', offset: 0}, {kind: 'cheese', offset: 0}, {kind: 'milk', offset: 0}], leg: s.leg, score: r.score,
        perfects: r.perfects, goods: r.goods, misses: r.misses, heartsLost: r.heartsLost, continues: r.continues + 1, bestStreak: r.bestStreak, saves: r.saves, feverCount: r.fevers});
    }
    s.events.push({type: 'restart', from});
    return {restart: from};
  }

  function face(s) {
    if (s.phase === 'result') return s.result.delivered && !s.result.toppled ? 'happy' : 'cry';
    if (s.phase === 'arrive' || s.phase === 'offer' || s.fever > 0) return 'happy';
    if (s.guard > 0) return 'cry';
    if (s.time < s.faceUntil && s.faceHit === 'perfect') return 'happy';
    if (s.over > 0 || Math.abs(s.theta) > 20 * DEG || (s.time < s.faceUntil && s.faceHit === 'miss')) return 'tense';
    return 'calm';
  }

  const api = {DEG, RULES, INPUT, C, kAt, uMaxAt, kcRow, stickFromDrag, followOrigin, isTap, dragLive, MATERIALS, TREATS, CUSTOMERS, COMBOS, JUDGE, PHYS,
    TITLE, TITLE_EN, COMBO_NOTES, SKY, MIX, create, step, tap, choose, restart, swingX, swingPeriod, targetX, perfectWindow, customer, nextKind, avgDamp,
    gravityAt, envFor, isFirstBread, streakMult, ready, potNext, nextGoal, overtime, starsFor, face};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BreadTower = api;
})(this);
