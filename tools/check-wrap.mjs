// Local, read-only checks for the gift-set wrapping workshop.
// Uses the shipped recipes and module. No browser, dependency or network.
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
  section('const recipes=[', 'const poses='),
  section('const visitors=[', '];') + '];',
  'let profile={stars:0,carry:null,wrap:null};',
  section('const giftWrap=(()=>{', 'function fresh() {'),
  'return {giftWrap, recipes, visitors, get profile(){return profile;}, set profile(v){profile=v;}};'
].join('\n'))();

const { giftWrap, recipes, visitors } = app;
const { clean, match, fits, settle, fans, choices } = giftWrap;
assert.equal(fans.length, 9);
assert.equal(visitors.length, 9);
const bakeable = recipes.filter(r => r.code[0] !== 'F');
const picks = [];
for (let box = 0; box < 3; box++) for (let paper = 0; paper < 3; paper++)
  for (let ribbon = 0; ribbon < 3; ribbon++) for (let tag = 0; tag < 3; tag++) picks.push({ box, paper, ribbon, tag });
assert.equal(picks.length, 81);

// Every wrapping finds a guest for every box size, with or without hints and stickers.
const parcels = [[bakeable[0]], [bakeable[0], bakeable[0]], [bakeable[0], bakeable[0], bakeable[0]],
  [bakeable[0], bakeable[1], bakeable[2]], [bakeable[44], bakeable[3]]];
let checks = 0;
for (const pick of picks) for (const loaves of parcels) for (let earned = 0; earned < 512; earned += 37)
  for (let aim = -1; aim < 9; aim++) for (const last of ['', 'box', 'paper', 'ribbon', 'tag']) {
    const g = match(pick, loaves, aim, earned, last);
    assert(g >= 0 && fits(g, pick, loaves), 'no guest for ' + JSON.stringify(pick));
    const fresh = fans.map((_, i) => i).filter(i => fits(i, pick, loaves) && !(earned & (1 << i)));
    if (aim >= 0 && fresh.includes(aim)) assert.equal(g, aim);
    else if (fresh.length) assert(fresh.includes(g), 'a guest with a sticker comes first');
    checks++;
  }
console.log('PASS · 포장 81가지와 상자 크기, 힌트, 스티커 상태별 손님', checks, '회');

// Pair wishes: Mary needs three different loaves, Nicole three loaves and the first card.
const check = { box: 1, paper: 0, ribbon: 0, tag: 0 };
assert.equal(match(check, parcels[3]), 6);
assert.notEqual(match(check, parcels[2]), 6);
assert.equal(match({ box: 2, paper: 1, ribbon: 2, tag: 0 }, parcels[2]), 8);
assert.notEqual(match({ box: 2, paper: 1, ribbon: 2, tag: 1 }, parcels[2]), 8);
assert.equal(match({ box: 0, paper: 0, ribbon: 1, tag: 1 }, parcels[0]), 7);

// Every guest can be reached, and each sticker pays one star only once.
app.profile = { stars: 0, carry: { code: 'B01' }, wrap: clean({ carry: true }, null) };
const routes = [
  [{ box: 1, paper: 1, ribbon: 2, tag: 1 }, parcels[0], 'ribbon'],
  [{ box: 1, paper: 1, ribbon: 0, tag: 1 }, parcels[0], 'box'],
  [{ box: 2, paper: 1, ribbon: 0, tag: 1 }, parcels[0], 'ribbon'],
  [{ box: 2, paper: 1, ribbon: 2, tag: 1 }, parcels[0], 'box'],
  [{ box: 2, paper: 2, ribbon: 2, tag: 1 }, parcels[0], 'paper'],
  [{ box: 2, paper: 1, ribbon: 2, tag: 1 }, parcels[0], 'paper'],
  [{ box: 2, paper: 0, ribbon: 2, tag: 1 }, parcels[3], 'paper'],
  [{ box: 0, paper: 0, ribbon: 1, tag: 1 }, parcels[0], 'ribbon'],
  [{ box: 0, paper: 0, ribbon: 1, tag: 0 }, parcels[2], 'tag']
];
const seen = new Set();
for (let round = 0; round < 2; round++) for (const [pick, loaves, last] of routes) {
  const w = app.profile.wrap;
  Object.assign(w, { pick: { ...pick }, last, sealed: true });
  const before = app.profile.stars;
  const r = settle(loaves);
  assert(r && fits(r.guest, pick, loaves));
  assert.equal(app.profile.stars - before, r.first ? 1 : 0);
  assert.equal(r.first, !seen.has(r.guest));
  seen.add(r.guest);
  assert.equal(w.sealed, false);
  assert.equal(settle(loaves), null, 'an unsealed box settles nothing');
}
assert.equal(seen.size, 9);
assert.equal(app.profile.stars, 9);
assert.equal(app.profile.wrap.album.length, 9);
assert.equal(app.profile.wrap.count, 18);
assert.deepEqual(clean({ carry: true }, JSON.parse(JSON.stringify(app.profile.wrap))), app.profile.wrap);
console.log('PASS · 아홉 손님 모두 방문, 스티커 별 9개, 앨범 9장과 저장 복원');

// Malformed saves.
const junk = [null, 7, 'x', { pick: { box: 9, paper: -1, ribbon: '1', tag: 2.5 }, earned: 4096 | 3, aim: 1, sealed: true,
  album: [{ no: 3, guest: 2, codes: ['F01'] }, { no: 2, guest: 12, codes: ['B01'] }, { no: 1, guest: 4, codes: ['B01', 'X'] },
    { no: 5, guest: 4, codes: ['B01', 'B02'], pick: { box: 2 } }, { no: 5, guest: 1, codes: ['B03'] }], count: -4, last: 'oven' }];
for (const raw of junk) for (const carry of [null, { code: 'B01' }]) {
  const w = clean({ carry }, raw);
  for (const f of Object.keys(choices)) assert([0, 1, 2].includes(w.pick[f]));
  assert(w.earned >= 0 && w.earned < 512);
  assert(w.aim === -1 || !(w.earned & (1 << w.aim)));
  assert.equal(w.sealed, !!carry && raw?.sealed === true);
  assert(w.album.every(a => a.guest >= 0 && a.guest < 9 && a.codes.every(c => recipes.some(r => r.code === c && c[0] !== 'F'))));
  assert(w.count >= (w.album[0]?.no || 0));
  assert(w.last === '');
}
const fixed = clean({ carry: null }, junk[3]);
assert.equal(fixed.earned, 3);
assert.equal(fixed.aim, -1);
assert.deepEqual(fixed.album.map(a => a.no), [5]);
assert.equal(fixed.count, 5);
console.log('PASS · 잘못된 포장 저장값 복구');
