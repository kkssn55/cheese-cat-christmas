// 한 층만 더 · best climbs and the ranking between players. No drawing, no sound.
// A climb is worth its height first and its points second. Without a server the game keeps this
// device's own best climbs. When a page brings a server (the Verse8 edition's rank-link.js calls
// OneMoreLayerRank.link), the best climb is sent there and the shared list comes back.
// Names are made from a number, so nobody types one: no rude words, no real names, both languages.
(function (root) {
  'use strict';
  const NAMES = {
    en: [['Sleepy', 'Toasty', 'Fluffy', 'Buttery', 'Cozy', 'Snowy', 'Jolly', 'Merry', 'Crispy', 'Golden', 'Brave', 'Lucky', 'Tiny', 'Busy', 'Sweet', 'Happy'], ['Bagel', 'Scone', 'Muffin', 'Pretzel', 'Brioche', 'Cookie', 'Bun', 'Toast', 'Waffle', 'Donut', 'Tart', 'Roll', 'Loaf', 'Pie', 'Crepe', 'Cake']],
    ko: [['졸린', '따끈한', '폭신한', '고소한', '포근한', '눈꽃', '신난', '즐거운', '바삭한', '황금', '용감한', '행운의', '꼬마', '든든한', '달콤한', '행복한'], ['베이글', '스콘', '머핀', '프레첼', '브리오슈', '쿠키', '단팥빵', '토스트', '와플', '도넛', '타르트', '롤빵', '식빵', '파이', '크레페', '케이크']],
  };
  const NAME_COUNT = 16 * 16 * 99, KEEP = 8, MAX_LAYERS = 200, MAX_SCORE = 9999999;
  const nameOf = (n, lang) => { const [a, b] = NAMES[lang] || NAMES.en; return `${a[n % 16]} ${b[Math.floor(n / 16) % 16]} ${Math.floor(n / 256) + 1}`; };
  const faceOf = n => (n * 7 + Math.floor(n / 16)) % 6;
  const value = c => c ? c.layers * 1e7 + c.score : -1;                    // one number to sort by
  const whole = (v, max) => Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0;
  const RUNS = 'oneMoreLayer.runs', NAME = 'oneMoreLayer.name', SENT = 'oneMoreLayer.sent', KEY = 'oneMoreLayer.guest', BEST = 'hanCheungManDeo.bestLayers';

  function create({get, set, random = Math.random, wait = (f, ms) => setTimeout(f, ms), limit = 9000}) {
    const r = {state: 'solo', example: false, top: [], me: null, total: 0, before: null, busy: false};
    try { r.runs = JSON.parse(get(RUNS) || '[]').map(c => ({layers: whole(c.layers, MAX_LAYERS), score: whole(c.score, MAX_SCORE)})).filter(c => c.layers > 0).sort((a, b) => value(b) - value(a)).slice(0, KEEP); } catch { r.runs = []; }
    const old = whole(get(BEST), MAX_LAYERS); if (old > 0 && !(r.runs[0] && r.runs[0].layers >= old)) { r.runs.unshift({layers: old, score: 0}); r.runs.length = Math.min(r.runs.length, KEEP); }
    const n = parseInt(get(NAME), 10); r.name = n >= 0 && n < NAME_COUNT ? n : Math.floor(random() * NAME_COUNT); set(NAME, String(r.name));
    const keep = () => { set(RUNS, JSON.stringify(r.runs)); set(BEST, String(r.best().layers)); };
    r.best = () => r.runs[0] || {layers: 0, score: 0};
    let key = get(KEY) || ''; if (!/^[a-z0-9]{16,40}$/.test(key)) { key = Array.from({length: 24}, () => Math.floor(random() * 36).toString(36)).join(''); set(KEY, key); }      // who a guest is, told to the server only
    let link = null, tries = 0, waiting = false;

    // ---- talking to the server
    const timed = p => new Promise((ok, no) => { wait(() => no(new Error('timeout')), limit); Promise.resolve(p).then(ok, no); });
    const take = b => { if (!b || !Array.isArray(b.top)) throw new Error('bad answer');
      r.top = b.top.map(e => ({rank: whole(e.rank, 1e9), name: whole(e.name, NAME_COUNT - 1), layers: whole(e.layers, MAX_LAYERS), score: whole(e.score, MAX_SCORE), me: !!e.me}));
      r.me = b.me ? {rank: whole(b.me.rank, 1e9), layers: whole(b.me.layers, MAX_LAYERS), score: whole(b.me.score, MAX_SCORE)} : null; r.total = Math.max(whole(b.total, 1e9), r.top.length); r.state = 'on'; tries = 0;
      if (r.me && value(r.me) > value(r.best())) { r.runs = [{layers: r.me.layers, score: r.me.score}, ...r.runs].slice(0, KEEP); r.name = whole(b.me.name, NAME_COUNT - 1); keep(); set(NAME, String(r.name)); set(SENT, `${value(r.best())}:${r.name}`); } };      // the same player on another device
    r.sync = async () => {      // sends the best climb if the server has not seen it, and reads the list
      if (!link || r.busy) return; r.busy = true; if (r.state !== 'on') r.state = 'joining';
      const b = r.best(), mark = `${value(b)}:${r.name}`, from = r.me && r.me.rank;
      try { const send = b.layers > 3 && get(SENT) !== mark; const climb = () => link.call('climb', [b.layers, b.score, r.name, key]).then(v => { set(SENT, mark); return v; });
        take(await timed(send ? climb() : link.call('board', [key]))); if (!send && !r.me && b.layers > 3) take(await timed(climb()));      // a new account here (just signed in, or a new list)
        if (from && r.me && r.me.rank < from) r.before = from; }
      catch { r.state = 'off'; if (tries++ < 5 && !waiting) { waiting = true; wait(() => { waiting = false; r.sync(); }, 4000 * tries); } }
      r.busy = false; if (r.state === 'on' && `${value(r.best())}:${r.name}` !== mark) return r.sync();      // something new came in while this was on its way
    };
    r.link = l => { link = l; r.example = !!l.example; tries = 0; return r.sync(); };
    r.linked = () => !!link;

    // ---- this device's climbs
    r.add = (layers, score) => { const c = {layers: whole(layers, MAX_LAYERS), score: whole(score, MAX_SCORE)}, was = r.best(); r.before = null; if (c.layers < 4) return {isNew: false, was};
      r.runs = [...r.runs, c].sort((a, b) => value(b) - value(a)).slice(0, KEEP); keep(); if (link) r.sync(); return {isNew: c.layers > was.layers, was}; };
    r.rename = () => { const was = r.name; while (r.name === was) r.name = Math.floor(random() * NAME_COUNT); set(NAME, String(r.name)); const mine = r.top.find(e => e.me); if (mine) mine.name = r.name; if (link) r.sync(); return r.name; };

    // ---- who is next
    const others = () => r.state === 'on' ? r.top.filter(e => !e.me) : [];
    // The place height h is sure to earn, even against a tie. Null when the list is cut off above h.
    r.rankAt = h => { const o = others(); return o.length && (r.total <= r.top.length || h > r.top[r.top.length - 1].layers) ? 1 + o.filter(e => e.layers >= h).length : null; };
    // From height h: how many more layers to a new record of one's own, or else to pass the next player up.
    r.chase = h => { const b = r.best().layers; if (h <= b) return {self: true, more: b + 1 - h, layers: b};
      const up = others().filter(e => e.layers >= h).sort((a, c) => a.layers - c.layers)[0]; if (!up) return others().length ? {first: true} : null; return {more: up.layers + 1 - h, layers: up.layers, name: up.name, rank: r.rankAt(up.layers + 1)}; };
    // From one's own best: the fewest layers that earn a better place. A tie broken by points can make that a single layer.
    r.next = () => { const b = r.best().layers, one = r.rankAt(b + 1); if (!r.me || r.state !== 'on') return null; if (one && one < r.me.rank) return {more: 1, rank: one}; const c = r.chase(b + 1); return c && c.rank ? {...c, more: c.more + 1} : c; };
    return r;
  }
  const api = {create, nameOf, faceOf, value, NAMES, NAME_COUNT, MAX_LAYERS, MAX_SCORE};
  if (typeof module === 'object' && module.exports) module.exports = api; else root.OneMoreLayerRank = api;
})(typeof self !== 'undefined' ? self : this);
