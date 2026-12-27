// The ranking of One More Layer: one entry per player, their best climb.
// Height decides first, points second. The caller is always $sender.account, never an argument,
// and no account ever leaves the server: the list only says which row is the caller's own.
const LIST = 'climbs', TOP = 50, NAMES = 16 * 16 * 99, MAX_LAYERS = 200;
const worth = (layers: number, score: number): number => layers * 1e7 + score;
const isWhole = (v: any, min: number, max: number): boolean => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
// About twice what a perfect climb of that height gives. Points above it are cut, so a typed-in number cannot win a tie for good.
const mostPoints = (layers: number): number => 20000 + layers * 1500 + layers * layers * 400;

async function mine(): Promise<any> {
  const [entry] = await $global.getCollectionItems(LIST, { filters: [{ field: 'account', operator: '==', value: $sender.account }] });
  return entry ?? null;
}

async function show(own: any): Promise<any> {
  const [top, total, higher] = await Promise.all([
    $global.getCollectionItems(LIST, { orderBy: [{ field: 'sort', direction: 'desc' }], limit: TOP }),
    $global.countCollectionItems(LIST),
    own ? $global.countCollectionItems(LIST, { filters: [{ field: 'sort', operator: '>', value: own.sort }] }) : 0,
  ]);
  let rank = 0, last = -1;
  const rows = top.map((e: any, i: number) => { if (e.sort !== last) { rank = i + 1; last = e.sort; } return { rank, name: e.name, layers: e.layers, score: e.score, me: e.account === $sender.account }; });
  const row = rows.find((e: any) => e.me);
  return { top: rows, me: own ? { rank: row ? row.rank : higher + 1, layers: own.layers, score: own.score } : null, total: Math.max(total, rows.length) };
}

export class Server {
  /** The top of the list, the caller's own place and how many players there are. */
  async board(): Promise<any> { return show(await mine()); }

  /** A climb. Kept only if it beats the caller's best; a new name is taken either way. */
  async climb(layers: number, score: number, name: number): Promise<any> {
    if (!isWhole(layers, 4, MAX_LAYERS) || !isWhole(score, 0, 9999999) || !isWhole(name, 0, NAMES - 1)) throw new Error('Not a climb.');
    score = Math.min(score, mostPoints(layers));
    const own = await $lock(`climb:${$sender.account}`, async () => {
      const was = await mine(), sort = worth(layers, score), better = !was || sort > was.sort;
      if (!better && was.name === name) return was;
      const next = better ? { account: $sender.account, name, layers, score, sort, at: Date.now() } : { account: was.account, name, layers: was.layers, score: was.score, sort: was.sort, at: was.at };
      await $global.addCollectionItem(LIST, next, { id: $sender.account });
      return next;
    });
    return show(own);
  }
}
