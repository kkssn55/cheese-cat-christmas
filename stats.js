// 한 층만 더 · 재시작 카운터 (12/22 판정용). Counts only; it changes no rule,
// no drawing and no sound. Stored under breadTowerStats.v1 as
// { runsStarted, resultsShown, restarts, firstAt, lastAt }.
//   runsStarted  +1 at every run start (the first run and every restarted run)
//   resultsShown +1 when a result card opens, once per run (a card drawn again
//                in the same run is not counted twice)
//   restarts     +1 only for a 1-tap restart from the result card; a page reload
//                or the first start is not a restart
//   ratio        restarts / resultsShown (12/22: pass at 70 % or more)
// If localStorage cannot be used, the counter falls back to memory and the game
// keeps running.
(function (root) {
  'use strict';
  const KEY = 'breadTowerStats.v1';
  const PASS = .7;
  const blank = () => ({runsStarted: 0, resultsShown: 0, restarts: 0, firstAt: null, lastAt: null});
  const count = n => (Number.isFinite(+n) && +n > 0 ? Math.floor(+n) : 0);
  const stamp = t => (typeof t === 'string' ? t : null);

  function ratio(v) { return v.resultsShown > 0 ? v.restarts / v.resultsShown : null; }
  function pct(v) { const r = ratio(v); return r === null ? '–' : String(Math.round(r * 100)); }
  function format(v) {
    return `판 시작 ${v.runsStarted} · 결과 카드 ${v.resultsShown} · 재시작 ${v.restarts} · 비율 ${pct(v)}%`;
  }

  // storage: anything with getItem/setItem/removeItem (localStorage), or null.
  function create(storage, clock) {
    const now = clock || (() => new Date().toISOString());
    let mem = blank(), usingStorage = !!storage;
    let run = 0, shownRun = -1, restartedRun = -1;

    function read() {
      if (!usingStorage) return mem;
      try {
        const raw = storage.getItem(KEY);
        const o = raw ? JSON.parse(raw) : {};
        mem = {runsStarted: count(o.runsStarted), resultsShown: count(o.resultsShown), restarts: count(o.restarts),
          firstAt: stamp(o.firstAt), lastAt: stamp(o.lastAt)};
      } catch (e) { usingStorage = false; }
      return mem;
    }
    function write() {
      if (!usingStorage) return;
      try { storage.setItem(KEY, JSON.stringify(mem)); } catch (e) { usingStorage = false; }
    }
    function bump(field) {
      read();
      mem[field]++;
      const t = now();
      if (!mem.firstAt) mem.firstAt = t;
      mem.lastAt = t;
      write();
    }

    read();
    return {
      key: KEY,
      // a run starts: the first run of a page and every restarted run
      runStarted() { run++; bump('runsStarted'); return run; },
      // a result card opens; the same run counts once
      resultShown() {
        if (shownRun === run) return false;
        shownRun = run; bump('resultsShown'); return true;
      },
      // a 1-tap restart from the result card of this run; anything else is ignored
      restarted() {
        if (shownRun !== run || restartedRun === run) return false;
        restartedRun = run; bump('restarts'); return true;
      },
      get() {
        const v = Object.assign({}, read());
        v.ratio = ratio(v);
        v.pass = v.ratio !== null && v.ratio >= PASS;
        v.storage = usingStorage ? 'localStorage' : 'memory';
        return v;
      },
      reset() {
        mem = blank();
        shownRun = restartedRun = run;   // the run under way stays uncounted, so restarts never outrun cards
        if (usingStorage) try { storage.removeItem(KEY); } catch (e) { usingStorage = false; }
        return this.get();
      },
    };
  }

  // the browser's localStorage, or null where reading it throws
  function localStore() {
    try { const ls = root.localStorage; const k = KEY + '.probe'; ls.setItem(k, '1'); ls.removeItem(k); return ls; }
    catch (e) { return null; }
  }

  const api = {KEY, PASS, create, ratio, format, localStore, blank};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BreadTowerStats = api;
})(typeof self !== 'undefined' ? self : this);
