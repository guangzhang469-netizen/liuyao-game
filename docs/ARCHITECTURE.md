# 项目架构说明 · 吞象易馆

本项目采用**零构建分层静态架构**，所有模块通过经典 `<script>` 标签按依赖顺序挂载至 `window.LiuYao` 命名空间，既支持直接双击 `index.html`（`file://` 协议）离线游玩，也支持 GitHub Pages 直接部署。

## 分层目录与职责

| 目录 / 文件 | 层级 | 职责说明 |
| --- | --- | --- |
| `index.html` | 入口层 | 桌面端三栏工作台 DOM 结构、独立 3D 抛卦案台 DOM 与脚本加载顺序定义 |
| `manifest.json` | 入口层 | PWA standalone 桌面应用清单 |
| `scripts/launch-desktop.bat` | 脚本层 | Windows 独立窗口启动器（优先 Edge/Chrome `--app` 模式打开 `..\index.html`） |
| `src/data/hexagrams.js` | 数据层 | 八卦 `TRIGRAMS` 与完整 64 卦 `HEXAGRAMS`（自下而上 `下卦3位+上卦3位` 编码） |
| `src/data/cases.js` | 数据层 | 称号阶梯 `TITLES` 与 6 位《高岛易断》实占风格来客案件 `LIST` |
| `src/core/engine.js` | 核心层 | 三钱六爻起卦 `tossCoins()`、基础断卦 `analyzeDivination()` 与 Web Audio 动态音效（`playCoinThrow` / `playCoinBounce` / `playChime`） |
| `src/core/takashima.js` | 核心层 | 高岛略筮法 `takashimaDivinate()`、互卦 `computeMutualCode()`、世应与四维推演 `analyzeTakashima()` |
| `src/ui/coin-arena.js` | 视图层 | 独立 3D **唐 · 开元通宝** 抛卦案台（`requestAnimationFrame` 刚体抛物线、弹跳、投影、金光涟漪与蓄力控制） |
| `src/ui/app.js` | 视图层 | 桌面端三栏工作台控制器、故事/自由双模式状态机与 `localStorage` 存档 |
| `src/styles/main.css` | 样式层 | 暗胡桃木书案 + 暖宣纸卷宗三栏桌面布局与响应式降级 |
| `src/styles/coin-arena.css` | 样式层 | 独立 3D 抛卦案台、红漆鎏金八卦卜盘与立体厚度铜钱样式 |
| `.github/workflows/pages.yml` | CI/CD | 推送到 `main` 分支自动部署 GitHub Pages |

## 脚本加载顺序

```text
src/data/hexagrams.js
  → src/core/engine.js
    → src/core/takashima.js
      → src/data/cases.js
        → src/ui/coin-arena.js
          → src/ui/app.js
```

## 《高岛易断》核心推演维度

`Takashima.analyzeTakashima(lines, question)` 在基础六爻分析上扩展四个维度并输出推荐对策（`advance` / `hold` / `retreat`）：

1. **时位（`shiWei`）**：判断主断爻是否当位（阳居初/三/五，阴居二/四/上）与得中（居二/五）。
2. **感应（`ganYing`）**：判断主断爻与对应爻（初↔四、二↔五、三↔上）是否正应，以及邻爻承乘关系。
3. **互卦暗流（`huGua`）**：取二三四爻为下互、三四五爻为上互，揭示事态演进的内在过程。
4. **之卦归宿（`zhiGua`）**：由动爻阴阳互换形成之卦，研判事件终局趋向。
