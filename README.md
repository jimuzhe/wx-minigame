# Color Breach Duel · 微信小游戏版

原 Phaser + Vite Web 原型已迁移为**微信小游戏原生 Canvas 工程**，保留全部游戏规则与玩法，UI 全部改为 Canvas 内自绘。

## 工程结构

```
wx-minigame/
├── game.js              # 入口，require 编译产物
├── game.json            # 小游戏配置（横屏）
├── project.config.json  # 微信开发者工具工程配置
├── tsconfig.json        # TypeScript 编译配置
├── src/                 # TypeScript 源码
│   ├── main.ts          # 入口逻辑：状态机、触摸、主循环
│   ├── core/            # 渲染、物理、资源、音频、补间、存储
│   ├── systems/         # 纯规则层（墙、对决、关卡配置、类型）
│   ├── scenes/          # 游戏场景（角色、弹道、AI、连锁消除）
│   └── ui/              # Canvas UI（菜单、选关、HUD、结算、设置）
├── js/                  # tsc 编译产物（提交给小游戏运行时）
├── assets/              # 美术与音频资源
│   ├── images/          # PNG 贴图（方块、角色、特效、背景）
│   └── audio/           # MP3 音效与背景音乐
└── typings/             # 微信小游戏类型声明 + 全局类型补充
```

## 运行方式

### 1. 安装微信开发者工具

下载地址：https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html

### 2. 导入工程

- 打开微信开发者工具 → 导入项目
- 项目目录选择：`wx-minigame/`
- AppID：选择「测试号」或填入你自己的小游戏 AppID
- 项目名称：随意

### 3. 编译运行

工具会自动以 `game.js` 为入口启动。若修改了 `src/` 下的 TypeScript 源码，需重新编译：

```bash
# 在 wx-minigame 目录下
npx tsc -p tsconfig.json
# 或用全局 tsc
tsc -p tsconfig.json
```

编译产物输出到 `js/`，`game.js` 通过 `require('./js/main')` 加载。

### 4. 真机预览

点击工具栏「预览」生成二维码，用微信扫码即可在手机上试玩。

## 玩法操作

- **选关**：主菜单 → 人机作战 → 选择关卡
- **移动站位**：点击左下角 ◀ ▶ 按钮
- **瞄准发射**：在战场区域按住屏幕开始蓄力，拖动调整角度，松手发射
- **抛物线**：蓄力时显示彩色轨迹预览
- **规则**：同色炮弹命中同色方块触发连锁爆炸，清出破口后命中对手即胜利

## 与 Web 版的差异

| 项目 | Web 版 | 小游戏版 |
| --- | --- | --- |
| 渲染 | Phaser 引擎 | 原生 Canvas 2D API |
| UI | DOM + CSS | Canvas 内自绘 |
| 输入 | 鼠标 / 触摸 DOM 事件 | `wx.onTouch*` |
| 音频 | HTMLAudio / Web Audio | `wx.createInnerAudioContext` |
| 资源 | Vite 打包 | 本地文件直接引用 |
| 规则层 | `src/game/systems/` | 完整复用（wall / duel / pveConfig / types） |

规则层代码（`src/systems/`）从 Web 版完整迁移，连锁消除、护盾、烟尘、炸弹、治疗、铁甲、黑石等特殊方块逻辑全部保留。

## 包体

- 代码 `js/`：约 148 KB
- 资源 `assets/`：约 1.6 MB（音频已压缩为 MP3）
- 首包合计约 1.75 MB，远低于小游戏 4 MB 首包限制

## 注意事项

- 首次启动需加载全部贴图，会显示加载进度条。
- 微信小游戏要求音频格式为 MP3，已从原 OGG 全部转换。
- 横屏模式（`deviceOrientation: landscape`），适配绝大多数手机。
- 若需上架，请将 `project.config.json` 中的 `appid` 替换为正式小游戏 AppID。
