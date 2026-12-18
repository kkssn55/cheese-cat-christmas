// Local, read-only checks for the trusted game source next to this file.
// Use the shipped recipes and functions. No browser, dependency or network.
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
  section('const OVEN=6', 'const SAVE='),
  section('const limit=(v,min,max)', 'const keys=new Set()'),
  section('const names=[', 'const icons='),
  section('const recipes=[', 'const poses='),
  section('const stampCost=2', 'function orderLabel('),
  section('function getRecipe(', 'function distance('),
  section('function freshOven(', 'function useBowl('),
  'const profile={oven:freshOven(), post:cleanPost(null,1), deliveries:1};',
  'return {profile, recipes, ovenPlan, cleanOven, cleanPost, letter, postNeed,',
  '  orderCount, postGoal, matchOrders, finishLetters};'
].join('\n'))();

const { profile, recipes, ovenPlan, cleanOven, cleanPost, letter, postNeed,
  orderCount, postGoal, matchOrders, finishLetters } = app;
const ingredients = [0, 1, 2, 3, 4];
const stock = [9, 9, 9, 9, 9, 1];
const menu = [null, ...recipes];
const byKey = new Map(recipes.map(r => [r.key, r]));
assert.equal(byKey.size, 55);

// Model each slot independently. Without butter a secret combination
// returns one item. Rescuing a failed loaf still consumes all three items.
function expected(recipe, butter) {
  if (!recipe) return { parts: [], cost: stock.map(() => 0) };
  const kind = recipe.code[0];
  const refund = kind === 'H' && !butter;
  const rescue = kind === 'F' && butter;
  const item = refund || rescue ? byKey.get(recipe.key.slice(0, 2)) : recipe;
  const key = refund ? item.key : recipe.key;
  const cost = ingredients.map(i => key.split(String(i)).length - 1);
  cost.push(Number(butter));
  const stars = item.code[0] === 'F' ? 0 : item.code[0] === 'H' ? 5 : butter ? 3 : 1;
  return { parts: Array.from(recipe.key, Number), cost, code: item.code, stars };
}

const outcomes = menu.map(r => [expected(r, false), expected(r, true)]);
profile.bag = stock.slice();
profile.post.amounts = [1, 1, 1];
let batches = 0;
for (const a of outcomes) for (const b of outcomes) for (const c of outcomes) {
  for (const special of [-1, 0, 1, 2]) {
    const chosen = [a, b, c].map((pair, i) => pair[Number(special === i)]);
    const bowls = chosen.map(({ parts }, i) => ({ parts, butter: special === i }));
    const { orders, main, cost } = ovenPlan({ index: 0, bowls });
    let best = null;
    let used = 0;
    for (const [slot, item] of chosen.entries()) {
      if (!item.code) continue;
      const actual = orders[used++];
      assert.equal(actual.slot, slot);
      assert.equal(actual.recipe.code, item.code);
      assert.equal(actual.reward, item.stars);
      if (best === null || item.stars > chosen[best].stars) best = slot;
    }
    assert.equal(orders.length, used);
    assert.equal(main?.slot ?? null, best);
    for (const i of cost.keys()) {
      assert.equal(cost[i], chosen[0].cost[i] + chosen[1].cost[i] + chosen[2].cost[i]);
    }
    batches++;
  }
}
assert.equal(batches, 56 ** 3 * 4);
console.log('PASS · 세 칸과 버터 위치, 결과와 재료 차감', batches);

// Expand the request counts to individual tickets. Try all six ways to
// pair the physical loaves and tickets, awarding zero for mismatched pairs.
const permutations = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]];
const visitors = new Set();
let checks = 0;
let trips = 0;
for (let day = 0; day < 10; day++) {
  profile.deliveries = day + 1;
  for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3 - a; b++) for (let c = 0; c <= 3 - a - b; c++) {
    const amounts = [a, b, c];
    const reset = () => {
      profile.post = cleanPost({ amounts, count: day, stamps: day * 2, guided: true }, day + 1);
    };
    reset();
    const guests = [letter(0), letter(1), letter(2)];
    for (const guest of guests) visitors.add(guest.name);
    const tickets = amounts.flatMap((n, id) => Array(n).fill(id));
    const want = tickets.map(id => byKey.get(guests[id].parts.slice().sort().join('')));
    assert.equal(orderCount(), tickets.length);
    assert.deepEqual(postNeed(), ingredients.map(i => tickets.filter(id => guests[id].parts.includes(i)).length));
    assert.equal(postGoal(), tickets.length ? 6 : -1);
    profile.bag = stock.map(() => 0);
    if (tickets.length) assert.equal(postGoal(), guests[tickets[0]].parts[0]);
    profile.bag = stock.slice();

    const value = (loaf, id) => {
      if (!loaf || loaf.code[0] === 'F') return 0;
      if (!guests[id].parts.every(i => loaf.key.includes(i))) return 0;
      return id === 0 ? 1 : 3;
    };
    for (let i = 0; i < menu.length; i++) {
      reset();
      const loaves = [menu[i], want[2] || menu[(2*i+3)%56], want[1] || menu[(5*i+11)%56]].filter(Boolean);
      const pay = Math.max(...permutations.map(perm =>
        tickets.reduce((n, id, k) => n + value(loaves[perm[k]], id), 0)));
      const result = matchOrders(loaves);
      const left = amounts.slice();
      assert.equal(result.pay, pay);
      result.slots.forEach((id, k) => {
        if (id < 0) return;
        assert(value(loaves[k], id) > 0);
        assert(--left[id] >= 0);
      });
      assert.deepEqual(result.left, left);
      assert.equal(finishLetters(loaves), pay);
      assert.deepEqual(profile.post.amounts, left);
      assert.equal(profile.post.count, day + tickets.length - orderCount());
      assert.equal(profile.post.stamps, day * 2 + pay);
      assert.notEqual(profile.post.days[1], profile.post.days[2]);
      checks++;
    }
    for (const order of permutations) {
      reset();
      const loaves = order.map(n => want[n]).filter(Boolean);
      assert.equal(finishLetters(loaves), a + 3*(b+c));
      assert.equal(orderCount(), 0);
      assert.equal(finishLetters(loaves), 0);
      trips++;
    }
  }
}
assert.equal(visitors.size, 15);
console.log('PASS · 이웃', visitors.size, '명, 주문 배정', checks, '회, 전량 배달과 중복 정산 방지', trips, '회');

// Legacy requests, malformed saves, and one butter shared across the batch.
for (let count = 0; count < 100; count++) for (const slot of [-1, 0, 1]) {
  const old = { count, slot, stamps: count * 3, last: count ? 1 : -1, guided: true };
  const post = cleanPost(old, count + 1);
  assert.deepEqual(post.amounts, [Number(slot === 0), Number(slot === 1), 0]);
  assert.equal(post.days[0], count % 5);
  assert.equal(post.days[1], count % 10);
  assert.equal(post.replies.length, count ? 1 : 0);
  assert.equal(post.stamps, old.stamps);
  assert.deepEqual(cleanPost(post, count + 1), post);
}
for (const amounts of [[9,2,2], [-1,5,0], [0,1,1,1,1], ['3',1,Infinity], [3.9,3,-1], [{},3,3]]) {
  const post = cleanPost({ amounts, days: [0,12,12], stamps: 999, count: 5 }, 4);
  assert(post.amounts.every(n => Number.isInteger(n) && n >= 0));
  assert(post.amounts.reduce((x, y) => x + y) <= 3);
  assert.equal(post.stamps, 9);
  assert.notEqual(post.days[1], post.days[2]);
}
const broken = { index: 4, bowls: [[3,3,3], [1,1,4], [5,6,7,8]].map(parts => ({ parts, butter: true })) };
assert.equal(ovenPlan(broken), null);
const saved = cleanOven(broken, profile);
assert.equal(saved.bowls.filter(b => b.butter).length, 1);
assert.equal(saved.bowls[2].parts.length, 0);
profile.bag = [1,1,1,1,1,0];
assert.equal(ovenPlan(saved), null);
assert.equal(ovenPlan(cleanOven(saved, profile)).orders.length, 0);
console.log('PASS · 이전 주문 300개와 잘못된 저장값 복구');
