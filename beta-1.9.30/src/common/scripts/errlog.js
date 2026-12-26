/**
 * errlog.js — 错误记录：把异常写入 storage，供设置页回看
 * 反编译自 RPK bundle module #277
 */
let t = require('@system.storage'),
  e = 'lr_last_error';
function i(_, i) {
  let n = '';
  i && ((n = i.message || String(i)), i.stack && (n = n + ' | ' + String(i.stack).slice(0, 200)));
  let s = {
    tag: _,
    msg: n,
    at: Date.now(),
  };
  try {
    t.set({
      key: e,
      value: JSON.stringify(s),
      success: function () {},
      fail: function () {},
    });
  } catch (_) {}
  return s;
}
module.exports = {
  KEY_LAST_ERROR: e,
  record: i,
  lastError: function (_) {
    t.get({
      key: e,
      success: function (t) {
        let e = null;
        if (t)
          try {
            e = JSON.parse(t);
          } catch (_) {
            e = null;
          }
        _(e);
      },
      fail: function () {
        _(null);
      },
    });
  },
  clearLastError: function () {
    t.delete({
      key: e,
      success: function () {},
      fail: function () {},
    });
  },
  guard: function (_, t, e) {
    try {
      let n = t();
      if (false === n) {
        let t = i(_, Error('返回 false'));
        return (e && e(t), false);
      }
      return true;
    } catch (n) {
      let t = i(_, n);
      return (e && e(t), false);
    }
  },
};
