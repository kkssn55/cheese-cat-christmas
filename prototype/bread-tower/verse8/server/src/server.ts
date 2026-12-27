// The ranking of One More Layer: one entry per player, their best climb.
// Height decides first, points second. A signed-in player is $sender.account, never an argument.
// A guest gets a new account on every visit, so a guest is the random key their device keeps;
// otherwise one guest would fill the list. Neither ever leaves the server: the list only says
// which row is the caller's own.
const LIST = 'climbs', TOP = 50, NAMES = 16 * 16 * 99, MAX_LAYERS = 200;
const worth = (layers: number, score: number): number => layers * 1e7 + score;
const isWhole = (v: any, min: number, max: number): boolean => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
// About twice what a perfect climb of that height gives. Points above it are cut, so a typed-in number cannot win a tie for good.
const mostPoints = (layers: number): number => 20000 + layers * 1500 + layers * layers * 400;

const isKey = (k: any): boolean => typeof k === 'string' && /^[a-z0-9]{16,40}$/.test(k);
const who = (key: any): string => $sender.isGuest && isKey(key) ? 'guest-' + key : $sender.account;

async function mine(id: string): Promise<any> {
  const [entry] = await $global.getCollectionItems(LIST, { filters: [{ field: 'account', operator: '==', value: id }] });
  return entry ?? null;
}

async function show(id: string, own: any): Promise<any> {
  const [top, total, higher] = await Promise.all([
    $global.getCollectionItems(LIST, { orderBy: [{ field: 'sort', direction: 'desc' }], limit: TOP }),
    $global.countCollectionItems(LIST),
    own ? $global.countCollectionItems(LIST, { filters: [{ field: 'sort', operator: '>', value: own.sort }] }) : 0,
  ]);
  let rank = 0, last = -1;
  const rows = top.map((e: any, i: number) => { if (e.sort !== last) { rank = i + 1; last = e.sort; } return { rank, name: e.name, layers: e.layers, score: e.score, me: e.account === id }; });
  const row = rows.find((e: any) => e.me);
  return { top: rows, me: own ? { rank: row ? row.rank : higher + 1, name: own.name, layers: own.layers, score: own.score } : null, total: Math.max(total, rows.length) };
}

export class Server {
  /** The top of the list, the caller's own place and how many players there are. */
  async board(key?: string): Promise<any> { const id = who(key); return show(id, await mine(id)); }

  /** A climb. Kept only if it beats the caller's best; a new name is taken either way. */
  async climb(layers: number, score: number, name: number, key?: string): Promise<any> {
    if (!isWhole(layers, 4, MAX_LAYERS) || !isWhole(score, 0, 9999999) || !isWhole(name, 0, NAMES - 1)) throw new Error('Not a climb.');
    score = Math.min(score, mostPoints(layers));
    const id = who(key);
    const own = await $lock(`climb:${id}`, async () => {
      const was = await mine(id), sort = worth(layers, score), better = !was || sort > was.sort;
      if (!better && was.name === name) return was;
      const next = better ? { account: id, name, layers, score, sort, at: Date.now() } : { account: id, name, layers: was.layers, score: was.score, sort: was.sort, at: was.at };
      await $global.addCollectionItem(LIST, next, { id });
      return next;
    });
    // Somebody who played as a guest and then signed in keeps one row, not two.
    if (id === $sender.account && isKey(key)) { try { await $global.deleteCollectionItem(LIST, 'guest-' + key); } catch { /* there was none */ } }
    return show(id, own);
  }
}
