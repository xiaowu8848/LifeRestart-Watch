/**
 * prefs.js — 用户偏好：常亮、震动、自动播放
 * 反编译自 RPK bundle module #942
 */
let n = require('@system.storage'),
  i = require('@system.vibrator'),
  r = 'lr_prefs',
  s = null;
function l(t) {
  n.get({
    key: r,
    success: function (e) {
      let n = null;
      if (e)
        try {
          n = JSON.parse(e);
        } catch (t) {
          n = null;
        }
      t((s = o(n)));
    },
    fail: function () {
      t((s = o(null)));
    },
  });
}
function o(t) {
  let e = t && 'object' == typeof t ? t : {};
  return {
    keepScreenOn: true === e.keepScreenOn,
    vibrateOn: false !== e.vibrateOn,
    autoPlay: false !== e.autoPlay,
    speed: 'number' == typeof e.speed && e.speed >= 0 && e.speed <= 3 ? e.speed : 0,
    bgRun: true === e.bgRun,
  };
}
module.exports = {
  KEY: r,
  DEFAULTS: {
    keepScreenOn: false,
    vibrateOn: true,
    autoPlay: true,
    speed: 0,
    bgRun: false,
  },
  SPEED_YEARS: [1, 2, 5, 8],
  SPEED_NAMES: ['正常', '快速', '高速', '极速'],
  load: l,
  save: function (t, e) {
    l(function (i) {
      let a = {
        keepScreenOn: undefined !== t.keepScreenOn ? t.keepScreenOn : i.keepScreenOn,
        vibrateOn: undefined !== t.vibrateOn ? t.vibrateOn : i.vibrateOn,
        autoPlay: undefined !== t.autoPlay ? t.autoPlay : i.autoPlay,
        speed: undefined !== t.speed ? t.speed : i.speed,
        bgRun: undefined !== t.bgRun ? t.bgRun : i.bgRun,
      };
      ((s = a),
        n.set({
          key: r,
          value: JSON.stringify(a),
          success: function () {
            e && e(true);
          },
          fail: function () {
            e && e(false);
          },
        }));
    });
  },
  vibrate: function (t) {
    if (!s || false !== s.vibrateOn)
      try {
        i.vibrate({
          mode: t || 'short',
        });
      } catch (t) {}
  },
  prepare: function () {
    l(function () {});
  },
};
