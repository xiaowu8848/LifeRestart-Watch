/**
 * achvcode.js — 数据编码解码：天赋/事件压缩池展开、仓库构建
 * 反编译自 RPK bundle module #882
 */
let t = {
  a: 1,
  b: 10,
  c: 100,
  d: 1e3,
  e: 1e4,
  f: 1e5,
  g: 1e6,
  h: 1e7,
  i: 1e8,
  j: 2,
  k: 3,
  l: 4,
  m: 5,
  n: 50,
  o: 500,
  p: 5e3,
  q: 20,
  r: 200,
  s: 2e3,
  t: 30,
  u: 300,
  v: 40,
  w: 400,
  x: 15,
  y: 25,
};
// 权重后缀单字符 → 权重值（字符码索引，省得每次解码 substring 查表）
let _wmap = {};
(function () {
  for (let k in t) _wmap[k.charCodeAt(0)] = t[k];
})();
function e(_) {
  let e = -1;
  for (let t = 1; t < _.length; t++) {
    let i = _.charAt(t);
    if (i < '0' || i > '9') {
      e = t;
      break;
    }
  }
  if (e < 0) return [Number(_), 1];
  let i = Number(_.substring(0, e)),
    n = _.substring(e);
  if ('*' === n.charAt(0)) return [i, Number(n.substring(1))];
  let s = t[n];
  return [i, undefined === s ? 1 : s];
}
function i(_) {
  if (!_) return [[]];
  let t = _.split('|'),
    i = [];
  for (let _ = 0; _ < t.length; _++) {
    let n = t[_];
    if ('' === n) {
      i.push([]);
      continue;
    }
    let s = n.split(','),
      a = [];
    for (let _ = 0; _ < s.length; _++) a.push(e(s[_]));
    i.push(a);
  }
  return i;
}
function n(_, t, e) {
  let i = {
    id: _,
    event: t,
    grade: 0,
  };
  if (!e) return i;
  let n = e.split('\x01');
  for (let _ = 0; _ < n.length; _++) {
    let t = n[_];
    if (!t) continue;
    let e = t.charAt(0),
      s = t.substring(1);
    if ('g' === e) i.grade = Number(s) || 0;
    else if ('p' === e) i.postEvent = s;
    else if ('f' === e)
      try {
        i.effect = JSON.parse(s);
      } catch (_) {}
    else if ('n' === e) i.NoRandom = true;
    else if ('i' === e) i.include = s;
    else if ('x' === e) i.exclude = s;
    else if ('m' === e) i.format = true;
    else if ('b' === e) {
      i.branch = [];
      let _ = s.split('~');
      for (let t = 0; t < _.length; t++) {
        let e = _[t].lastIndexOf(':');
        i.branch.push({
          condition: _[t].substring(0, e),
          event: Number(_[t].substring(e + 1)),
        });
      }
    }
  }
  return i;
}
function s(_) {
  let t = {
    id: _.id,
    event: _.e,
    grade: _.g || 0,
  };
  if (
    (_.p && (t.postEvent = _.p),
    _.f && (t.effect = _.f),
    _.n && (t.NoRandom = true),
    _.i && (t.include = _.i),
    _.x && (t.exclude = _.x),
    _.m && (t.format = true),
    _.b)
  ) {
    t.branch = [];
    for (let e = 0; e < _.b.length; e++) {
      let i = _.b[e],
        n = i.lastIndexOf(':');
      t.branch.push({
        condition: i.substring(0, n),
        event: Number(i.substring(n + 1)),
      });
    }
  }
  return t;
}
function a(_, t) {
  let e = {
    id: _,
    name: t.n,
    description: t.d,
    grade: t.g,
    max: t.m,
  };
  return (
    t.c && (e.condition = t.c),
    t.f && (e.effect = t.f),
    t.e && (e.exclusive = true),
    t.p && (e.points = t.p),
    t.x && (e.exclude = t.x),
    t.r &&
      ((e.replacement = {}),
      t.r.t && (e.replacement.talent = t.r.t),
      undefined !== t.r.g && (e.replacement.grade = t.r.g)),
    e
  );
}
function typed(Type, len, fallback) {
  try {
    return 'undefined' !== typeof Type ? new Type(len) : new Array(len);
  } catch (e) {
    return new Array(len);
  }
}
module.exports = {
  WEIGHT_DECODE: t,
  decodePair: e,
  decodePool: i,
  expandEvent: s,
  expandPackedEvent: n,
  expandTalent: a,
  createRepo: function (_) {
    let t = {
      _raw: Object.assign({}, _ || {}),
      _events: null,
      _talents: null,
      _achievements: null,
      // 年龄池不再解码缓存；保留空对象兼容老接口
      _poolCache: {},
    };
    let evPack = null,
      agePack = null;
    // 事件表紧凑化：id/偏移/文本各存一份连续内存，原 JSON 数组与每条字符串立即释放
    function packEvents(raw) {
      let n = raw.i.length,
        ids = raw.i,
        maxId = n ? ids[n - 1] : 0;
      if (maxId <= 65535 && 'undefined' !== typeof Uint16Array) ids = new Uint16Array(raw.i);
      let tAll = raw.t.join(''),
        mAll = raw.m.join(''),
        tOff = tAll.length <= 65535 ? typed(Uint16Array, n + 1) : typed(Uint32Array, n + 1),
        mOff = mAll.length <= 65535 ? typed(Uint16Array, n + 1) : typed(Uint32Array, n + 1),
        acc = 0,
        i;
      for (i = 0; i < n; i++) {
        tOff[i] = acc;
        acc += raw.t[i].length;
      }
      tOff[n] = acc;
      acc = 0;
      for (i = 0; i < n; i++) {
        mOff[i] = acc;
        acc += raw.m[i].length;
      }
      mOff[n] = acc;
      return { ids: ids, tAll: tAll, mAll: mAll, tOff: tOff, mOff: mOff };
    }
    // 年龄池紧凑化：事件 token 建全局字典（2723 个），每个池用 1 个字符表示 token，分隔符用 \x00
    // 原始 42,312 个 token（约 292KB 字符串）压到约 85KB，且抽事件时直接读紧凑编码，不用再逐字符解析数字
    function packAges(raw) {
      let pools = raw.p || [],
        nPools = pools.length,
        tokMap = {},
        tokList = [],
        tokIds = [],
        tokWs = [],
        wMap = {},
        wVals = [],
        chunks = [],
        codes = [],
        maxTokId = 0,
        flatLen = 0,
        CHUNK = 2048,
        poolOff = typed(Uint16Array, nPools + 1);
      function pushCode(c) {
        codes.push(c);
        flatLen++;
        if (codes.length >= CHUNK) {
          chunks.push(String.fromCharCode.apply(null, codes));
          codes.length = 0;
        }
      }
      for (let pi = 0; pi < nPools; pi++) {
        poolOff[pi] = flatLen;
        let str = pools[pi] || '',
          segs = str.split('|');
        for (let si = 0; si < segs.length; si++) {
          if (si > 0) pushCode(0);
          let parts = segs[si].split(',');
          for (let qi = 0; qi < parts.length; qi++) {
            let token = parts[qi];
            if (!token) continue;
            let idx = tokMap[token];
            if (undefined === idx) {
              idx = tokList.length;
              tokMap[token] = idx;
              tokList.push(token);
              let pair = e(token),
                w = (function (tk) {
                  // 与旧 pickFromPool 的解析保持一致（*N 只取整数位，*0.1 按旧行为权重为 0）
                  let k = 0,
                    L = tk.length,
                    ch;
                  while (k < L && (ch = tk.charCodeAt(k)) >= 48 && ch <= 57) k++;
                  if (k >= L) return 1;
                  ch = tk.charCodeAt(k);
                  if (ch === 42) {
                    let ww = 0;
                    k++;
                    while (k < L && (ch = tk.charCodeAt(k)) >= 48 && ch <= 57) {
                      ww = ww * 10 + (ch - 48);
                      k++;
                    }
                    return ww;
                  }
                  let v = _wmap[ch];
                  return undefined === v ? 1 : v;
                })(token);
              tokIds.push(pair[0]);
              tokWs.push(w);
              let wk = String(w);
              if (undefined === wMap[wk]) {
                wMap[wk] = wVals.length;
                wVals.push(w);
              }
            }
            pushCode(idx + 1);
          }
        }
      }
      poolOff[nPools] = flatLen;
      if (codes.length) {
        chunks.push(String.fromCharCode.apply(null, codes));
        codes.length = 0;
      }
      if (flatLen > 65535 && 'undefined' !== typeof Uint32Array) {
        let o32 = new Uint32Array(nPools + 1);
        for (let k = 0; k <= nPools; k++) o32[k] = poolOff[k];
        poolOff = o32;
      }
      let tokIdsPacked = tokIds.length && maxTokId <= 65535 && 'undefined' !== typeof Uint16Array
          ? new Uint16Array(tokIds)
          : tokIds,
        wvals = 'undefined' !== typeof Float64Array ? new Float64Array(wVals) : wVals,
        tokWIdx = wVals.length <= 255 && 'undefined' !== typeof Uint8Array ? new Uint8Array(tokWs.length) : typed(Uint16Array, tokWs.length);
      for (let k = 0; k < tokWs.length; k++) tokWIdx[k] = wMap[String(tokWs[k])] || 0;
      let maxAge = 0,
        am = raw.a || {};
      for (let k in am) if (Number(k) > maxAge) maxAge = Number(k);
      let defaultPool = undefined === am[maxAge] ? 0 : am[maxAge],
        ageMap = typed(Uint16Array, maxAge + 1);
      for (let a = 0; a <= maxAge; a++) ageMap[a] = undefined === am[a] ? defaultPool : am[a];
      return {
        packs: chunks.join(''),
        off: poolOff,
        count: nPools,
        maxAge: maxAge,
        defaultPool: defaultPool,
        ageMap: ageMap,
        tokText: tokList.join('\x01'),
        tokIds: tokIdsPacked,
        tokWIdx: tokWIdx,
        tokW: wvals,
      };
    }
    function ensureEvents() {
      if (!evPack) {
        let raw = t._raw.events || {};
        if (raw && raw.i && raw.t) {
          evPack = packEvents(raw);
          t._raw.events = null;
        }
      }
      return evPack;
    }
    function ensureAges() {
      if (!agePack) {
        let raw = t._raw.ages || {};
        if (raw && raw.p) {
          agePack = packAges(raw);
          t._raw.ages = null;
        }
      }
      return agePack;
    }
    function poolIndex(age) {
      let p = agePack;
      if (!p) return -1;
      if (age >= 0 && age <= p.maxAge) return p.ageMap[age];
      return p.defaultPool;
    }
    return (
      (t.inject = function (_) {
        if (!_) return;
        let e = Object.keys(_);
        for (let i = 0; i < e.length; i++) t._raw[e[i]] = _[e[i]];
        (_.events && ((t._events = null), (evPack = null)),
          _.talents && (t._talents = null),
          _.achievements && ((t._achievements = null), (t._achByOp = null)),
          _.ages && ((t._poolCache = {}), (agePack = null)));
      }),
      (t.hasEvents = function () {
        return !!(t._raw.events || t._events);
      }),
      (t.hasAges = function () {
        return !!(t._raw.ages || agePack);
      }),
      (t.events = function () {
        if (t._events) return t._events;
        let packed = ensureEvents(),
          raw = t._raw.events || {},
          legacy = !packed && !!(raw && raw.i && raw.t),
          o = {},
          r = [],
          CACHE_MAX = 48;
        let lookup = function (id) {
          if (!packed) return -1;
          let arr = packed.ids,
            lo = 0,
            hi = arr.length - 1;
          while (lo <= hi) {
            let mid = (lo + hi) >> 1,
              v = arr[mid];
            if (v === id) return mid;
            if (v < id) lo = mid + 1;
            else hi = mid - 1;
          }
          return -1;
        };
        let c = {
          get: function (id) {
            let hit = o[id];
            if (undefined !== hit) return hit;
            let rec = null;
            if (packed) {
              let idx = lookup(id);
              if (idx < 0) return null;
              rec = n(id, packed.tAll.substring(packed.tOff[idx], packed.tOff[idx + 1]), packed.mAll.substring(packed.mOff[idx], packed.mOff[idx + 1]));
            } else if (legacy) {
              let idx = lookupLegacy(id);
              if (idx < 0) return null;
              rec = n(id, raw.t[idx], raw.m[idx]);
            } else {
              let rr = raw[id];
              if (!rr) return null;
              rec = s(rr);
            }
            if (((o[id] = rec), r.push(id), r.length > CACHE_MAX)) {
              // 展开缓存只留最近 48 条（约 20KB），避免常驻一整池 200~300 个事件对象
              let cut = r.splice(0, 12);
              for (let k = 0; k < cut.length; k++) delete o[cut[k]];
            }
            return rec;
          },
          has: function (id) {
            if (packed) return lookup(id) >= 0;
            if (legacy) return lookupLegacy(id) >= 0;
            return !!raw[id];
          },
          ids: function () {
            if (packed) return Array.prototype.slice.call(packed.ids, 0);
            if (legacy) return raw.i.slice();
            return Object.keys(raw);
          },
          count: function () {
            if (packed) return packed.ids.length;
            if (legacy) return raw.i.length;
            return Object.keys(raw).length;
          },
          expandedCount: function () {
            return Object.keys(o).length;
          },
          release: function () {
            let keys = Object.keys(o);
            for (let k = 0; k < keys.length; k++) delete o[keys[k]];
            r.length = 0;
          },
        };
        function lookupLegacy(id) {
          let arr = raw.i,
            lo = 0,
            hi = arr.length - 1;
          while (lo <= hi) {
            let mid = (lo + hi) >> 1,
              v = arr[mid];
            if (v === id) return mid;
            if (v < id) lo = mid + 1;
            else hi = mid - 1;
          }
          return -1;
        }
        // 直接返回带 get/has/ids 的普通对象：避免每次查事件都过一层代理，Vela 引擎上更快更稳
        t._events = c;
        return t._events;
      }),
      (t.expandedEventCount = function () {
        let _ = t._events;
        return _ && _.expandedCount ? _.expandedCount() : 0;
      }),
      (t.releaseEvents = function () {
        let _ = t._events;
        _ && _.release && _.release();
      }),
      (t.talents = function () {
        if (t._talents) return t._talents;
        let _ = t._raw.talents;
        if (!_) return {};
        let e = {},
          i = Object.keys(_);
        for (let k = 0; k < i.length; k++) e[i[k]] = a(Number(i[k]), _[i[k]]);
        t._raw.talents = null; // 展开后释放原始表，避免两份常驻
        return ((t._talents = e), e);
      }),
      (t.achievements = function () {
        if (t._achievements) return t._achievements;
        let _ = t._raw.achievements;
        if (!_) return {};
        let e = {},
          i = Object.keys(_);
        for (let k = 0; k < i.length; k++)
          e[i[k]] = (function (id, src) {
            let out = {
              id: id,
              name: src.n,
              description: src.d,
              grade: src.g,
              condition: src.c,
              opportunity: src.o,
            };
            return (src.h && (out.hide = true), out);
          })(Number(i[k]), _[i[k]]);
        t._raw.achievements = null; // 展开后释放原始表
        return ((t._achievements = e), e);
      }),
      (t.achievementsByOpportunity = function (_) {
        if (!t._achByOp) {
          let all = t.achievements(),
            e = {},
            i = Object.keys(all);
          for (let k = 0; k < i.length; k++) {
            let n = all[i[k]],
              s = n.opportunity || 'TRAJECTORY';
            (e[s] || (e[s] = []), e[s].push(n));
          }
          t._achByOp = e;
        }
        return t._achByOp[_] || [];
      }),
      (t.characters = function () {
        return t._raw.characters || {};
      }),
      (t.poolString = function (age) {
        let p = ensureAges();
        if (!p) return '';
        let pi = poolIndex(age);
        if (pi < 0 || pi >= p.count) return '';
        let toks = p.tokText.split('\x01'),
          s = p.packs,
          a = p.off[pi],
          b = p.off[pi + 1],
          out = [],
          hadTok = false;
        for (let k = a; k < b; k++) {
          let code = s.charCodeAt(k);
          if (code === 0) {
            out.push('|');
            hadTok = false;
          } else {
            if (hadTok) out.push(',');
            out.push(toks[code - 1] || '');
            hadTok = true;
          }
        }
        return out.join('');
      }),
      // 每年从当前年龄的池里直接按紧凑编码抽事件：零临时数组分配，直接遍历 token 字典做加权抽样
      (t.pickFromPool = function (age, filter, rnd) {
        let p = ensureAges();
        if (!p) return null;
        let pi = poolIndex(age);
        if (pi < 0 || pi >= p.count) return null;
        let s = p.packs,
          start = p.off[pi],
          end = p.off[pi + 1],
          tokIds = p.tokIds,
          tokW = p.tokW,
          tokWIdx = p.tokWIdx,
          sum = 0,
          r = -1;
        for (let c = start; c <= end; c++) {
          let code = c < end ? s.charCodeAt(c) : 0;
          if (code === 0) {
            if (r >= 0) return r;
            sum = 0;
            r = -1;
          } else {
            let oi = code - 1,
              id = tokIds[oi];
            if (filter(id)) {
              let w = tokW[tokWIdx[oi]];
              sum += w;
              if (r < 0 || rnd() * sum < w) r = id;
            }
          }
        }
        return null;
      }),
      (t.agePool = function (age) {
        let s = t.poolString(age);
        return s ? i(s) : [[]];
      }),
      (t.maxAge = function () {
        let p = ensureAges();
        if (p) return p.maxAge;
        let raw = t._raw.ages;
        if (!raw || !raw.a) return 500;
        let max = 0,
          keys = Object.keys(raw.a);
        for (let k = 0; k < keys.length; k++) {
          let v = Number(keys[k]);
          if (v > max) max = v;
        }
        return max;
      }),
      t
    );
  },
};
