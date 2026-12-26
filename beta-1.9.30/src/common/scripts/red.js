/**
 * red.js — 红色天赋（grade 4）：开局结算、逐年钩子、事件过滤、死亡判定
 * 红色天赋不复用 grade.js 的通用 effect（m 统一给 0），效果全部在这里实现，
 * 因为「锁数值」「指定年龄触发」「免死」「按概率活到 500 岁」都不是纯加减能表达的。
 */
const ID = {
  FAMILY: 9001, // 全家福
  XIUXIAN: 9002, // 修仙世家
  IMMUNE: 9003, // 疾病免疫
  RUIN: 9004, // 天崩开局
  HELL: 9005, // 大闹地府
  FOOL: 9006, // 傻人有傻福
  SUPER: 9007, // 超绝属性
  BROKEN: 9008, // 妻离子散
  REFORM: 9009, // 思想改革
  VICE: 9010, // 吃喝嫖赌
  CURSE: 9011, // 聪明之灾
  KIDNEY: 9012, // 肾虚
  DROPOUT: 9013, // 辍学早恋
  REBORN: 9014, // 还童返老
  SPENDER: 9015, // 败家子
};
const ALL = [
  ID.FAMILY,
  ID.XIUXIAN,
  ID.IMMUNE,
  ID.RUIN,
  ID.HELL,
  ID.FOOL,
  ID.SUPER,
  ID.BROKEN,
  ID.REFORM,
  ID.VICE,
  ID.CURSE,
  ID.KIDNEY,
  ID.DROPOUT,
  ID.REBORN,
  ID.SPENDER,
];
const KEYS = ['charm', 'intelligence', 'strength', 'money', 'spirit'];

function has(list, id) {
  return !!list && list.indexOf(id) >= 0;
}
function clamp(v) {
  return v > 99999 ? 99999 : v < -9999 ? -9999 : v;
}
function apply(state, add, set) {
  let p = state.props.current;
  if (set && undefined !== set.age) {
    p.age = set.age;
    if (p.age > state.props.highest.age) state.props.highest.age = p.age;
    if (p.age < state.props.lowest.age) state.props.lowest.age = p.age;
  }
  if (set)
    for (let i = 0; i < KEYS.length; i++) {
      let k = KEYS[i];
      if (undefined !== set[k]) {
        p[k] = set[k];
        if (p[k] > state.props.highest[k]) state.props.highest[k] = p[k];
        if (p[k] < state.props.lowest[k]) state.props.lowest[k] = p[k];
      }
    }
  if (add)
    for (let i = 0; i < KEYS.length; i++) {
      let k = KEYS[i];
      if (undefined !== add[k] && 0 !== add[k]) {
        p[k] = clamp(p[k] + add[k]);
        if (p[k] > state.props.highest[k]) state.props.highest[k] = p[k];
        if (p[k] < state.props.lowest[k]) state.props.lowest[k] = p[k];
      }
    }
}
/** 开局：返回要显示的提示行，并直接把 flags 挂到 state 上 */
function onStart(state, talents, mode, conflicts) {
  let flags = (state.redFlags = state.redFlags || {}),
    lines = [],
    ruin = has(talents, ID.RUIN),
    add = {},
    set = {};
  flags.list = (talents || []).filter(function (t) {
    return ALL.indexOf(t) >= 0;
  });
  // 互斥天赋（如 生而为男 + 生而为女）不再冲突致死：照常共存、照常生活
  if (conflicts && conflicts.length) {
    flags.conflictSafe = true;
    flags.conflictPairs = conflicts;
    lines.push('【天赋共存】相冲的天赋在你身上和平共处，这一世照常生活。');
  }
  // 天崩开局：先归零，后面再叠别的
  if (ruin) {
    for (let i = 0; i < KEYS.length; i++) set[KEYS[i]] = 0;
    flags.ruin = true;
    lines.push('【天崩开局】天赋归零，家人尽亡，世上只剩你一个。');
  }
  if (has(talents, ID.FAMILY)) {
    flags.familySafe = true;
    lines.push('【全家福】这一世家人替你挡灾，除了你自己，谁都不会死。');
  }
  if (has(talents, ID.XIUXIAN)) {
    flags.xiuxian = true;
    // 练气阶段不再设隐藏寿元上限：像普通人一样一直走到自然死亡
    delete flags.xiuxianNormal;
    delete flags.xiuxianLife;
    delete flags.xiuxianEnd;
    lines.push('【修仙世家】修仙就是练武，你从练气开始，日复一日磨炼筋骨。');
  }
  if (has(talents, ID.IMMUNE)) {
    flags.immune = true;
    lines.push('【疾病免疫】百病不侵，唯独艾滋拿你没办法。');
  }
  if (has(talents, ID.HELL)) {
    flags.hell = true;
    if (Math.random() < 0.09) {
      flags.hellWin = true;
      lines.push('【大闹地府】你闯进地府大闹一场，判官许你活到五百岁。');
    } else {
      flags.hellLose = true;
      flags.hellDieAge = 20 + Math.floor(Math.random() * 30);
      lines.push('【大闹地府】你闯进地府大闹一场，被鬼差记了名字……');
    }
  }
  if (!ruin) {
    if (has(talents, ID.FOOL)) {
      add.intelligence = -99;
      add.money = 99;
      lines.push('【傻人有傻福】脑子不太好使，家里倒是有钱。');
    }
    if (has(talents, ID.SUPER)) {
      add.charm = 99;
      add.intelligence = 99;
      add.strength = 99;
      add.money = 99;
      lines.push('【超绝属性】开局四项属性各 +99，天生就是挂。');
    }
    if (has(talents, ID.CURSE)) {
      add.intelligence = 99;
      add.strength = -99;
      lines.push('【聪明之灾】智力拉满，身体垮掉。');
    }
    if (has(talents, ID.SPENDER)) {
      flags.spender = true;
      set.money = 99;
      lines.push('【败家子】开局家境 99，但每年家境 -2。');
    }
  }
  if (has(talents, ID.BROKEN)) {
    flags.broken = true;
    lines.push('【妻离子散】你娶了妻，也终将一个人走。');
  }
  if (has(talents, ID.REFORM)) {
    flags.lockMC = true;
    set.money = 0;
    set.charm = 0;
    lines.push('【思想改革】你决定一辈子种田，财富和颜值从此锁死在 0。');
  }
  if (has(talents, ID.VICE)) {
    flags.vice = true;
    lines.push('【吃喝嫖赌】十八岁以后，家里每年少一点钱。');
  }
  if (has(talents, ID.KIDNEY)) {
    flags.kidney = true;
    lines.push('【肾虚】手艺活太勤，体质一年不如一年。');
  }
  if (has(talents, ID.DROPOUT)) {
    flags.dropout = true;
    lines.push('【辍学早恋】书没念完，恋爱倒是谈得早。');
  }
  apply(state, add, set);
  if (ruin)
    // 天崩开局：其他人的天赋一并作废
    (function () {
      let tt = state.talentTriggers || {};
      for (let i = 0; i < (talents || []).length; i++) tt[talents[i]] = 999;
      state.talentTriggers = tt;
    })();
  return lines;
}
/** 事件过滤：true 表示这个事件可以被抽到。
 *  判定结果（家人死亡/疾病）按事件对象缓存位掩码：事件对象本身最多缓存 320 个，
 *  不再用全局字符串 key 缓存（原来能攒到 4000 条，白占内存）。 */
let FAMILY_RE = /(父|母|爸|妈|爷|奶|姥|外公|外婆|哥|姐|弟|妹|妻|丈夫|儿|子|女|家人|全家)[^。！？]{0,8}(去世|死了|死|走了|没了|离世|丧|车祸|重病|病危|病逝|遇难)/,
  ILL_RE = /病|癌|瘟|疫|流感|肺|肝|肾|糖尿|中风|瘫|瞎|聋|艾滋/;
function denyMask(ev) {
  if (undefined !== ev._deny) return ev._deny;
  let text = ev.event || '',
    m = 0;
  if (FAMILY_RE.test(text)) m |= 1;
  if (!/艾滋/.test(text) && ILL_RE.test(text)) m |= 2;
  ev._deny = m;
  return m;
}
function allowEvent(ev, state) {
  if (!ev) return true;
  let flags = (state && state.redFlags) || {},
    fam = !!flags.familySafe,
    imm = !!flags.immune;
  if (!fam && !imm) return true;
  let m = denyMask(ev);
  if (fam && (m & 1)) return false;
  if (imm && (m & 2)) return false;
  return true;
}
/** 每年推进前：数值修正 + 剧情 */
function beforeYear(state, age) {
  let flags = state.redFlags || {},
    add = {},
    set = {},
    lines = [];
  if (flags.lockMC) {
    set.money = 0;
    set.charm = 0;
  }
  if (flags.vice && age >= 18) {
    add.money = -1;
    if (age === 18) lines.push('【吃喝嫖赌】十八岁，你学会了花钱。');
  }
  if (flags.kidney) {
    add.strength = -1;
    if (age === 15) lines.push('【肾虚】你开始觉得腰有点空。');
  }
  if (flags.broken) {
    if (30 === age && !flags.broken1) {
      flags.broken1 = true;
      add.spirit = -10;
      add.charm = -5;
      lines.push('【妻离子散】妻子跟人走了，你净身出户。');
    }
    if (35 === age && !flags.broken2) {
      flags.broken2 = true;
      add.spirit = -20;
      lines.push('【妻离子散】孩子走在你前面，白发人送黑发人。');
    }
  }
  if (flags.dropout) {
    if (12 === age && !flags.drop1) {
      flags.drop1 = true;
      add.spirit = 5;
      lines.push('【辍学早恋】十二岁，你有女朋友了。');
    }
    if (14 === age && !flags.drop2) {
      flags.drop2 = true;
      add.spirit = -5;
      add.money = -5;
      lines.push('【辍学早恋】十四岁，你当爹了。');
    }
    if (16 === age && !flags.drop3) {
      flags.drop3 = true;
      add.spirit = -20;
      add.money = -20;
      add.charm = -10;
      lines.push('【辍学早恋】十六岁，因强奸罪被抓，判了十年。');
    }
  }
  if (flags.xiuxian) {
    if (6 === age && !flags.xiuxianStart) {
      flags.xiuxianStart = true;
      lines.push('【修仙世家】六岁，你开始站桩练武，正式踏入练气。');
    }
    if (age >= 6) add.strength = (add.strength || 0) + 1;
  }
  // 败家子：每年家境 -2（放在最后累加，和其他天赋的加减叠加）
  if (flags.spender && age >= 1) add.money = (add.money || 0) - 2;
  apply(state, add, set);
  return lines;
}
/** 每年推进后：大闹地府的生死判定；返回 true 表示今年必须死 */
function afterYear(state, age) {
  let flags = state.redFlags || {},
    lines = [],
    die = false,
    add = {},
    set = {};
  if (flags.lockMC) {
    set.money = 0;
    set.charm = 0;
  }
  if (flags.hellLose && !flags.hellDone && age >= flags.hellDieAge) {
    flags.hellDone = true;
    die = true;
    lines.push('【大闹地府】鬼差找上门来，把命收了回去。');
  }
  if (flags.hellWin && age >= 500 && !flags.hellDone) {
    // 五百年大限只是销去死籍：不再强制归零寿命，之后按正常阳寿继续活
    flags.hellDone = true;
    lines.push('【大闹地府】五百岁大限已过，判官销了死籍，往后你的命只由阳寿决定。');
  }
  apply(state, add, set);
  return { die: die, lines: lines };
}
/** 本该死了但被红天赋保下来时调用，返回 true 表示免死 */
function saveFromDeath(state) {
  let flags = state.redFlags || {},
    age = state.props.current.age;
  if (flags.hellWin && (!flags.hellDone || age <= 500)) return true;
  return false;
}
function saveLine(state) {
  let flags = state.redFlags || {},
    age = state.props.current.age;
  if (flags.hellWin && (!flags.hellDone || age <= 500))
    return age >= 500
      ? '【大闹地府】五百年大限已过，你又从地府走了回来。'
      : '【大闹地府】鬼差不敢收你，你又从地府走了回来。';
  return '';
}
/** 还童返老：死亡时触发一次，91% 返老还童变回 78 岁（生命恢复为 1），9% 正常死亡；返回 { saved, line } */
function rebornFromDeath(state) {
  let flags = state.redFlags || {},
    p = state.props,
    age = p.current.age;
  if (flags.rebornDone || !(flags.list && flags.list.indexOf(ID.REBORN) >= 0)) return { saved: false, line: '' };
  flags.rebornDone = true;
  if (Math.random() < 0.91) {
    flags.reborn = true;
    state.life = 1;
    if (p && p.current) {
      p.current.age = 78;
      if (p.highest && 78 > p.highest.age) p.highest.age = 78;
      if (p.lowest && 78 < p.lowest.age) p.lowest.age = 78;
    }
    return { saved: true, line: '【还童返老】你本该就此死去，却返老还童变回七十八岁，重活一世。' };
  }
  return { saved: false, line: '【还童返老】这次没能还童返老，你平静地走了。' };
}
module.exports = {
  ID: ID,
  ALL: ALL,
  has: has,
  onStart: onStart,
  allowEvent: allowEvent,
  beforeYear: beforeYear,
  afterYear: afterYear,
  saveFromDeath: saveFromDeath,
  saveLine: saveLine,
  rebornFromDeath: rebornFromDeath,
};