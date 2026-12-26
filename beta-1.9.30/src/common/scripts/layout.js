/**
 * layout.js — 多机型屏幕识别（designWidth=432 统一画布）
 * 支持：矩形 432×514（红米 Watch 5/6）、高矩形 336×480（手环 9 Pro/10 Pro）、
 * 胶囊屏 192×490 / 212×520（手环 9/10/11）、圆形 466×466 / 480×480（Watch S4/S5）。
 * CSS 侧用 Vela 原生 @media (shape: ...) 与 dp 宽度做布局；
 * 这里只把模式与文字区尺寸提供给需要动态计算字号/虚拟列表行高的页面。
 */
let dev = null;
try { dev = require('@system.device'); } catch (e) { dev = null; }
let cached = null;

function parse(r) {
  r = r || {};
  let w = Number(r.screenWidth) || 432;
  let h = Number(r.screenHeight) || 514;
  let shape = String(r.screenShape || '').toLowerCase();
  let mode;
  if (shape === 'circle') mode = 'circle';
  else if (shape === 'pill-shaped' || shape === 'pill') mode = 'pill';
  else if (w > 0 && w < 400) mode = 'tall';
  else mode = 'rect';
  return {
    mode: mode,
    width: w,
    height: h,
    density: Number(r.screenDensity) || 2,
    shape: shape || (mode === 'rect' ? 'rect' : mode === 'tall' ? 'rect' : mode),
    // designWidth=432 时，实际 CSS 视口宽 432、高按屏幕宽高比换算
    vw: 432,
    vh: Math.round((h * 432) / w),
  };
}

function fallback() {
  return parse({ screenWidth: 432, screenHeight: 514, screenShape: 'rect', screenDensity: 2 });
}

function detect(cb) {
  if (cached) {
    cb && cb(cached);
    return cached;
  }
  let done = false;
  const finish = (p) => {
    if (done) return;
    done = true;
    if (!cached) cached = p;
    cb && cb(cached);
  };
  try {
    if (dev && dev.getInfo) {
      dev.getInfo({
        success: function (r) {
          finish(parse(r));
        },
        fail: function () {
          finish(fallback());
        },
      });
    } else finish(fallback());
  } catch (e) {
    finish(fallback());
  }
  return cached || fallback();
}

function current() {
  return cached || fallback();
}
function reset() {
  cached = null;
}

function clampInt(v, lo, hi) {
  v = Math.round(v);
  return v < lo ? lo : v > hi ? hi : v;
}

/** 人生页文字区尺寸：与各模式 CSS 保持一致 */
function lifeMetrics(mode) {
  if (mode === 'pill') {
    return {
      textW: 340,
      bodyH: 294,
      propBase: 24,
      postH: 74, postBlock: 82, postSizes: [26, 24, 22, 20], postBase: 24,
      effH: 40, effBlock: 34, effFont: 22, effChars: 30,
      achH: 64, achBlock: 72, achSizes: [22, 20, 18], achBase: 20,
      mainSizes: [44, 40, 36, 33, 30, 28, 26, 24, 22, 20, 18],
    };
  }
  if (mode === 'circle') {
    return {
      textW: 280,
      bodyH: 126,
      propBase: 11,
      postH: 34, postBlock: 38, postSizes: [15, 14, 13, 12], postBase: 14,
      effH: 24, effBlock: 24, effFont: 14, effChars: 34,
      achH: 26, achBlock: 30, achSizes: [13, 12, 11], achBase: 13,
      mainSizes: [20, 19, 18, 17, 16, 15, 14, 13, 12],
    };
  }
  if (mode === 'tall') {
    return {
      textW: 348,
      bodyH: 309,
      propBase: 20,
      postH: 54, postBlock: 62, postSizes: [19, 17, 15], postBase: 19,
      effH: 30, effBlock: 32, effFont: 22, effChars: 32,
      achH: 46, achBlock: 54, achSizes: [18, 16], achBase: 18,
      mainSizes: [26, 24, 22, 20, 18, 17, 16, 15, 14, 13, 12],
    };
  }
  return {
    textW: 336,
    bodyH: 240,
    propBase: 20,
    postH: 44, postBlock: 52, postSizes: [19, 17, 15], postBase: 19,
    effH: 28, effBlock: 34, effFont: 20, effChars: 38,
    achH: 42, achBlock: 50, achSizes: [18, 16], achBase: 18,
    mainSizes: [26, 24, 22, 20, 18, 17, 16, 15, 14, 13, 12],
  };
}

/** 虚拟列表行高（与各模式 CSS 卡片高度一致） */
function listRow(mode, kind) {
  if (kind === 'cheat') {
    return mode === 'pill' ? 90 : mode === 'circle' ? 46 : mode === 'tall' ? 74 : 64;
  }
  if (kind === 'achv') {
    return mode === 'pill' ? 104 : mode === 'circle' ? 54 : mode === 'tall' ? 70 : 64;
  }
  // pick
  return mode === 'pill' ? 120 : mode === 'circle' ? 58 : 89;
}

module.exports = {
  parse: parse,
  detect: detect,
  current: current,
  reset: reset,
  lifeMetrics: lifeMetrics,
  listRow: listRow,
  clampInt: clampInt,
};
