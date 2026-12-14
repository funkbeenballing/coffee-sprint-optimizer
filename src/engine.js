// Coffee Service Team sprint simulator engine (v2)
// Story card data derived from the Coffee Service Team game by the DUO Agility team (CC BY-SA),
// roughly based on the Business Value Game by Vera Peters and Pascal Van Cauwenberghe.
// Rules: handout dice (1-2: -2, 3-4: 0, 5-6: +2) on planned velocity 15.
// Score = cumulative BV x100 + each stakeholder's final happiness x25.
// Card effects apply from the sprint AFTER the card is completed.
(function (root) {
  const SH = ["Facility Mgmt", "Line Manager", "Project A", "Project B", "Works Council"];
  const S = [
    [1, 1, 3, 5, [0, 0, 2, 3, 0], "Project manager B", "Collect and save the coffee preferences of my team", ""],
    [2, 1, 4, 5, [0, 1, 1, 1, 0], "Employee", "Machine remembers my preference per daypart", ""],
    [3, 2, 5, 2, [1, 1, -1, -1, -2], "Line manager", "Coffee costs 0.10 from now on", "Wipes out story 19's BV"],
    [4, 1, 4, 3, [1, 1, 0, 0, 2], "Line manager", "Coffee machines cleaned 3x per day", ""],
    [5, 1, 2, 2, [0, 1, 0, 0, 1], "Employee", "Easy way to adjust coffee strength", ""],
    [6, 2, 2, 1, [0, -1, 2, 1, -1], "Project manager A", "Limit app coffee suggestions to 4x per day", ""],
    [7, 2, 6, 4, [-1, 2, 4, 0, 0], "Project manager A", "Coffee served faster", ""],
    [8, 1, 3, 4, [-1, 1, 3, 1, 0], "Employee", "Machines fixed quickly when malfunctioning", ""],
    [9, 1, 2, 2, [1, 3, 0, 1, 1], "Line manager", "Good quality, tasteful coffee", ""],
    [10, 2, 1, 3, [0, 0, 0, 2, 2], "Employee", "App remembers preferences of all my teams", ""],
    [11, 1, 4, 2, [2, 2, 0, 0, 0], "Facility management", "Coffee service is cheap", ""],
    [12, 3, 4, 2, [-2, 2, 0, 2, 2], "Board of directors", "Fairtrade, biological coffee", ""],
    [13, 1, 3, 2, [-1, 1, 2, 0, 4], "Employee", "Other beverages from the machine", "+1 SP on every story in all later sprints"],
    [14, 1, 0, 3, [0, 0, 0, 0, -1], "Coffee service team", "Cloud-based machine OS", "Stories 1, 6, 10, 18, 20, 21, 22 cost 1 SP less"],
    [15, 1, 3, 1, [-2, 3, 2, 0, 0], "Line manager", "Coffee round 2x per day", ""],
    [16, 1, 0, 2, [-2, 0, 0, 0, 0], "Coffee service team", "Onsite mechanic", "+1 velocity all later sprints; story 8 costs 3"],
    [17, 3, 2, 1, [-1, 1, 0, 2, 1], "Employee", "Caffeine-free coffee", ""],
    [18, 1, 0, 2, [0, 0, 0, 1, 1], "Coffee service team", "Employees share coffee reviews", ""],
    [19, 1, 4, 2, [3, 3, -1, -3, 0], "Line manager", "Coffee usage reports per machine/project", "Loses its BV if story 3 is done"],
    [20, 2, 1, 2, [0, 0, -1, 4, 1], "Project manager B", "App picks who fetches the coffee round", ""],
    [21, 3, 1, 2, [0, -1, 0, 1, 3], "Employee", "Coffee date invitations", ""],
    [22, 2, 0, 1, [0, 0, 0, 3, 1], "Employee", "Link app profile to Facebook", ""],
    [23, 1, 3, 2, [1, 3, 0, -1, -3], "Line manager", "See roast/amount an employee drinks", ""],
    [24, 2, 0, 2, [1, 0, 0, 0, 0], "Coffee service team", "Live machine dashboard", ""],
    [25, 1, 0, 4, [0, 0, 0, 0, -2], "Coffee service team", "Test robot Marvin-v01", "+3 velocity next sprint only"],
    [26, 2, 5, 2, [1, 2, -2, 2, 2], "Employee", "More coffee machines per floor", "Needs Facility Mgmt happiness >= 5 at sprint start"],
  ].map(r => ({ id: r[0], round: r[1], bv: r[2], sp: r[3], h: r[4], role: r[5], want: r[6], effect: r[7] }));
  const BY = {}; S.forEach(s => (BY[s.id] = s));
  const bit = id => 1 << (id - 1);
  const has = (m, id) => (m & bit(id)) !== 0;
  const CHEAP14 = [1, 6, 10, 18, 20, 21, 22];
  const BASE_V = 15;
  const MODS = [-2, 0, 2];
  const dieMod = d => (d <= 2 ? -2 : d <= 4 ? 0 : 2);
  const hsum = id => BY[id].h.reduce((a, b) => a + b, 0);
  const VAL = {}; S.forEach(s => (VAL[s.id] = s.bv * 100 + hsum(s.id) * 25));

  function cost(id, m) {
    let c = BY[id].sp;
    if (id === 8 && has(m, 16)) c = 3;
    if (has(m, 14) && CHEAP14.includes(id)) c -= 1;
    if (has(m, 13)) c += 1;
    return Math.max(c, 0);
  }
  function happiness(m) {
    const h = [0, 0, 0, 0, 0];
    for (const s of S) if (has(m, s.id)) for (let i = 0; i < 5; i++) h[i] += s.h[i];
    return h;
  }
  function fm(m) { let f = 0; for (const s of S) if (has(m, s.id)) f += s.h[0]; return f; }
  function bvTotal(m) {
    let b = 0;
    for (const s of S) if (has(m, s.id)) b += s.id === 19 && has(m, 3) ? 0 : s.bv;
    return b;
  }
  function score(m) { return bvTotal(m) * 100 + happiness(m).reduce((a, b) => a + b, 0) * 25; }
  function plannedV(m, f25) { return BASE_V + (has(m, 16) ? 1 : 0) + (f25 ? 3 : 0); }
  function available(sprint, m) {
    const f = fm(m);
    return S.filter(s => s.round <= sprint && !has(m, s.id) && (s.id !== 26 || f >= 5)).map(s => s.id);
  }
  // Gain of adding set `add` on top of `m` (handles the 3 / 19 interaction)
  function gain(m, add) { return score(m | add) - score(m); }

  // "Plain" stories: positive value, no special effect, can't block story 26.
  // If one fits in leftover hours, leaving it out can never be better (exchange argument),
  // so we only enumerate sprint plans that are "full" with respect to plain stories.
  function plain(id, sprint) {
    if ([3, 19, 13, 14, 16, 25].includes(id)) return false;
    if (VAL[id] <= 0) return false;
    if (sprint < 3 && BY[id].h[0] < 0) return false;
    return true;
  }
  function subsets(items, m, cap, sprint) {
    const c = items.map(id => cost(id, m));
    const out = [];
    const n = items.length;
    (function dfs(i, used, mask) {
      if (i === n) {
        const left = cap - used;
        for (let k = 0; k < n; k++)
          if (!(mask & bit(items[k])) && c[k] <= left && plain(items[k], sprint)) return;
        out.push({ mask, used });
        return;
      }
      if (used + c[i] <= cap) dfs(i + 1, used + c[i], mask | bit(items[i]));
      dfs(i + 1, used, mask);
    })(0, 0, 0);
    return out;
  }

  // ---------- Final sprint: exact 0/1 knapsack (no future to protect) ----------
  function knap(items, m, cap, valueOf) {
    const n = items.length, c = items.map(id => cost(id, m)), v = items.map(valueOf);
    const T = Array.from({ length: n + 1 }, () => new Array(cap + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let w = 0; w <= cap; w++) {
      T[i][w] = T[i - 1][w];
      if (c[i - 1] <= w && v[i - 1] > 0 && T[i - 1][w - c[i - 1]] + v[i - 1] > T[i][w]) T[i][w] = T[i - 1][w - c[i - 1]] + v[i - 1];
    }
    return { T, c, v, items };
  }
  function knapPick(K, cap) {
    let mask = 0, w = cap, used = 0;
    for (let i = K.items.length; i >= 1; i--) if (K.T[i][w] !== K.T[i - 1][w]) { mask |= bit(K.items[i - 1]); w -= K.c[i - 1]; used += K.c[i - 1]; }
    return { mask, used };
  }
  // best final-sprint set for cap, exact (tries "skip story 3" and "allow story 3" variants)
  function lastBest(m, cap) {
    const items = available(3, m);
    let best = null;
    const variants = [items.filter(id => id !== 3)];
    if (items.includes(3)) variants.push(items);
    for (const its of variants) {
      const with3 = its.includes(3);
      const valueOf = id => {
        if (id === 19 && (with3 || has(m, 3))) return VAL[19] - 400;
        if (id === 3 && has(m, 19)) return VAL[3] - 400;
        return VAL[id];
      };
      const K = knap(its, m, cap, valueOf);
      const pick = knapPick(K, cap);
      const g = gain(m, pick.mask);
      if (!best || g > best.gain) best = { gain: g, mask: pick.mask, used: pick.used };
    }
    return best;
  }

  // ---------- Mode B: pick the sprint after seeing the roll (what the class did) ----------
  const memoB3 = new Map(), memoB2 = new Map();
  function VB3(m, f25) {
    const key = m * 2 + (f25 ? 1 : 0);
    let v = memoB3.get(key);
    if (v !== undefined) return v;
    const pv = plannedV(m, f25);
    v = score(m);
    for (const d of MODS) v += lastBest(m, pv + d).gain / 3;
    memoB3.set(key, v);
    return v;
  }
  // sprint 2 with all three caps evaluated from one enumeration
  function B2(m, f25) {
    const pv = plannedV(m, f25);
    const best = MODS.map(() => ({ value: -Infinity, mask: 0, used: 0 }));
    const items = available(2, m);
    MODS.forEach((d, i) => {
      for (const sub of subsets(items, m, pv + d, 2)) {
        const v = VB3(m | sub.mask, has(sub.mask, 25));
        if (v > best[i].value) best[i] = { value: v, mask: sub.mask, used: sub.used };
      }
    });
    return best;
  }
  function VB2(m, f25) {
    const key = m * 2 + (f25 ? 1 : 0);
    let v = memoB2.get(key);
    if (v !== undefined) return v;
    v = B2(m, f25).reduce((a, b) => a + b.value, 0) / 3;
    memoB2.set(key, v);
    return v;
  }
  function B1() { // expensive: only run offline to build the opening book
    const best = MODS.map(() => ({ value: -Infinity, mask: 0, used: 0 }));
    const items = available(1, 0);
    MODS.forEach((d, i) => {
      for (const sub of subsets(items, 0, BASE_V + d, 1)) {
        const v = VB2(sub.mask, has(sub.mask, 25));
        if (v > best[i].value) best[i] = { value: v, mask: sub.mask, used: sub.used };
      }
    });
    return best;
  }

  // ---------- Mode A: commit a ranked sprint backlog BEFORE the roll ----------
  // Execution rule: work the list top-down; a story that no longer fits the remaining hours is skipped.
  function execute(order, m, V) {
    let left = V, done = 0;
    for (const id of order) { const c = cost(id, m); if (c <= left) { left -= c; done |= bit(id); } }
    return { mask: done, used: V - left };
  }
  function evalOrder(order, m, f25, cont) {
    const pv = plannedV(m, f25);
    let ev = 0;
    for (const d of MODS) { const r = execute(order, m, pv + d); ev += cont(m | r.mask, has(r.mask, 25)) / 3; }
    return ev;
  }
  // Build ranked list = core (safe at the low roll) + stretch stories (only done on a good roll)
  function buildPlan(sprint, m, f25, cont, rankCont, topCores) {
    const pv = plannedV(m, f25);
    const items = available(sprint, m);
    const cores = subsets(items, m, pv - 2, sprint)
      .map(s => ({ ...s, r: rankCont(m | s.mask, has(s.mask, 25)) }))
      .sort((a, b) => b.r - a.r).slice(0, topCores);
    let best = { value: -Infinity, order: [] };
    const seen = new Set();
    for (const core of cores) {
      const coreIds = items.filter(id => has(core.mask, id)).sort((a, b) => VAL[b] / Math.max(cost(b, m), .5) - VAL[a] / Math.max(cost(a, m), .5));
      const rest = items.filter(id => !has(core.mask, id) && cost(id, m) <= 4);
      const room = pv + 2 - core.used;
      const adds = [];
      (function dfs(i, used, ids) {
        adds.push(ids.slice());
        if (ids.length >= 3) return;
        for (let k = i; k < rest.length; k++) { const c = cost(rest[k], m); if (used + c <= room) { ids.push(rest[k]); dfs(k + 1, used + c, ids); ids.pop(); } }
      })(0, 0, []);
      for (const add of adds) {
        const perms = add.length <= 1 ? [add] : [add.slice().sort((a, b) => VAL[b] / Math.max(cost(b, m), .5) - VAL[a] / Math.max(cost(a, m), .5)), add.slice().sort((a, b) => cost(a, m) - cost(b, m))];
        for (const p of perms) {
          const o = coreIds.concat(p);
          const k = o.join(",");
          if (seen.has(k)) continue; seen.add(k);
          const v = evalOrder(o, m, f25, cont);
          if (v > best.value) best = { value: v, order: o };
        }
      }
    }
    return best;
  }
  function permutations(a) {
    if (a.length <= 1) return [a];
    const out = [];
    a.forEach((x, i) => permutations(a.slice(0, i).concat(a.slice(i + 1))).forEach(p => out.push([x].concat(p))));
    return out;
  }
  const memoA3 = new Map(), memoA2 = new Map(), planA2Cache = new Map(), planA3Cache = new Map();
  function planA3(m, f25) {
    const key = m * 2 + (f25 ? 1 : 0);
    if (planA3Cache.has(key)) return planA3Cache.get(key);
    const pv = plannedV(m, f25);
    // candidates: optimal low/mid/high knapsack sets, each ordered by value density, plus core+stretch search
    const items = available(3, m);
    const dens = (a, b) => VAL[b] / Math.max(cost(b, m), .5) - VAL[a] / Math.max(cost(a, m), .5);
    let best = { value: -Infinity, order: [] };
    const tryOrder = o => { const v = evalOrder(o, m, f25, (mm) => score(mm)); if (v > best.value) best = { value: v, order: o }; };
    const sets = MODS.map(d => lastBest(m, pv + d).mask);
    const low = items.filter(id => has(sets[0], id)).sort(dens);
    for (const s of sets) tryOrder(items.filter(id => has(s, id)).sort(dens));
    // core = optimal low set; stretch = best extension for mid, then for high
    const restIds = items.filter(id => !has(sets[0], id));
    const ext = (base, cap) => {
      let b = { g: 0, ids: [] };
      (function dfs(i, used, ids) {
        const g = gain(m, base.reduce((a, id) => a | bit(id), 0) | ids.reduce((a, id) => a | bit(id), 0));
        if (g > b.g) b = { g, ids: ids.slice() };
        for (let k = i; k < restIds.length; k++) { if (base.includes(restIds[k]) || ids.includes(restIds[k])) continue; const c = cost(restIds[k], m); if (used + c <= cap) { ids.push(restIds[k]); dfs(k + 1, used + c, ids); ids.pop(); } }
      })(0, 0, []);
      return b.ids;
    };
    const lowUsed = low.reduce((a, id) => a + cost(id, m), 0);
    const e1 = ext(low, pv - lowUsed);
    const mid = low.concat(e1);
    const e2 = ext(mid, pv + 2 - lowUsed - e1.reduce((a, id) => a + cost(id, m), 0));
    tryOrder(mid.concat(e2));
    planA3Cache.set(key, best);
    return best;
  }
  function VA3(m, f25) {
    const key = m * 2 + (f25 ? 1 : 0);
    let v = memoA3.get(key);
    if (v === undefined) { v = planA3(m, f25).value; memoA3.set(key, v); }
    return v;
  }
  function planA2(m, f25) {
    const key = m * 2 + (f25 ? 1 : 0);
    if (planA2Cache.has(key)) return planA2Cache.get(key);
    const p = buildPlan(2, m, f25, VA3, VA3, 12);
    planA2Cache.set(key, p);
    return p;
  }
  function VA2(m, f25) {
    const key = m * 2 + (f25 ? 1 : 0);
    let v = memoA2.get(key);
    if (v === undefined) { v = planA2(m, f25).value; memoA2.set(key, v); }
    return v;
  }
  function planA1(topCores) { return buildPlan(1, 0, false, VA2, VB2, topCores || 8); } // offline only

  // ---------- Baseline: naive "highest BV per SP first", picked after the roll ----------
  function greedyPick(sprint, m, V) {
    const items = available(sprint, m).sort((a, b) => BY[b].bv / Math.max(cost(b, m), .5) - BY[a].bv / Math.max(cost(a, m), .5) || BY[b].bv - BY[a].bv);
    return execute(items, m, V);
  }

  // ---------- Opening book (sprint 1 decisions, computed offline by B1() / planA1()) ----------
  let BOOK = null;
  function setBook(b) { BOOK = b; }

  function decide(mode, sprint, m, f25, die) {
    const pv = plannedV(m, f25), V = pv + dieMod(die), di = MODS.indexOf(dieMod(die));
    if (mode === "G") return { r: greedyPick(sprint, m, V), plan: null };
    if (mode === "A") {
      const plan = sprint === 1 ? BOOK.A1.order : sprint === 2 ? planA2(m, f25).order : planA3(m, f25).order;
      return { r: execute(plan, m, V), plan };
    }
    if (sprint === 1) return { r: { mask: BOOK.B1[di].mask, used: BOOK.B1[di].used }, plan: null };
    if (sprint === 2) return { r: B2(m, f25)[di], plan: null };
    return { r: lastBest(m, V), plan: null };
  }
  function play(mode, dice) {
    let m = 0, f25 = false;
    const sprints = [];
    for (let s = 1; s <= 3; s++) {
      const pv = plannedV(m, f25), V = pv + dieMod(dice[s - 1]);
      const costs = {}; available(s, m).forEach(id => (costs[id] = cost(id, m)));
      const blocked26 = s >= 2 && !has(m, 26) && fm(m) < 5;
      const { r, plan } = decide(mode, s, m, f25, dice[s - 1]);
      const before = m;
      m |= r.mask; f25 = has(r.mask, 25);
      sprints.push({ sprint: s, die: dice[s - 1], planned: pv, actual: V, plan, costs, blocked26,
        done: S.filter(x => has(r.mask, x.id)).map(x => x.id), used: r.used,
        addedBV: bvTotal(m) - bvTotal(before), cumBV: bvTotal(m), happiness: happiness(m) });
    }
    return { sprints, mask: m, bv: bvTotal(m), happiness: happiness(m), score: score(m) };
  }
  function allSequences(mode) {
    const res = [];
    for (const a of [1, 3, 5]) for (const b of [1, 3, 5]) for (const c of [1, 3, 5]) res.push({ dice: [a, b, c], score: play(mode, [a, b, c]).score });
    return res;
  }
  root.CoffeeSim = { S, SH, BY, VAL, MODS, cost, happiness, bvTotal, score, plannedV, available, play, allSequences,
    dieMod, setBook, B1, planA1, VB2, VA2, has, bit };
})(typeof module !== "undefined" ? module.exports : window);
