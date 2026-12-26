/**
 * saves.js — 多存档：存档一/二/三…，自动保存快照，死亡后删除
 * 每档独立 key（lr_save_1 … lr_save_6），读写互不覆盖；兼容旧版整包 lr_saves 并自动迁移
 * 同一页面内的读写操作按队列串行，避免连续保存/删除互相踩写
 */
let storage = require('@system.storage'),
  KEY = 'lr_saves',
  PREFIX = 'lr_save_',
  MAX = 6,
  CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

let chain = [],
  running = false;
function enqueue(task) {
  chain.push(task);
  if (!running) nextTask();
}
function nextTask() {
  if (!chain.length) {
    running = false;
    return;
  }
  running = true;
  let task = chain.shift();
  let done = function () {
    setTimeout(nextTask, 0);
  };
  try {
    task(done);
  } catch (e) {
    done();
  }
}
function pad(n) {
  return (n < 10 ? '0' : '') + n;
}
function formatTime(t) {
  let d = t ? new Date(t) : new Date();
  return (
    d.getFullYear() +
    '-' +
    pad(d.getMonth() + 1) +
    '-' +
    pad(d.getDate()) +
    ' ' +
    pad(d.getHours()) +
    ':' +
    pad(d.getMinutes())
  );
}
function nameOf(no) {
  return '存档' + (CN[no - 1] || String(no));
}
function normalizeSlot(s, no) {
  if (!s || 'object' != typeof s) return null;
  let n = 'number' == typeof s.no ? s.no : no;
  if (!n) return null;
  return {
    no: n,
    name: s.name || nameOf(n),
    ts: s.ts || 0,
    time: s.time || '',
    age: 'number' == typeof s.age ? s.age : 0,
    score: 'number' == typeof s.score ? s.score : -1,
    alive: false !== s.alive,
    run: s.run || null,
    snapshot: s.snapshot || null,
  };
}
function keyOf(no) {
  return PREFIX + no;
}
function parse(t) {
  if (!t) return null;
  try {
    return JSON.parse(t);
  } catch (e) {
    return null;
  }
}
function rawGet(key, cb) {
  storage.get({
    key: key,
    success: function (t) {
      cb(parse(t));
    },
    fail: function () {
      cb(null);
    },
  });
}
function rawSet(key, val, cb) {
  storage.set({
    key: key,
    value: val,
    success: function () {
      cb(true);
    },
    fail: function () {
      cb(false);
    },
  });
}
function rawDel(key, cb) {
  storage.delete({
    key: key,
    success: function () {
      cb(true);
    },
    fail: function () {
      cb(false);
    },
  });
}
/** 旧版数据（全在 lr_saves 一个 key 里）迁移到每档独立 key，写完删除旧 key */
function migrate(done) {
  rawGet(KEY, function (legacy) {
    if (!legacy || !legacy.slots || !legacy.slots.length) return done();
    let arr = legacy.slots.slice(),
      i = 0;
    let step = function () {
      if (i >= arr.length) return rawDel(KEY, done);
      let s = normalizeSlot(arr[i++], 0);
      if (!s || s.no < 1 || s.no > MAX) return step();
      // 新槽位已有数据时不覆盖（避免旧整包残留把升级后的新进度盖回去）
      rawGet(keyOf(s.no), function (exist) {
        if (exist) return step();
        rawSet(keyOf(s.no), JSON.stringify(s), step);
      });
    };
    step();
  });
}
function readAll(done) {
  let out = [],
    i = 0;
  let step = function () {
    if (i >= MAX) return done(out);
    i++;
    rawGet(keyOf(i), function (s) {
      let n = normalizeSlot(s, i);
      n && out.push(n);
      step();
    });
  };
  step();
}
module.exports = {
  KEY: KEY,
  MAX: MAX,
  nameOf: nameOf,
  formatTime: formatTime,
  list: function (cb) {
    enqueue(function (done) {
      migrate(function () {
        readAll(function (out) {
          out.sort(function (a, b) {
            return a.no - b.no;
          });
          cb(out);
          done();
        });
      });
    });
  },
  get: function (no, cb) {
    enqueue(function (done) {
      migrate(function () {
        rawGet(keyOf(no), function (s) {
          cb(normalizeSlot(s, no));
          done();
        });
      });
    });
  },
  /** 找最小的空位；全满时覆盖最旧的一档 */
  alloc: function (cb) {
    enqueue(function (done) {
      migrate(function () {
        readAll(function (out) {
          let used = {};
          for (let i = 0; i < out.length; i++) used[out[i].no] = true;
          for (let n = 1; n <= MAX; n++)
            if (!used[n]) return void (cb(n), done());
          let old = out[0];
          for (let i = 1; i < out.length; i++) if ((out[i].ts || 0) < (old.ts || 0)) old = out[i];
          cb(old.no);
          done();
        });
      });
    });
  },
  save: function (slot, cb) {
    if (!slot || 'number' != typeof slot.no || slot.no < 1 || slot.no > MAX) return void cb && cb(false);
    enqueue(function (done) {
      migrate(function () {
        let rec = {
          no: slot.no,
          name: nameOf(slot.no),
          ts: Date.now(),
          time: formatTime(),
          age: slot.age || 0,
          score: 'number' == typeof slot.score ? slot.score : -1,
          alive: true,
          run: slot.run || null,
          snapshot: slot.snapshot || null,
        };
        rawSet(keyOf(slot.no), JSON.stringify(rec), function (ok) {
          cb && cb(ok);
          done();
        });
      });
    });
  },
  remove: function (no, cb) {
    enqueue(function (done) {
      migrate(function () {
        rawDel(keyOf(no), function (ok) {
          cb && cb(ok);
          done();
        });
      });
    });
  },
  clear: function (cb) {
    enqueue(function (done) {
      let i = 0;
      let step = function () {
        if (i >= MAX) return rawDel(KEY, function () { cb && cb(true); done(); });
        i++;
        rawDel(keyOf(i), step);
      };
      step();
    });
  },
};
