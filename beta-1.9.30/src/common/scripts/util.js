/**
 * util.js — 通用工具：随机数、按权重抽取、洗牌、字符串格式化
 * 反编译自 RPK bundle module #198
 */
function t(e, t) {
  if ((undefined === e && (e = 1), undefined === t && (t = 0), e < t)) {
    let n = e;
    ((e = t), (t = n));
  }
  return Math.floor(Math.random() * (e - t + 1)) + t;
}
module.exports = {
  random: t,
  pick: function (e) {
    return e && 0 !== e.length ? e[t(e.length - 1, 0)] : null;
  },
  pickWeight: function (e) {
    if (!e || 0 === e.length) return null;
    let n = 0;
    for (let t = 0; t < e.length; t++) n += e[t][1];
    if (n <= 0) return null;
    let r = t(n - 1, 0);
    for (let t = 0; t < e.length; t++) {
      let n = e[t][1];
      if (r < n) return e[t][0];
      r -= n;
    }
    return null;
  },
  sum: function (e) {
    let t = 0;
    for (let n = 0; n < e.length; n++) t += e[n];
    return t;
  },
  shuffle: function (e) {
    let n = e.slice();
    for (let e = n.length - 1; e > 0; e--) {
      let r = t(e, 0),
        i = n[e];
      ((n[e] = n[r]), (n[r] = i));
    }
    return n;
  },
  format: function (e, t) {
    return e
      ? e.replace(/\{([^}]+)\}/g, function (e, n) {
          let r = t(n);
          return null == r ? e : String(r);
        })
      : '';
  },
};
