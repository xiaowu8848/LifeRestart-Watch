/**
 * cond.js — 条件表达式解析与判定（内存优先版）
 * 原来的实现会把每条条件解析成 token 树、再编译成一堆闭包并长期缓存；
 * 实际游玩时 1700+ 事件累计编译缓存很容易占到几百 KB~1MB，手表内存紧张时会拖慢/卡死。
 * 现在改为「不缓存的直接扫描求值」：表达式很短（平均 18 字符），边扫边判，零数组/闭包分配。
 * 支持语法：& | ( ) 以及叶子 KEY>N、KEY<N、KEY>=N、KEY<=N、KEY=N、KEY!=N、KEY?[...]、KEY![...]
 * 与旧实现保持完全一致的真值语义（左到右短路、marks / 数组 / 标量三种字段类型）。
 */
let _s = '',
  _p = 0,
  _n = 0,
  _st = null;
// 权重后缀单字符 → 权重值（与旧 WEIGHT_DECODE 一致）
let _w = {};
(function () {
  let t = {
    a: 1, b: 10, c: 100, d: 1e3, e: 1e4, f: 1e5, g: 1e6, h: 1e7, i: 1e8,
    j: 2, k: 3, l: 4, m: 5, n: 50, o: 500, p: 5e3,
    q: 20, r: 200, s: 2e3, t: 30, u: 300, v: 40, w: 400, x: 15, y: 25,
  };
  for (let k in t) _w[k.charCodeAt(0)] = t[k];
})();
function readNum() {
  let neg = false,
    c = _s.charCodeAt(_p);
  if (c === 45) {
    neg = true;
    _p++;
  }
  let v = 0;
  while (_p < _n) {
    c = _s.charCodeAt(_p);
    if (c >= 48 && c <= 57) {
      v = v * 10 + (c - 48);
      _p++;
    } else break;
  }
  return neg ? -v : v;
}
function inArray(arr, v) {
  for (let i = 0; i < arr.length; i++) if (arr[i] == v) return true;
  return false;
}
function isMarks(h) {
  return h && 'function' == typeof h.has && 'number' == typeof h.size;
}
function leaf() {
  let st = _p,
    c;
  while (_p < _n) {
    c = _s.charCodeAt(_p);
    if (c >= 65 && c <= 90) _p++;
    else break;
  }
  let key = _s.substring(st, _p);
  let op1 = _s.charCodeAt(_p++),
    op2 = 0;
  if ((op1 === 33 || op1 === 60 || op1 === 62 || op1 === 61) && _s.charCodeAt(_p) === 61) {
    op2 = 61;
    _p++;
  }
  let h = _st[key];
  // 数组右值 [...]
  if (_s.charCodeAt(_p) === 91) {
    _p++;
    let found = false;
    while (_p < _n) {
      c = _s.charCodeAt(_p);
      if (c === 93) {
        _p++;
        break;
      }
      if (c === 44) {
        _p++;
        continue;
      }
      let v = readNum();
      if (!found) {
        if (isMarks(h)) found = !!h.has(v);
        else if (Array.isArray(h)) found = inArray(h, v);
        else if (null != h && h == v) found = true;
      }
    }
    if (op1 === 63 && !op2) return found; // ?
    if (op1 === 33 && !op2) return !found; // !
    if (op1 === 33 && op2 === 61) return !found; // !=
    if (op1 === 61 && !op2) return found; // =
    return false;
  }
  // 标量右值
  let val = readNum();
  if (op1 === 62) {
    let x = null == h ? 0 : h;
    return op2 ? x >= val : x > val;
  }
  if (op1 === 60) {
    let x = null == h ? 0 : h;
    return op2 ? x <= val : x < val;
  }
  if (op1 === 61 && !op2) {
    if (isMarks(h)) return !!h.has(val);
    if (Array.isArray(h)) return inArray(h, val);
    return (null == h ? 0 : h) == val;
  }
  if (op1 === 33 && op2 === 61) {
    if (isMarks(h)) return !h.has(val);
    if (Array.isArray(h)) return !inArray(h, val);
    return (null == h ? 0 : h) != val;
  }
  if (op1 === 63 && !op2) return false; // ? 对标量右值恒 false（与旧实现一致）
  if (op1 === 33 && !op2) return true; // ! 对标量右值恒 true（与旧实现一致）
  return false;
}
function term() {
  if (_p >= _n) return true;
  let c = _s.charCodeAt(_p);
  if (c === 40) {
    _p++;
    let r = expr();
    if (_p < _n && _s.charCodeAt(_p) === 41) _p++;
    return r;
  }
  if (c === 41) return true;
  return leaf();
}
function expr() {
  let r = term();
  while (_p < _n) {
    let c = _s.charCodeAt(_p);
    if (c === 38) {
      _p++;
      let v = term();
      r = r && v;
    } else if (c === 124) {
      _p++;
      let v = term();
      r = r || v;
    } else break;
  }
  return r;
}
function check(state, exprStr) {
  if (!exprStr) return false;
  _s = exprStr;
  _n = exprStr.length;
  _p = 0;
  _st = state;
  let r = expr();
  _s = '';
  _st = null;
  return r;
}
module.exports = {
  compile: function (exprStr) {
    return function (state) {
      return check(state, exprStr);
    };
  },
  check: check,
  cacheSize: function () {
    return 0;
  },
  arrayCacheSize: function () {
    return 0;
  },
  parseMarks: function (arr) {
    let m = {};
    if (Array.isArray(arr)) for (let i = 0; i < arr.length; i++) m[arr[i]] = 1;
    return m;
  },
  toMarks: function (e) {
    let m = {};
    if (Array.isArray(e)) for (let i = 0; i < e.length; i++) m[e[i]] = 1;
    return m;
  },
  WEIGHT: _w,
};