/**
 * notice.js — AstroBox 版本公告的一次性提示（file 标记位）
 * 反编译自 RPK bundle module #369
 */
let e = require('@system.file'),
  n = 'internal://files/lrab',
  i = n + '/notice.flag';
function r(t) {
  e.mkdir({
    uri: n,
    recursive: true,
    success: function () {
      t();
    },
    fail: function () {
      t();
    },
  });
}
module.exports = {
  NOTICE_TEXT:
    '此版为 AstroBox 用户专属版，使用 release 签名，包名与原在表盘自定义工具上发布的人生重开模拟器不同，数据不互通。如您为原表盘自定义用户，请前往表盘自定义进行更新，感谢配合！',
  hasShown: function (t) {
    r(function () {
      e.access({
        uri: i,
        success: function () {
          t(true);
        },
        fail: function () {
          t(false);
        },
      });
    });
  },
  markShown: function (t) {
    r(function () {
      e.writeText({
        uri: i,
        text: '1',
        success: function () {
          t && t(true);
        },
        fail: function () {
          t && t(false);
        },
      });
    });
  },
};
