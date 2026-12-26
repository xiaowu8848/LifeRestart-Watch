/**
 * grade.js — 属性等级判定、天赋触发、事件与成就触发、结局判定
 * 反编译自 RPK bundle module #692
 */
let { check: r } = require('./cond'),
  { pick: i, pickWeight: l, sum: a } = require('./util'),
  s = [
    [0, 889],
    [1, 100],
    [2, 10],
    [3, 1],
    [4, 1],
  ],
  o = {
    age: [0, 1, 10, 18, 40, 60, 70, 80, 90, 95, 100, 500],
    summary: [0, 41, 50, 60, 80, 100, 110, 120],
    times: [0, 10, 30, 50, 70, 100],
    achievements: [0, 10, 30, 50, 70, 100],
    charm: [0, 1, 2, 4, 7, 9, 11],
    money: [0, 1, 2, 4, 7, 9, 11],
    spirit: [0, 1, 2, 4, 7, 9, 11],
    intelligence: [0, 1, 2, 4, 7, 9, 11, 21, 131, 501],
    strength: [0, 1, 2, 4, 7, 9, 11, 21, 101, 401, 1001, 2001],
    talent: [0, 30, 60, 90],
    event: [0, 20, 40, 60],
  };
function c(e, t) {
  let n = o[e];
  if (!n) return 0;
  for (let e = n.length - 1; e >= 0; e--) if (t >= n[e]) return e;
  return 0;
}
let u = {
  age: [0, 5, 7, 9],
  summary: [0, 4, 5, 6],
  times: [0, 1, 3, 5],
  achievements: [0, 1, 3, 5],
  charm: [0, 4, 5, 6],
  money: [0, 4, 5, 6],
  spirit: [0, 4, 5, 6],
  intelligence: [0, 4, 5, 6],
  strength: [0, 4, 5, 6],
  talent: [0, 1, 2, 3],
  event: [0, 1, 2, 3],
};
function f(e, t) {
  let n = u[e];
  if (!n) return 0;
  for (let e = n.length - 1; e >= 0; e--) if (t >= n[e]) return e;
  return 0;
}
function h(e) {
  return {
    age: e.age,
    charm: e.charm,
    intelligence: e.intelligence,
    strength: e.strength,
    money: e.money,
    spirit: e.spirit,
  };
}
function p(e) {
  return {
    current: h(e.current),
    highest: h(e.highest),
    lowest: h(e.lowest),
  };
}
let g = ['age', 'charm', 'intelligence', 'strength', 'money', 'spirit'];
function d(e, t) {
  let n = p(e);
  for (let e = 0; e < g.length; e++) {
    let r = g[e];
    undefined !== t[r] &&
      ((n.current[r] += t[r]),
      n.current[r] > n.highest[r] && (n.highest[r] = n.current[r]),
      n.current[r] < n.lowest[r] && (n.lowest[r] = n.current[r]));
  }
  return n;
}
function m(e) {
  let t = e.props.highest;
  return Math.floor(2 * (t.charm + t.intelligence + t.strength + t.money + t.spirit) + t.age / 2);
}
// 事件/天赋 id 列表转成「标记集合」：条件里的 EVT?[..] / TLT?[..] 判定从线性扫描变成一次查表
// （3205 条事件条件用 EVT?[..]，EVT 列表越长寿越长，这是逐年推进最大的一处性能热点）
function mkMarks(arr) {
  let map = {},
    size = 0;
  if (arr)
    for (let i = 0; i < arr.length; i++) {
      let k = String(arr[i]);
      if (!map[k]) ((map[k] = 1), size++);
    }
  return {
    size: size,
    has: function (k) {
      return 1 === map[k];
    },
  };
}
function _(e, t) {
  let n = e.props.current,
    r = e.props.highest,
    i = e.props.lowest;
  return {
    AGE: n.age,
    CHR: n.charm,
    INT: n.intelligence,
    STR: n.strength,
    MNY: n.money,
    SPR: n.spirit,
    HAGE: r.age,
    HCHR: r.charm,
    HINT: r.intelligence,
    HSTR: r.strength,
    HMNY: r.money,
    HSPR: r.spirit,
    LAGE: i.age,
    LCHR: i.charm,
    LINT: i.intelligence,
    LSTR: i.strength,
    LMNY: i.money,
    LSPR: i.spirit,
    LIF: e.life,
    TLT: mkMarks(e.talents),
    EVT: mkMarks(e.events),
    TMS: t.times,
    AEVT: mkMarks(t.events),
    ATLT: mkMarks(t.talents),
    AACH: mkMarks(t.achievements),
    SUM: m(e),
  };
}
function v(e, t, n) {
  let r = n[e],
    i = r && r.exclude;
  for (let r = 0; r < t.length; r++) {
    let l = t[r];
    if (i) {
      for (let e = 0; e < i.length; e++) if (l == i[e]) return l;
    }
    let a = n[l],
      s = a && a.exclude;
    if (s) {
      for (let t = 0; t < s.length; t++) if (e == s[t]) return l;
    }
  }
  return null;
}
function x(e, t) {
  return e ? ('function' == typeof e.get ? e.get(t) : e[t] || null) : null;
}
module.exports = {
  PULL_RATE_BASE: s,
  JUDGE_LINE: o,
  judge: c,
  JUDGE_GRADE: u,
  judgeGrade: f,
  judgeGradeByValue: function (e, t) {
    return f(e, c(e, t));
  },
  createState: function (e, t, n) {
    var r;
    let i;
    return {
      props: {
        current: (i = {
          charm: (r = {
            charm: e.charm,
            intelligence: e.intelligence,
            strength: e.strength,
            money: e.money,
            spirit: undefined === n ? e.spirit : n,
          }).charm,
          intelligence: r.intelligence,
          strength: r.strength,
          money: r.money,
          spirit: r.spirit,
          age: -1,
        }),
        highest: h(i),
        lowest: h(i),
      },
      life: 1,
      talents: t || [],
      events: [],
      achievements: [],
      talentTriggers: {},
      redFlags: {},
    };
  },
  createFlatState: _,
  propsEffect: d,
  summary: m,
  buildGradeMap: function (e) {
    let t = {
        0: [],
        1: [],
        2: [],
        3: [],
        4: [],
      },
      n = Object.keys(e);
    for (let r = 0; r < n.length; r++) {
      let i = e[n[r]];
      !i.exclusive && t[i.grade] && t[i.grade].push(i.id);
    }
    return t;
  },
  pullTalents: function (e, t, n, r) {
    let a = (function (e) {
        let t = {
            0: 1,
            1: 1,
            2: 1,
            3: 1,
            4: 1,
          },
          n = c('times', e.times);
        t[2] = t[2] * (n + 1);
        let r = c('achievements', e.achievements.length);
        t[3] = t[3] * (r + 1);
        let i = [];
        for (let e = 0; e < 5; e++) i.push([e, Math.max(s[e][1] * t[e], 0)]);
        return i;
      })(t),
      o = [],
      u = {
        0: n[0].slice(),
        1: n[1].slice(),
        2: n[2].slice(),
        3: n[3].slice(),
        4: n[4].slice(),
      };
    let locked = {};
    if (t.locked && t.locked.length)
      for (let n = 0; n < t.locked.length; n++) {
        let i = t.locked[n];
        if (o.length >= e) return o;
        // 存档里锁定的天赋可能已删除/不存在：跳过，避免取 grade 时崩溃
        if (!r[i]) continue;
        o.push(i);
        locked[i] = true;
        let l = r[i].grade,
          a = u[l] ? u[l].indexOf(i) : -1;
        a >= 0 && u[l].splice(a, 1);
      }
    // 一直补到目标数量：若抽中的等级池已抽空，改从其它仍有剩余的等级里取
    let guard = 0;
    while (o.length < e && guard++ < 500) {
      let grade = l(a);
      if (null === grade) break;
      let pool = u[grade];
      if (!pool || 0 === pool.length) {
        let availGrades = [];
        for (let g = 0; g < 5; g++) if (u[g] && u[g].length) availGrades.push(g);
        if (!availGrades.length) break;
        grade = availGrades[Math.floor(Math.random() * availGrades.length)];
        pool = u[grade];
      }
      if (!pool || !pool.length) break;
      let id = i(pool);
      if (null === id) break;
      o.push(id);
      let idx = pool.indexOf(id);
      idx >= 0 && pool.splice(idx, 1);
    }
    return (function (e, t) {
      // 十连保底：至少二红（4）、二金（3）、二紫（2）
      let need = { 2: 2, 3: 2, 4: 2 },
        order = [4, 3, 2];
      for (let gi = 0; gi < order.length; gi++) {
        let g = order[gi],
          count = 0;
        for (let k = 0; k < e.length; k++) if (r[e[k]] && r[e[k]].grade === g) count++;
        while (count < need[g]) {
          let pool = t[g] || [],
            avail = [];
          for (let k = 0; k < pool.length; k++) if (e.indexOf(pool[k]) < 0) avail.push(pool[k]);
          let cand = avail.length ? avail[Math.floor(Math.random() * avail.length)] : null;
          if (null === cand) break;
          // 只替换「多余」的卡：优先等级最低的位置，且替换后不能低于该等级自身的保底数量
          let pos = -1,
            low = 99;
          for (let k = 0; k < e.length; k++) {
            let old = e[k],
              og = r[old] && 'number' == typeof r[old].grade ? r[old].grade : 0;
            if (og === g) continue;
            // 玩家锁定保留的天赋不能被保底补位换掉
            if (locked[old]) continue;
            let ogCount = 0;
            for (let m = 0; m < e.length; m++) {
              let gm = r[e[m]] && 'number' == typeof r[e[m]].grade ? r[e[m]].grade : 0;
              if (gm === og) ogCount++;
            }
            if ((need[og] || 0) >= ogCount) continue;
            if (og < low) {
              low = og;
              pos = k;
            }
          }
          if (pos < 0) break;
          e[pos] = cand;
          let idx = (t[g] || []).indexOf(cand);
          idx >= 0 && t[g].splice(idx, 1);
          count++;
        }
      }
      // 红色排第一，其余保持原顺序
      let head = [],
        tail = [];
      for (let k = 0; k < e.length; k++) (r[e[k]] && 4 === r[e[k]].grade ? head : tail).push(e[k]);
      return head.concat(tail);
    })(o, u);
  },
  applyReplacement: function (e, t, n) {
    let r = e.slice(),
      a = {};
    for (let s = 0; s < e.length; s++) {
      let o = e[s],
        c = (function e(t, n, r, a) {
          let s = a[t],
            o = s && s.replacement;
          if (!o) return null;
          let c = null;
          if (o.talent) {
            let e = [];
            for (let t = 0; t < o.talent.length; t++) {
              let r = o.talent[t][0];
              n.indexOf(r) >= 0 || (null === v(r, n, a) && e.push(o.talent[t]));
            }
            c = l(e);
          } else if (undefined !== o.grade && null !== o.grade) {
            let e = r[o.grade] || [],
              t = [];
            for (let r = 0; r < e.length; r++) {
              let i = e[r];
              n.indexOf(i) >= 0 || (null === v(i, n, a) && t.push(i));
            }
            c = i(t);
          }
          if (!c) return null;
          let u = n.slice();
          u.push(c);
          let f = e(c, u, r, a);
          return f ? [c].concat(f) : [c];
        })(o, r, t, n);
      if (c) {
        a[o] = c;
        for (let e = 0; e < c.length; e++) r.push(c[e]);
      }
    }
    return {
      talents: r,
      chains: a,
    };
  },
  additionalPoints: function (e, t) {
    let n = [],
      r = 0;
    for (let i = 0; i < e.length; i++) {
      let l = t[e[i]];
      l &&
        l.points &&
        (n.push({
          talent: e[i],
          points: l.points,
        }),
        (r += l.points));
    }
    return {
      source: n,
      points: r,
    };
  },
  triggerTalents: function (e, t, n) {
    // 条件判定的扁平状态按需构建（没有带条件的天赋触发时就不用每次复制一堆数组）
    let l = null,
      a = [];
    for (let k = 0; k < e.talents.length; k++) {
      let i = e.talents[k],
        s = n[i];
      if (!s || (e.talentTriggers[i] || 0) >= s.max) continue;
      if (!s.condition || r(l || (l = _(e, t)), s.condition)) a.push(i);
    }
    if (0 === a.length)
      return {
        state: e,
        triggers: [],
      };
    let s = {
        props: p(e.props),
        life: e.life,
        talents: e.talents.slice(),
        events: e.events.slice(),
        achievements: e.achievements.slice(),
        talentTriggers: Object.assign({}, e.talentTriggers),
        redFlags: e.redFlags,
      },
      o = ['money', 'strength', 'intelligence', 'charm', 'spirit'];
    for (let e = 0; e < a.length; e++) {
      let t = a[e];
      s.talentTriggers[t] = (s.talentTriggers[t] || 0) + 1;
      let r = n[t].effect;
      if (!r) continue;
      let l = {};
      if (
        (r.CHR && (l.charm = r.CHR),
        r.INT && (l.intelligence = r.INT),
        r.STR && (l.strength = r.STR),
        r.MNY && (l.money = r.MNY),
        r.SPR && (l.spirit = r.SPR),
        r.RND)
      ) {
        let e = i(o);
        l[e] = l[e] || r.RND;
      }
      s.props = d(s.props, l);
    }
    return {
      state: s,
      triggers: a,
    };
  },
  checkEvent: function (e, t, n, i, l, skipExclude) {
    let a = x(i, e);
    if (!a || a.NoRandom) return false;
    let s = l || _(t, n);
    // 直接扫描条件串求值：不再为每条事件条件保留 AST/闭包缓存（省内存，也少 GC）
    if (!skipExclude && a.exclude && r(s, a.exclude)) return false;
    if (a.include && !r(s, a.include)) return false;
    return true;
  },
  triggerEvent: function e(t, n, i, l) {
    let a = x(l, t),
      s = {
        props: p(n.props),
        life: n.life,
        talents: n.talents.slice(),
        events: n.events.slice(),
        achievements: n.achievements.slice(),
        talentTriggers: Object.assign({}, n.talentTriggers),
        redFlags: n.redFlags,
      };
    0 > s.events.indexOf(t) && s.events.push(t);
    let o = a && a.effect;
    if (o) {
      o.LIF && (s.life += o.LIF);
      let e = {};
      (o.CHR && (e.charm = o.CHR),
        o.INT && (e.intelligence = o.INT),
        o.STR && (e.strength = o.STR),
        o.MNY && (e.money = o.MNY),
        o.SPR && (e.spirit = o.SPR),
        o.AGE && (e.age = o.AGE),
        (s.props = d(s.props, e)));
    }
    let c = [t];
    if (a && a.branch) {
      let t = _(s, i);
      for (let n = 0; n < a.branch.length; n++) {
        let o = a.branch[n];
        if (r(t, o.condition)) {
          let t = e(o.event, s, i, l);
          return {
            state: t.state,
            triggers: c.concat(t.triggers),
          };
        }
      }
    }
    return {
      state: s,
      triggers: c,
    };
  },
  triggerAchievements: function (e, t, n, i, l) {
    let a = null,
      s = [],
      o = l;
    if (!o) {
      o = [];
      let t = Object.keys(i || {});
      for (let n = 0; n < t.length; n++) {
        let r = i[t[n]];
        r.opportunity === e && o.push(r);
      }
    }
    for (let k = 0; k < o.length; k++) {
      let i = o[k];
      if (t.achievements.indexOf(i.id) >= 0 || n.achievements.indexOf(i.id) >= 0) continue;
      if (r(a || (a = _(t, n)), i.condition)) s.push(i.id);
    }
    return 0 === s.length
      ? {
          state: t,
          triggers: [],
        }
      : {
          state: {
            props: t.props,
            life: t.life,
            talents: t.talents,
            events: t.events,
            achievements: t.achievements.concat(s),
            talentTriggers: t.talentTriggers,
            redFlags: t.redFlags,
          },
          triggers: s,
        };
  },
  cloneHL: p,
};
