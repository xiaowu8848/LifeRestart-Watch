/**
 * game.js — 游戏主流程：开局、抽天赋、分配点数、逐年推进、结算
 * 反编译自 RPK bundle module #424
 */
let r = require('./grade'),
  red = require('./red'),
  { pickWeight: i } = require('./util'),
  l = {
    pullCountMin: 20,
    pullCountMax: 30,
    lockLimit: 5,
    pickMin: 3,
    pickMax: 6,
    basePoints: 20,
    allocLimit: 10,
    defaultSpirit: 5,
    charaCount: 3,
    charaKnife: 10,
  };
function a(e, t) {
  let n = e.talents(),
    i = r.buildGradeMap(n),
    count = l.pullCountMin + Math.floor(Math.random() * (l.pullCountMax - l.pullCountMin + 1)),
    pickMax = l.pickMin + Math.floor(Math.random() * (l.pickMax - l.pickMin + 1));
  return {
    talents: r.pullTalents(count, t, i, n),
    poolSize: count,
    maxPick: pickMax,
  };
}
function s(e, t) {
  let n = e.talents(),
    i = r.buildGradeMap(n),
    l = r.applyReplacement(t, i, n),
    a = r.additionalPoints(l.talents, n);
  return {
    talents: l.talents,
    chains: l.chains,
    additionalPoints: a,
  };
}
let o = (function () {
    let e = [];
    for (let t = 0; t <= 10; t++) e.push([t, Math.min(t + 1, 10 - t + 1)]);
    return e;
  })(),
  c = (function () {
    let e = [];
    for (let t = 1; t <= 5; t++) e.push([t, Math.min(t, 6 - t)]);
    return e;
  })();
function u(e, t) {
  if (!e || !e.length) return null;
  let n = 0;
  for (let t = 0; t < e.length; t++) n += e[t][1];
  if (n <= 0) return e[0][0];
  let r = (t || Math.random)() * n;
  for (let t = 0; t < e.length; t++) if ((r -= e[t][1]) < 0) return e[t][0];
  return e[e.length - 1][0];
}
let f = [];
function h(e, t) {
  let n = e.slice();
  for (let e = 0; e < t.length; e++) 0 > n.indexOf(t[e]) && n.push(t[e]);
  return n;
}
module.exports = {
  CONFIG: l,
  createProfile: function () {
    return {
      times: 0,
      locked: null,
      talents: [],
      events: [],
      achievements: [],
      highest: null,
      lowest: null,
    };
  },
  pullTalents: a,
  applyPick: s,
  pickTalents: function (e, t) {
    let n = a(e, t);
    return s(e, n.talents);
  },
  startGame: function (e, t, n, i, mode) {
    e.talents();
    let a = {
        charm: n.charm,
        intelligence: n.intelligence,
        strength: n.strength,
        money: n.money,
        spirit: undefined === n.spirit ? l.defaultSpirit : n.spirit,
      },
      s = r.createState(a, i, a.spirit),
      o = r.triggerAchievements('START', s, t, e.achievements(), e.achievementsByOpportunity('START'));
    // 检测互斥天赋对（如生而为男/生而为女）：不剔除、不判死，交给红天赋登记为和平共存
    let tm = e.talents(), conflicts = [], seenPair = {};
    for (let x = 0; x < (i || []).length; x++) {
      let tx = tm[i[x]];
      if (!tx || !tx.exclude) continue;
      for (let y = 0; y < tx.exclude.length; y++) {
        let other = tx.exclude[y];
        if (other == i[x] || i.indexOf(other) < 0) continue;
        let lo = Math.min(Number(i[x]), Number(other)), hi = Math.max(Number(i[x]), Number(other));
        let key = lo + '-' + hi;
        if (!seenPair[key]) { seenPair[key] = true; conflicts.push([lo, hi]); }
      }
    }
    let redLines = red.onStart(o.state, i, mode, conflicts);
    return {
      state: o.state,
      achievements: o.triggers,
      alloc: a,
      redLines: redLines,
    };
  },
  nextYear: function (e, t, n, i) {
    let l = {
        props: r.propsEffect(t.props, {
          age: 1,
        }),
        life: t.life,
        talents: t.talents.slice(),
        events: t.events.slice(),
        achievements: t.achievements.slice(),
        talentTriggers: Object.assign({}, t.talentTriggers),
        redFlags: t.redFlags || {},
      },
      a = l.props.current.age,
      redLines = red.beforeYear(l, a),
      s = r.triggerTalents(l, n, e.talents());
    l = s.state;
    let o = e.events(),
      c = r.createFlatState(l, n),
      u = e.pickFromPool(
        a,
        function (e) {
          // 传事件对象给 red.allowEvent：它要按事件文案判断是否为家人/疾病事件（之前传 id 导致规则全部没生效）
          let ev = o && ('function' == typeof o.get ? o.get(e) : o[e]);
          return !!ev && !ev.NoRandom && red.allowEvent(ev, l) && r.checkEvent(e, l, n, o, c);
        },
        Math.random,
      );
    // 互斥天赋共存（如生而为男+生而为女）：出生事件会互相被 exclude 过滤掉，导致命中“无事件→10000 你死了”兜底。
    // 共存模式下重抽一次，只忽略 exclude 冲突条件（仍遵守 include/疾病/家人保护），保证照常活着。
    if (null === u && l.redFlags && l.redFlags.conflictSafe) {
      u = e.pickFromPool(
        a,
        function (e) {
          let ev = o && ('function' == typeof o.get ? o.get(e) : o[e]);
          return !!ev && !ev.NoRandom && red.allowEvent(ev, l) && r.checkEvent(e, l, n, o, c, true);
        },
        Math.random,
      );
    }
    null === u && (u = 1e4);
    let f = r.triggerEvent(u, l, n, o);
    l = f.state;
    let h = r.triggerAchievements(
      'TRAJECTORY',
      l,
      n,
      e.achievements(),
      e.achievementsByOpportunity('TRAJECTORY'),
    );
    l = h.state;
    // 红色天赋：年终结算（大闹地府的生死判定 / 五百岁大限 / 免死）
    let ro = red.afterYear(l, a);
    redLines = redLines.concat(ro.lines);
    ro.die && (l.life = 0);
    if (l.life < 1) {
      if (red.saveFromDeath(l)) {
        l.life = 1;
        let ln = red.saveLine(l);
        ln && redLines.push(ln);
      } else {
        // 还童返老：死亡时单独掷一次 91%，成功则变回 78 岁续命
        let rb = red.rebornFromDeath(l);
        rb.line && redLines.push(rb.line);
      }
    }
    return {
      state: l,
      age: a,
      events: f.triggers,
      talents: s.triggers,
      achievements: h.triggers,
      redLines: redLines,
      end: l.life < 1,
    };
  },
  finishGame: function (e, t, n) {
    let i = r.triggerAchievements('SUMMARY', t, n, e.achievements(), e.achievementsByOpportunity('SUMMARY'));
    return {
      state: i.state,
      summary: r.summary(i.state),
      achievements: i.triggers,
    };
  },
  endGame: function (e, t, n, i) {
    let l = r.triggerAchievements('END', t, n, e.achievements(), e.achievementsByOpportunity('END')),
      a = l.state,
      s = a.props.highest,
      o = a.props.lowest;
    return {
      profile: {
        times: n.times + 1,
        locked: i || null,
        talents: h(n.talents, a.talents),
        events: h(n.events, a.events),
        achievements: h(n.achievements, a.achievements),
        highest: n.highest
          ? (function (e, t) {
              let n = {},
                r = Object.keys(e);
              for (let i = 0; i < r.length; i++) {
                let l = r[i];
                n[l] = Math.max(e[l], undefined === t[l] ? e[l] : t[l]);
              }
              return n;
            })(s, n.highest)
          : s,
        lowest: n.lowest
          ? (function (e, t) {
              let n = {},
                r = Object.keys(e);
              for (let i = 0; i < r.length; i++) {
                let l = r[i];
                n[l] = Math.min(e[l], undefined === t[l] ? e[l] : t[l]);
              }
              return n;
            })(o, n.lowest)
          : o,
      },
      achievements: l.triggers,
    };
  },
  pullChara: function (e, t, n) {
    f = Object.keys(e.characters());
    let r = t || {
        times: 0,
        drawns: {},
      },
      i = Object.assign({}, r.drawns || {}),
      a = l.charaKnife,
      s = undefined === n ? l.charaCount : n,
      o = [];
    for (let e = 0; e < s; e++) {
      let t = (function (e, t, n) {
        let r = 0,
          i = Object.keys(e);
        for (let t = 0; t < i.length; t++) e[i[t]] > r && (r = e[i[t]]);
        let l = n || 1,
          a = t - l * Math.floor((t - r) / l);
        a || (a = 1);
        let s = {},
          o = f;
        for (let t = 0; t < o.length; t++) {
          let n = o[t];
          s[n] = a - (e[n] || 0);
        }
        return s;
      })(i, r.times + e, a);
      for (let e = 0; e < o.length; e++) delete t[o[e]];
      let n = [],
        l = Object.keys(t);
      for (let e = 0; e < l.length; e++) t[l[e]] > 0 && n.push([l[e], t[l[e]]]);
      let s = u(n);
      if (null === s) break;
      (o.push(s), (i[s] = (i[s] || 0) + 1));
    }
    return {
      characters: o,
      times: {
        times: r.times + s,
        drawns: i,
      },
    };
  },
  uniqueGenerate: function (e) {
    let t = {
        CHR: u(o),
        INT: u(o),
        STR: u(o),
        MNY: u(o),
      },
      n = e.talents(),
      r = Object.keys(n),
      i = u(c) || 0,
      l = [],
      a = 0;
    for (; i > 0 && a < 5e3;) {
      a++;
      let e = r[Math.floor(Math.random() * r.length)];
      if (!e) break;
      !(l.indexOf(e) >= 0) && !n[e].exclusive && (l.push(e), i--);
    }
    // 名人模式：独一无二的我有一半概率带一个红色天赋
    if (l.length < 8 && Math.random() < 0.5) {
      let pool = [],
        i;
      for (i = 0; i < red.ALL.length; i++) if (0 > l.indexOf(red.ALL[i])) pool.push(red.ALL[i]);
      if (pool.length) l.push(pool[Math.floor(Math.random() * pool.length)]);
    }
    return {
      property: t,
      talent: l,
    };
  },
  startChara: function (e, t) {
    let n = e.characters()[t];
    if (!n) return null;
    let r = n.p || {};
    return {
      alloc: {
        charm: r.CHR || 0,
        intelligence: r.INT || 0,
        strength: r.STR || 0,
        money: r.MNY || 0,
        spirit: l.defaultSpirit,
      },
      talents: (n.t || []).slice(),
      name: n.n || '',
    };
  },
  startUnique: function (e, t) {
    let n = (t && t.property) || {};
    return {
      alloc: {
        charm: n.CHR || 0,
        intelligence: n.INT || 0,
        strength: n.STR || 0,
        money: n.MNY || 0,
        spirit: l.defaultSpirit,
      },
      talents: ((t && t.talent) || []).slice(),
      name: '独一无二的我',
    };
  },
};
