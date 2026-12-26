/**
 * resource.js — 资源加载：从 /resources/*.txt 读取并解析数据表
 * 反编译自 RPK bundle module #425
 */
let t = require('@system.file'),
  e = '/resources/',
  i = {};
function n(_, n) {
  if (i[_])
    return void setTimeout(function () {
      n(i[_]);
    }, 0);
  let a = e + _ + '.txt';
  t.readText({
    uri: a,
    success: function (t) {
      let e = null;
      if (t && 'string' == typeof t.text)
        try {
          e = JSON.parse(t.text);
        } catch (t) {
          n(null, {
            name: _,
            uri: a,
            code: 'parse',
            msg: t.message || String(t),
          });
          return;
        }
      (e && (i[_] = e),
        n(
          e,
          e
            ? null
            : {
                name: _,
                uri: a,
                code: 'empty',
              },
        ));
    },
    fail: function (t, e) {
      n(null, {
        name: _,
        uri: a,
        code: e,
        msg: 'string' == typeof t ? t : '',
      });
    },
  });
}
function o() {
  let _ = Object.keys(i);
  for (let t = 0; t < _.length; t++) delete i[_[t]];
}
module.exports = {
  DIR: e,
  load: n,
  describeError: function (_) {
    if (!_) return '未知错误';
    let t = (_.name || '?') + ' @ ' + (_.uri || '?') + ' code=' + (undefined === _.code ? '?' : _.code);
    return (_.msg && (t = t + ' ' + _.msg), t);
  },
  loadAll: function (_, t) {
    let e = {},
      i = null,
      a = 0;
    0 === _.length
      ? t(e)
      : (function o() {
          if (a >= _.length) return void t(i ? null : e, i);
          let r = _[a++];
          n(r, function (_, t) {
            (_
              ? (e[r] = _)
              : i ||
                (i = t || {
                  name: r,
                }),
              setTimeout(o, 0));
          });
        })();
  },
  isLoaded: function (_) {
    for (let t = 0; t < _.length; t++) if (!i[_[t]]) return false;
    return true;
  },
  clear: o,
  release: function (_) {
    if (!_) return void o();
    for (let t = 0; t < _.length; t++) delete i[_[t]];
  },
};
