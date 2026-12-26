# 人生重开(AB) · Vela 快应用源码（反编译还原 + 功能扩充）

包名 `dsh.ab.lr`，版本 `Beta_1.9.30`（versionCode 89），一个包自适应小米手环 9 / 10 / 11（192×490、212×520 胶囊屏）、小米手环 9 Pro / 10 Pro（336×480 长矩形屏）、小米 Watch S4 / S5（466×466、480×480 圆形屏）、REDMI Watch 5 / 6（432×514 方屏），watch / band 设备类型均支持，设计宽度 432。

本工程由发布的 `dsh.ab.lr.release.Beta_1.9.6.rpk` 反编译还原，目录结构遵循小米 Vela 快应用官方规范（`package.json` + `src/{app.ux,manifest.json,pages,common,resources}`）。

之后在同一工程上做了功能扩充：快进 5/10 年、倍速、后台运行（心跳 + 时间戳补算，进程被停也能续上）、多存档、15 个红色天赋与随机 20-30 天赋池（可选 3-6 个、二红二金二紫保底、保留 1-5 个）、名人/开挂模式红色天赋、叠满不崩的渲染修复、列表页改上下滚动（支持表冠）、关于页署名。1.9.26 起修复读档/游玩 OOM 死机并新增红色天赋「败家子」；1.9.27 起开挂模式支持「全选 / 取消全选」与「一键9999」（五维属性 + 寿命），并修复红色天赋 ID 类型不匹配导致开挂选中红天赋不生效的问题；1.9.28 起进一步压缩运行内存（数据表紧凑编码、事件展开缓存 320→48、年份历史最多 16 条）、快进改为一次同步算完并异步落盘，顶部新增「上一年 / 下一年」逐岁回看（最多最近 16 年）。1.9.29 移除关于页合作商/火山引擎文案，并按 REDMI Watch 5 / 6 同为 432×514 屏幕的规格校验适配（watch 配置 designWidth 432、发布日志级别 warn、圆角安全区内边距）。具体改动见 `更新说明-Beta_1.9.29.md`。

1.9.30 起互斥天赋（如生而为男 + 生而为女）不再冲突致死而是和平共存照常生活；修仙世家「练气」阶段取消隐藏寿元上限，像普通人一样一直玩到自然死亡；开挂加点「一键9999」升级为「一键7.8万」（五维与寿命 78000）；自动播放默认 3 秒一屏、当前屏超过 3 行文字自动 5 秒一屏；全部 16 个页面按胶囊屏 / 长矩形屏 / 圆形屏 / 方屏四类布局自适应，九款机型逐一回归并输出 UI 截图；运行内存净增实测 1.24~1.41MB（均低于 2MB）。具体改动见 `更新说明-Beta_1.9.30.md`。

## 目录结构

```
.
├── package.json            # 依赖 aiot-toolkit 2.0.5（与原包构建工具版本一致）
├── src
│   ├── app.ux              # 应用入口：读取偏好并设置常亮
│   ├── manifest.json       # 应用配置（与发布包 manifest 一致，去掉 packageInfo）
│   ├── pages                 # 16 个页面，每页 <name>.ux（template / script / style 三段）
│   │   ├── index             # 首页
│   │   ├── draw / pick / alloc   # 抽天赋 / 选天赋 / 分配属性
│   │   ├── life / summary / keep # 人生推进 / 结算 / 天赋保留
│   │   ├── achv / about / settings / mode
│   │   ├── saves             # 多存档（6 格，自动保存）
│   │   ├── cheat / cheatalloc    # 作弊模式
│   │   └── chara / charadetail   # 角色模式
│   ├── common
│   │   ├── scripts          # 10 个共享模块（CommonJS）
│   │   │   ├── util.js      随机数 / 权重抽取 / 洗牌 / 字符串格式化
│   │   │   ├── errlog.js    错误记录（写入 storage，设置页可回看）
│   │   │   ├── notice.js    版本公告一次性提示
│   │   │   ├── game.js      开局 / 抽天赋 / 逐年推进 / 结算
│   │   │   ├── resource.js  从 /resources/*.txt 读取数据表
│   │   │   ├── grade.js     等级判定、天赋与成就触发、结局
│   │   │   ├── cond.js      条件表达式解析
│   │   │   ├── repo.js      存档（profile / run）
│   │   │   ├── achvcode.js  数据压缩池展开
│   │   │   ├── prefs.js     偏好（常亮 / 震动 / 自动播放 / 倍速 / 后台运行）
│   │   │   ├── saves.js     多存档（槽位分配、快照、日期时间、删除）
│   │   │   └── red.js       红色天赋（开局结算 / 逐年钩子 / 事件过滤 / 免死）
│   │   └── images/icon.png  # 应用图标
│   └── resources            # 运行时通过 system.file 读取的 *.txt 数据表（必须保留）
├── reference-data           # 早期反编译留下的数据表 JSON 副本（不参与打包）
└── dist                     # 构建产物
```

运行时只读 `resources/*.txt`（`resource.js` 里 `DIR = "/resources/"`）。1.9.24 起把 `src/common/data/*.json` 这些未使用的副本移出 `src`（挪到 `reference-data/`），rpk 包体从 531KB 降到 339KB，安装/加载占用更小。

## 构建

```bash
npm install          # 安装 aiot-toolkit 2.0.5
npm run build        # 生成 dist/dsh.ab.lr.debug.Beta_1.9.6.rpk
npm start            # 运行到已连接的设备 / 模拟器
```

`npm run release` 需要 `sign/release/private.pem` + `sign/release/certificate.pem`。原 RPK 的 `META-INF/CERT` 里只有 `hash.json`（摘要清单），私钥与证书不在包内，因此**无法复现原签名**；正式包请用你自己的发布证书签名。

## 还原说明（与发布包的关系）

- 页面模板、样式表、页面字段与方法、系统模块依赖四项均与原包编译产物逐一比对通过（15/15，详见 `还原报告.md`）。
- 源码为可读形式（原始产物经过 rspack 压缩与变量名混淆）；业务逻辑、状态字段、事件绑定、样式数值与断点（band 屏媒体查询）完全一致。
- 脚本已改为 Vela 源码写法：系统模块用 `require('@system.xxx')`（不能写 `import ... from '@app-module/...'`，否则 webpack 解析失败），共享模块为 CommonJS。
