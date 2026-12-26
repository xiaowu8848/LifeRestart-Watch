/**
 * repo.js — 存档：profile 与 run 的读写、归一化
 * 反编译自 RPK bundle module #768
 */
let r = require('@system.storage'),
  i = require('./game'),
  a = 'lr_profile',
  s = 'lr_run',
  o = null;
function c(e) {
  let t = i.createProfile();
  return e && 'object' == typeof e
    ? {
        times: 'number' == typeof e.times ? e.times : 0,
        locked: Array.isArray(e.locked) ? e.locked.slice() : null,
        talents: Array.isArray(e.talents) ? e.talents.slice() : [],
        events: Array.isArray(e.events) ? e.events : [],
        achievements: Array.isArray(e.achievements) ? e.achievements : [],
        highest: e.highest || null,
        lowest: e.lowest || null,
      }
    : t;
}
module.exports = {
  KEY_RUN: s,
  setRepoData: function (e) {
    o = e;
  },
  takeRepoData: function () {
    return o;
  },
  clearRepoData: function () {
    o = null;
  },
  saveRun: function (e, t) {
    r.set({
      key: s,
      value: JSON.stringify(e || {}),
      success: function () {
        t && t(true);
      },
      fail: function () {
        t && t(false);
      },
    });
  },
  loadRun: function (e) {
    r.get({
      key: s,
      success: function (t) {
        let n = null;
        if (t)
          try {
            n = JSON.parse(t);
          } catch (e) {
            n = null;
          }
        e(n);
      },
      fail: function () {
        e(null);
      },
    });
  },
  clearRun: function (e) {
    r.delete({
      key: s,
      success: function () {
        e && e(true);
      },
      fail: function () {
        e && e(false);
      },
    });
  },
  loadProfile: function (e) {
    r.get({
      key: a,
      success: function (t) {
        let n = null;
        if (t)
          try {
            n = JSON.parse(t);
          } catch (e) {
            n = null;
          }
        e(c(n));
      },
      fail: function () {
        e(c(null));
      },
    });
  },
  saveProfile: function (e, t) {
    r.set({
      key: a,
      value: JSON.stringify(e),
      success: function () {
        t && t(true);
      },
      fail: function () {
        t && t(false);
      },
    });
  },
  resetProfile: function (e) {
    r.delete({
      key: a,
      success: function () {
        e && e(true);
      },
      fail: function () {
        e && e(false);
      },
    });
  },
  normalizeProfile: c,
};
