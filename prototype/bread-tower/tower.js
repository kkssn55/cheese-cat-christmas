// 한 층만 더 (빵 탑 배달 v2.0.1) · game rules without any drawing, so they can be tested.
// One run: a 3-layer tower starts tilted. Each leg, a bread swings above the
// tower; a tap drops it (timing stick), then the cat walks for 2 seconds while
// the player drags to keep the tower upright. After the last leg the cat
// reaches the tree house, the bulbs light one by one and a result card opens.
(function (root) {
  'use strict';
  const DEG = Math.PI / 180;
  const RULES = {
    startTilt: 8 * DEG,          // the tower starts leaning
    startLayers: 3,
    legs: 7,                     // breads to stick on the way
    walkSeconds: 2,              // after each catch, 2 s of walking
    collapseAngle: 32 * DEG,     // over this angle...
    collapseHold: .3,            // ...for this long, the tower falls
    bulbs: 20,
    bulbInterval: .08,           // one bulb every 0.08 s at the tree house
    resumeAt: .7,                // restart rule: 70 % checkpoint
    feverAfter: 5,               // five Perfects in a row
    feverSeconds: 6,
    autoDrop: 5,                 // a bread left swinging drops on its own
    // Fun delta · near-save: lean into the red zone (24 deg, the card's red
    // ticks), then bring it back under 8 deg without falling: +80 (x2 fever).
    saveFrom: 24 * DEG, saveTo: 8 * DEG, saveBonus: 80,
    // First-minute delta.
    // The day's very first bread gets a 1.8x Perfect window, so the first
    // order lands (and usually lands Perfect) within the first seconds.
    firstWindow: 1.8,
    // Customer patience: each swinging bread gets a 2 s grace, then patience
    // drains 0.22 per second. A Perfect gives back 0.15. On delivery the tip
    // is patience x 200. It never fails a run; it only prices hesitation.
    patienceGrace: 2, patienceDrain: .22, patienceRefill: .15, tipMax: 200,
    // Perfect streak multiplier before Fever: +10 % per Perfect in a row, up to x1.4.
    streakStep: .1, streakCap: 4,
  };
  // Five bread materials. mass: weight of an off-centre landing; height: layer
  // height (taller raises the centre of mass); damp: how quickly wobble dies;
  // slip: kick on landing; wobble: restless jiggle while walking; stick: how
  // much of the landing offset the bread keeps.
  const MATERIALS = {
    milk:   {name: '우유빵', mass: 1.0, height: .9, damp: 1.0, slip: 1.0, wobble: .2, stick: 1.0, color: '#fff3dc', crust: '#e9b872'},
    cheese: {name: '치즈빵', mass: 1.6, height: .7, damp: 1.2, slip: .7, wobble: .1, stick: 1.0, color: '#ffd45a', crust: '#e0a020'},
    berry:  {name: '딸기빵', mass: .8, height: 1.0, damp: .7, slip: 1.1, wobble: .6, stick: 1.0, color: '#ffc2cf', crust: '#e2587a'},
    honey:  {name: '꿀빵', mass: 1.1, height: .8, damp: 1.6, slip: .5, wobble: .15, stick: .6, color: '#ffcf7a', crust: '#c9862a'},
    apple:  {name: '사과빵', mass: 1.2, height: 1.1, damp: .9, slip: 1.5, wobble: .35, stick: 1.0, color: '#ffe0b0', crust: '#c94a3a'},
  };
  // Customer target rules: where the stick target sits for each drop, how
  // wide Perfect is, and what the customer asks for on arrival.
  const CUSTOMERS = [
    {name: '유키', rule: '가운데 표적', note: '표적이 늘 탑 한가운데예요.', order: ['milk', 'milk', 'berry', 'milk', 'cheese', 'milk', 'honey'],
      target: () => 0, perfect: .06},
    {name: '니콜', rule: '지그재그 표적', note: '표적이 왼쪽·오른쪽을 번갈아 가요. 기울기를 서로 상쇄해요.', order: ['cheese', 'milk', 'apple', 'milk', 'berry', 'honey', 'milk'],
      target: i => (i % 2 ? .12 : -.12), perfect: .06},
    {name: '메리', rule: '좁은 표적', note: 'Perfect 폭이 좁은 대신 Perfect 점수 1.5배.', order: ['berry', 'berry', 'milk', 'berry', 'honey', 'berry', 'milk'],
      target: () => 0, perfect: .035, perfectScore: 1.5},
    {name: '초롱', rule: '움직이는 표적', note: '표적이 탑 위를 천천히 미끄러져요.', order: ['honey', 'milk', 'honey', 'apple', 'milk', 'honey', 'cheese'],
      target: (i, t) => .15 * Math.sin(t * 1.3), perfect: .06},
    {name: '루나', rule: '무거운 가운데 표적', note: '무거운 빵뿐. 도착할 때 12° 안이면 보너스 300.', order: ['cheese', 'apple', 'cheese', 'apple', 'cheese', 'apple', 'cheese'],
      target: () => 0, perfect: .06, arriveTilt: 12 * DEG, arriveBonus: 300},
  ];
  // v2.0.1 · exactly three combinations: two neighbouring breads that go
  // together. A combo pays a bonus and settles the wobble (ω halves).
  const COMBOS = [
    {pair: ['milk', 'cheese'], name: '치즈 밀크', bonus: 150},
    {pair: ['milk', 'berry'], name: '딸기 우유', bonus: 150},
    {pair: ['honey', 'apple'], name: '꿀사과', bonus: 200},
  ];
  // v2.0.1 · four faces for the cat.
  const FACES = ['calm', 'tense', 'happy', 'cry'];
  // v2.0.1 · two juice moments, drawn by the page.
  const JUICE = ['perfectPop', 'arrivalCascade'];
  const JUDGE = {good: .2, lost: .42};
  const PHYS = {g: .78, damp: .85, kick: 1.1, bump: .17};
  const TITLE = '한 층만 더';
  // 5th delta · k·u_max table. k turns drag speed into torque, u_max caps
  // drag speed (screen widths per second). A taller tower answers the thumb
  // less and less, so each extra layer feels like a risk. Every row still
  // holds back the heaviest possible tower at 32 degrees (checked in check.mjs).
  const CONTROL = [
    {from: 3, to: 4, k: 7.5, uMax: 1.6},
    {from: 5, to: 6, k: 6.9, uMax: 1.5},
    {from: 7, to: 8, k: 6.3, uMax: 1.4},
    {from: 9, to: 10, k: 5.8, uMax: 1.3},
  ];
  function controlRow(s) {
    const n = s.layers.length;
    return CONTROL.find(r => n >= r.from && n <= r.to) || (n < 3 ? CONTROL[0] : CONTROL[CONTROL.length - 1]);
  }
  // 5th delta · ticks on the result card: one per walk leg with the 70 % mark,
  // and the tilt scale 0-32 degrees every 4 degrees with the red zone from 24.
  function resultTicks(r) {
    const legs = [];
    for (let i = 0; i <= RULES.legs; i++) legs.push({at: i / RULES.legs, label: i, reached: i / RULES.legs <= r.progress + 1e-9});
    const tilt = [];
    for (let d = 0; d <= 32; d += 4) tilt.push({at: d / 32, label: d, danger: d >= 24});
    return {legs, resume: RULES.resumeAt, progress: r.progress, tilt, tiltValue: Math.min(1, r.tilt / 32)};
  }

  function rng(seed) {
    return () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
  }

  function create(opts = {}) {
    const s = {
      customer: opts.customer ?? 0, seed: opts.seed ?? 7, rand: null,
      phase: 'catch', time: 0, phaseTime: 0,
      theta: 0, omega: 0, over: 0,
      layers: [], leg: 0, score: 0, streak: 0, bestStreak: 0, fever: 0, feverCount: 0,
      perfects: 0, goods: 0, misses: 0, judgments: [], saves: 0, edge: false, patience: 1, impatient: false,
      swing: 0, lit: 0, arriveAt: 0, result: null, checkpoint: null, resumed: false,
      events: [], combos: [], faceUntil: 0, faceHit: '', served: 0,
    };
    reset(s, opts.from);
    return s;
  }

  function reset(s, from) {
    s.rand = rng(s.seed + (s.customer + 1) * 101);
    s.phase = 'catch'; s.time = 0; s.phaseTime = 0;
    s.theta = RULES.startTilt; s.omega = 0; s.over = 0;
    s.layers = [];
    for (let i = 0; i < RULES.startLayers; i++) s.layers.push({kind: i === 1 ? 'cheese' : 'milk', offset: 0});
    s.leg = 0; s.score = 0; s.streak = 0; s.bestStreak = 0; s.fever = 0; s.feverCount = 0;
    s.perfects = 0; s.goods = 0; s.misses = 0; s.judgments = []; s.saves = 0; s.edge = false; s.patience = 1; s.impatient = false;
    s.swing = 0; s.lit = 0; s.arriveAt = 0; s.result = null; s.resumed = false; s.events = [];
    s.combos = []; s.faceUntil = 0; s.faceHit = '';
    if (from) {
      // Resume at the 70 % checkpoint: the breads already stuck stay, the
      // tower starts again at its starting tilt and the score is kept.
      s.layers = from.layers.map(l => ({...l}));
      s.leg = from.leg; s.score = from.score;
      s.perfects = from.perfects; s.goods = from.goods; s.misses = from.misses;
      s.resumed = true;
    }
    s.checkpoint = from ? {...from, layers: from.layers.map(l => ({...l}))} : null;
  }

  const customer = s => CUSTOMERS[s.customer % CUSTOMERS.length];
  const nextKind = s => customer(s).order[s.leg % customer(s).order.length];

  // First-minute delta 2 · the order slip: the customer's breads as slots that
  // fill in as each one is stuck (perfect / good / miss / lost), the slot being
  // swung now, and the slot after which the 70 % save happens.
  function orderSlots(s) {
    const c = customer(s), cp = Math.ceil(RULES.legs * RULES.resumeAt - 1e-9) - 1;
    const slots = [];
    for (let i = 0; i < RULES.legs; i++) {
      const j = s.judgments.find(x => x.leg === i);
      const state = j ? (j.lost ? 'lost' : j.judge) : i < s.leg ? 'done' : i === s.leg && s.phase === 'catch' ? 'now' : 'todo';
      slots.push({kind: c.order[i % c.order.length], state, checkpoint: i === cp});
    }
    return slots;
  }

  // 6th delta · preview: what comes next, so the player can plan one layer ahead.
  function preview(s) {
    const c = customer(s), legsLeft = RULES.legs - s.leg;
    const next = [];
    for (let i = 0; i < Math.min(3, legsLeft); i++) next.push(c.order[(s.leg + i) % c.order.length]);
    const top = s.layers[s.layers.length - 1].kind;
    const combo = next.length ? COMBOS.find(k => k.pair.includes(next[0]) && k.pair.includes(top) && next[0] !== top) : null;
    const cpLeg = Math.ceil(RULES.legs * RULES.resumeAt - 1e-9);
    const nextTarget = s.leg + 1 < RULES.legs ? c.target(s.leg + 1, s.time) : null;
    const nc = s.customer + 1 < CUSTOMERS.length ? CUSTOMERS[s.customer + 1] : null;
    return {
      next, combo: combo ? combo.name : null, comboBonus: combo ? combo.bonus : 0,
      checkpointIn: s.checkpoint ? 0 : Math.max(0, cpLeg - s.leg),
      nextTarget: nextTarget == null ? null : nextTarget < -.04 ? 'left' : nextTarget > .04 ? 'right' : 'center',
      legsLeft,
      nextCustomer: nc ? {name: nc.name, rule: nc.rule} : null,
    };
  }

  // 6th delta · mix. Synth sounds go through buses into a limiter. Levels are
  // dB at the bus. Big moments duck the steady layers so they read clearly.
  const MIX = {
    master: -3, limiter: {threshold: -6, ratio: 12, attack: .003, release: .12},
    buses: {
      fail: {db: -4, priority: 5},       // collapse, Miss, heartbeat
      reward: {db: -6, priority: 4},     // Perfect, combo, fever, delivered
      bulb: {db: -10, priority: 3},      // tree arrival chime
      ui: {db: -12, priority: 2},        // Good, restart, intro
      walk: {db: -22, priority: 1},      // footsteps in the snow
    },
    duck: {by: ['fail', 'reward'], targets: ['walk', 'ui', 'bulb'], db: -9, attack: .02, hold: .18, release: .25},
    voices: 6,
  };

  function stats(s) {
    let mass = 0, moment = 0, offset = 0, damp = 0, y = 0;
    for (const l of s.layers) {
      const m = MATERIALS[l.kind], h = .22 * m.height;
      mass += m.mass; moment += m.mass * (y + h / 2); offset += m.mass * l.offset * .25; damp += m.damp; y += h;
    }
    return {mass, height: Math.max(.3, moment / mass), offset: offset / mass, damp: damp / s.layers.length, top: y};
  }

  // Swinging bread position (fraction of bread width) and the stick target.
  function swingX(s) {
    const period = Math.max(1.05, 1.7 - s.leg * .08);
    return .45 * Math.sin(2 * Math.PI * s.swing / period);
  }
  function targetX(s) { return customer(s).target(s.leg, s.time); }
  const isFirstBread = s => s.customer === 0 && s.leg === 0 && !s.resumed;
  function perfectWindow(s) { return customer(s).perfect * (s.fever > 0 ? 1.6 : 1) * (isFirstBread(s) ? RULES.firstWindow : 1); }
  // Multiplier the next Perfect would score at (streak counts the Perfect itself).
  const streakMult = streak => 1 + RULES.streakStep * Math.min(RULES.streakCap, Math.max(0, streak - 1));

  // control: drag speed in screen widths per second, + to the right.
  function step(s, dt, control = 0) {
    s.events.length = 0;
    if (s.phase === 'result') return s;
    s.time += dt; s.phaseTime += dt;
    if (s.fever > 0) { s.fever = Math.max(0, s.fever - dt); if (!s.fever) s.events.push({type: 'feverEnd'}); }
    if (s.phase === 'arrive') {
      const lit = Math.min(RULES.bulbs, Math.floor(s.phaseTime / RULES.bulbInterval + 1e-9) + 1);
      while (s.lit < lit) { s.lit++; s.events.push({type: 'bulb', index: s.lit - 1, at: s.time}); }
      if (s.phaseTime >= RULES.bulbs * RULES.bulbInterval + .5) finish(s, true);
      return s;
    }
    const st = stats(s);
    const feverHold = s.fever > 0 ? 1.8 : 1;
    let walking = s.phase === 'walk';
    let noise = 0;
    if (walking) {
      const top = s.layers[s.layers.length - 1];
      noise = (s.rand() - .5) * MATERIALS[top.kind].wobble * 1.4;
      // A bump in the snow path twice a second.
      if (Math.floor((s.phaseTime - dt) / .5) !== Math.floor(s.phaseTime / .5)) {
        s.omega += (s.rand() < .5 ? -1 : 1) * PHYS.bump * (.6 + .4 * s.rand());
        s.events.push({type: 'step'});
      }
    }
    const row = controlRow(s);
    const u = Math.max(-row.uMax, Math.min(row.uMax, control));
    s.u = u;
    const alpha = PHYS.g * (Math.sin(s.theta) + st.offset) / st.height
      - PHYS.damp * st.damp * feverHold * s.omega
      - row.k * u * Math.cos(s.theta)
      + noise;
    s.omega += alpha * dt;
    s.theta += s.omega * dt;
    if (Math.abs(s.theta) > RULES.collapseAngle) {
      s.over += dt;
      if (s.over >= RULES.collapseHold - 1e-9) { finish(s, false); return s; }
    } else s.over = 0;
    const lean = Math.abs(s.theta);
    if (lean >= RULES.saveFrom) s.edge = true;
    else if (s.edge && lean <= RULES.saveTo) {
      s.edge = false; s.saves++;
      const bonus = RULES.saveBonus * (s.fever > 0 ? 2 : 1);
      s.score += bonus; s.events.push({type: 'save', bonus});
    }
    if (s.phase === 'catch') {
      s.swing += dt;
      if (s.phaseTime > RULES.patienceGrace) {
        s.patience = Math.max(0, s.patience - RULES.patienceDrain * dt);
        if (s.patience < .3 && !s.impatient) { s.impatient = true; s.events.push({type: 'impatient'}); }
      }
      if (s.phaseTime >= RULES.autoDrop) tap(s);
    } else if (walking && s.phaseTime >= RULES.walkSeconds - 1e-9) {
      s.leg++;
      if (s.leg >= RULES.legs) { s.phase = 'arrive'; s.phaseTime = 0; s.arriveAt = s.time; s.lit = 0; s.events.push({type: 'arrive'}); }
      else {
        s.phase = 'catch'; s.phaseTime = 0; s.swing = 0;
        if (!s.checkpoint && s.leg >= Math.ceil(RULES.legs * RULES.resumeAt - 1e-9)) {
          s.checkpoint = {leg: s.leg, layers: s.layers.map(l => ({...l})), score: s.score, perfects: s.perfects, goods: s.goods, misses: s.misses};
          s.events.push({type: 'checkpoint', leg: s.leg});
        }
      }
    }
    return s;
  }

  // Tap: drop the swinging bread (timing stick). Then 2 s of walking.
  function tap(s) {
    if (s.phase === 'result') return restart(s);
    if (s.phase !== 'catch') return null;
    const c = customer(s), kind = nextKind(s), m = MATERIALS[kind];
    const x = swingX(s), d = Math.abs(x - targetX(s));
    const win = perfectWindow(s);
    let judge = d <= win ? 'perfect' : d <= JUDGE.good ? 'good' : 'miss';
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
      if (s.streak >= RULES.feverAfter && s.fever === 0 && s.streak % RULES.feverAfter === 0) {
        s.fever = RULES.feverSeconds; s.feverCount++; s.events.push({type: 'fever'});
      }
    } else {
      if (judge === 'good') { s.goods++; s.score += 40 * mult; } else s.misses++;
      s.streak = 0;
    }
    s.bestStreak = Math.max(s.bestStreak, s.streak);
    const j = {leg: s.leg, judge, lost, offset: +(x - targetX(s)).toFixed(3), kind, combo: combo && combo.name};
    s.faceUntil = s.time + .8; s.faceHit = judge;
    s.judgments.push(j); s.events.push({type: 'judge', ...j});
    s.phase = 'walk'; s.phaseTime = 0;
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
    const progress = Math.min(1, s.leg / RULES.legs);
    const resume = !delivered && progress >= RULES.resumeAt && s.checkpoint;
    s.result = {delivered, score: s.score, bonus, tilt: +tilt.toFixed(1), progress: +progress.toFixed(2),
      perfects: s.perfects, goods: s.goods, misses: s.misses, bestStreak: s.bestStreak, fevers: s.feverCount, saves: s.saves, tip, patience: +s.patience.toFixed(2), height: s.layers.length,
      combos: s.combos.slice(),
      restartFrom: delivered ? (s.customer === CUSTOMERS.length - 1 ? 'day' : 'next') : resume ? 'checkpoint' : 'start'};
    if (delivered) s.served = Math.max(s.served, s.customer + 1);
    s.phase = 'result'; s.phaseTime = 0;
    s.events.push({type: delivered ? 'delivered' : 'collapse', result: s.result});
  }

  // One tap on the result card. Success: next customer. Collapse before 70 %:
  // the same customer from the start. Collapse at or after 70 %: the same
  // customer from the 70 % checkpoint.
  function restart(s) {
    const r = s.result;
    if (!r) return null;
    if (r.restartFrom === 'next') { s.customer++; reset(s); }
    else if (r.restartFrom === 'day') { s.customer = 0; s.served = 0; reset(s); }   // no endless mode: the day starts over
    else if (r.restartFrom === 'checkpoint') reset(s, s.checkpoint);
    else reset(s);
    s.events.push({type: 'restart', from: r.restartFrom});
    return {restart: r.restartFrom};
  }

  // The cat's face: crying on a collapse, happy on a Perfect, a combo, fever or
  // delivery, tense when the tilt passes 20° or the 32° clock runs, else calm.
  function face(s) {
    if (s.phase === 'result') return s.result.delivered ? 'happy' : 'cry';
    if (s.phase === 'arrive' || s.fever > 0) return 'happy';
    if (s.time < s.faceUntil && s.faceHit === 'perfect') return 'happy';
    if (s.over > 0 || Math.abs(s.theta) > 20 * DEG || (s.time < s.faceUntil && s.faceHit === 'miss')) return 'tense';
    return 'calm';
  }

  const api = {orderSlots, isFirstBread, streakMult, preview, MIX, TITLE, CONTROL, controlRow, resultTicks, COMBOS, FACES, JUICE, face, RULES, MATERIALS, CUSTOMERS, JUDGE, PHYS, DEG, create, step, tap, restart, stats, swingX, targetX, perfectWindow, customer, nextKind};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BreadTower = api;
})(this);
