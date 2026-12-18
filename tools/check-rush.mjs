// Local, read-only checks for the waiting line, patience, combo and tips.
// Uses the shipped recipes and module with small stand-ins for the page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
function section(from, to) {
  const start = source.indexOf(from);
  const end = source.indexOf(to, start);
  assert(start >= 0 && end > start, 'Missing source section ' + from);
  return source.slice(start, end);
}
const app = Function([
  '"use strict";',
  section('const limit=(v,min,max)', 'const keys=new Set()'),
  section('const names=[', 'const X=19.8'),
  section('const recipes=[', 'const poses='),
  section('const visitors=[', '];') + '];',
  'const TREE=7,OVEN=6;',
  'let mode="walk",modal="",clock=0,profile=null;const notices=[],said=[],sounds=[];',
  'const say=m=>said.push(m),cue=n=>sounds.push(n),save=()=>{},$=id=>id==="picked"?{}:null,document={hidden:false};',
  section('const rush=(()=>{', 'function fresh() {'),
  'return {rush,recipes,visitors,said,sounds,notices,set modal(v){modal=v;},get profile(){return profile;},set profile(v){profile=v;}};'
].join('\n'))();
const { rush, recipes } = app;
const byKey = new Map(recipes.map(r => [r.key, r]));
const make = (raw = null, extra = {}) => {
  const s = { deliveries: 0, visited: 1, stars: 0, ...extra };
  rush.clean(s, raw); rush.reset(); app.profile = s; return s;
};

// Instant entry: a brand-new save starts with one milk customer.
for (let seed = 1; seed < 200; seed++) {
  const s = make({ seed });
  assert.equal(s.rush.queue.length, 1);
  assert.deepEqual(s.rush.queue[0].wish, [0]);
}
// The tutorial customer never leaves before the first delivery.
let s = make({ seed: 7 });
for (let i = 0; i < 600; i++) rush.update(1);
assert.equal(s.rush.queue[0].guest >= 0, true);
assert(s.rush.queue[0].left >= s.rush.queue[0].total * .3 - 1e-9);
assert.equal(s.rush.missed, 0);
// Menus and hidden pages stop the clock.
s = make({ seed: 9 }, { deliveries: 1 });
const before = s.rush.queue[0].left;
app.modal = 'oven'; rush.update(30); app.modal = '';
assert.equal(s.rush.queue[0].left, before);
console.log('PASS · 첫 손님은 우유 빵, 첫 배달 전에는 떠나지 않음, 메뉴에서 시간 정지');

// Serving: front first, one loaf per guest, combo and tips.
s = make({ seed: 3 }, { deliveries: 1, visited: 31 });
s.rush.queue = [{ guest: 0, wish: [0], left: 80, total: 80 }, { guest: 1, wish: [1, 2], left: 10, total: 100 }];
s.rush.fresh = true;
const milk = byKey.get('0'), cheeseBerry = byKey.get('12'), dud = byKey.get('000');
const res = rush.serve([dud, cheeseBerry, milk]);
assert.equal(res.served.length, 2);
assert.deepEqual(res.served.map(x => x.guest), [1, 0]);
// cheese+berry: base 1 + pair 1 + fresh 1 = 3 (slow, combo 1); milk: 1 + quick 1 + fresh 1 = 3 (combo 2)
assert.deepEqual(res.served.map(x => x.tip), [3, 3]);
assert.equal(s.stars, 6);
assert.equal(s.rush.combo, 2);
assert.equal(s.rush.fresh, false);
assert.equal(rush.serve([milk]), null, 'nobody left to serve');
assert.equal(s.rush.combo, 2, 'an unmatched loaf does not break the combo');
// Combo bonus from the third serve.
s.rush.queue = [{ guest: 2, wish: [0], left: 10, total: 80 }];
assert.equal(rush.serve([milk]).served[0].tip, 2);
assert.equal(s.rush.combo, 3);
// Running out of patience breaks the combo and removes the guest.
s.rush.queue = [{ guest: 4, wish: [3], left: 2, total: 80 }];
s.rush.served = 9; s.rush.next = 99;
rush.update(3);
assert.equal(s.rush.combo, 0);
assert.equal(s.rush.missed, 1);
assert(app.sounds.includes(10));
console.log('PASS · 앞 손님부터 한 빵에 한 명, 팁 계산, 콤보 증가와 끊김');

// The line grows with served guests, and arrivals respect capacity.
for (const [served, cap] of [[0, 1], [2, 1], [3, 2], [6, 3], [9, 4], [50, 4]]) assert.equal(rush.capacity(served), cap);
s = make({ seed: 11 }, { deliveries: 3, visited: 31 });
s.rush.served = 12; s.rush.queue = [];
for (let i = 0; i < 120; i++) rush.update(.5);
assert.equal(s.rush.queue.length, 4);
assert.equal(new Set(s.rush.queue.map(q => q.guest)).size, 4);
for (const q of s.rush.queue) assert(q.wish.every(i => i >= 0 && i < 5));
assert.deepEqual([0, 3, 8, 14, 30].map(rush.tier), [0, 1, 2, 3, 3]);
console.log('PASS · 손님 줄 1→4명, 오븐 단계 0→3');

// Every wish can be baked from one to three ingredients.
for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
  const wish = a === b ? [a] : [a, b].sort();
  assert(recipes.some(r => rush.fits({ wish }, r)), 'no recipe for ' + wish);
}
// Malformed saves.
for (const raw of [null, 5, { queue: 'x', served: -3, combo: 99 }, { served: 4, combo: 9, best: 2, queue: [
  { guest: 2, wish: [9] }, { guest: 2, wish: [1], left: 500, total: 60 }, { guest: 2, wish: [1] }, { guest: 99, wish: [1] },
  { guest: 3, wish: [1, 1, 2] }, { guest: 5, wish: [4, 1], left: -2 }] }]) {
  const t = make(raw, { deliveries: 2 });
  const r = t.rush;
  assert(r.combo <= r.served && r.best >= r.combo);
  assert(r.queue.length <= 4 && new Set(r.queue.map(q => q.guest)).size === r.queue.length);
  for (const q of r.queue) assert(q.left >= 0 && q.left <= q.total && q.wish.length <= 2);
}
const fixed = make({ served: 4, queue: [{ guest: 2, wish: [1], left: 500, total: 60 }, { guest: 5, wish: [4, 1], left: -2 }] }).rush;
assert.deepEqual(fixed.queue.map(q => [q.guest, q.wish, q.left]), [[2, [1], 60], [5, [1, 4], 0]]);
console.log('PASS · 모든 주문은 구울 수 있음, 잘못된 저장값 복구');
