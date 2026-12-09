<div align="center">
  <img src="./src/shell-icon.png" alt="PUBG Measure Distance Icon" width="88" height="88" />
  <h1>PUBG Measure Distance</h1>
  <p><strong>绝地求生（PUBG）纯离线桌面迫击炮精准测距仪 · 100m 标准网格永久免校准版</strong></p>
  <p>
    <a href="https://github.com/JIN-www147/JIN-s-Hub-PUBG/releases/latest">
      <img src="https://img.shields.io/badge/下载绿色离线版-Releases_v2.0.0-f5b82e?style=for-the-badge&logo=windows&logoColor=black" alt="Download Latest Release" />
    </a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/运行环境-Windows_10_%2F_11-0078D6?style=flat-square&logo=windows" alt="Windows 10/11" />
    <img src="https://img.shields.io/badge/联网需求-100%25_纯离线免服务-2ecc71?style=flat-square" alt="100% Offline" />
    <img src="https://img.shields.io/badge/反作弊安全-零内存_%7C_零注入_%7C_零抓屏钩子-success?style=flat-square" alt="Anti-Cheat Safe" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## 📖 项目简介

**PUBG Measure Distance** 是一款专为《绝地求生》（PUBG: BATTLEGROUNDS）玩家打造的**纯离线、极简、高精度迫击炮距离测量桌面工具**。

针对传统辅助工具「功能繁琐影响实战节奏」「屏幕共享钩子导致 Windows `Alt+Tab` 卡死失灵」「比例尺按 `8000/8192` 粗算导致 700 米处打偏 14 米」等痛点，本项目彻底剥离一切冗余功能与风险钩子，做到了**双击即开、拔掉网线可用、永久免校准、点两下即出精准刻度**。

![PUBG Measure Distance 实机界面预览](./assets/preview-screenshot.png)

---

## ✨ 核心特性

- 🛡️ **纯净安全，绝不封号 & 绝不卡切屏**
  - **零游戏接触**：不读取游戏内存、不注入任何 DLL、不注册管理员全局键盘 Hook、不模拟鼠标滚轮（`SendInput`）、不使用透明置顶遮罩（Overlay）。
  - **零屏幕捕获死锁**：完全不调用后台屏幕捕获流，彻底根除 Windows DWM 与 DirectX 全屏/无边框交换链冲突导致的 `Alt+Tab`、`Win` 键卡死失灵问题。
  - **官方签名宿主**：轻量原生启动器拉起系统自带微软官方数字签名的独立无边框式应用窗口（无浏览器地址栏与标签页，任务栏独立图标）后即刻退出，后台无任何可疑第三方驻留进程。
- 🔌 **100% 彻底离线，免后台服务**
  - 内置 Leaflet 1.9.4 地图引擎与本地直读标定脚本，**无需安装 Python / Node.js，无需启动 `localhost` 本地服务器，断网环境下双击照常秒开**。
- 📏 **100m 标准小格硬性锁定，永久免校准**
  - 基于 9 张地图 `8192 × 8192` 源图实测跨度（`格数 × 1.02 km`，例如 8×8 地图实际覆盖 `8160 m`，`0.9960938 m/px`）精确标定，彻底消除市面上错误按 `8000 / 8192` 换算产生的 **2%（约 14 米）系统性偏差**。
  - 底层坐标系硬性锁死 **「每一小格边长 = 100.0 m，每一大格 = 1000.0 m」**，开放 `z=6.5` 超近房区院墙放大，无论放大或缩小到任何倍数均恒定零误差，无需任何手动校准。
- ⚡ **极简实战交互**
  - 100% 全屏纯净高清地图，左键点两下即在线段中点与右上角悬浮卡同步大字显示迫击炮米数，眼不离图即可读数；支持拖拽起终点实时微调、右键一键清空。

---

## 🚀 快速开始（普通用户一键使用）

1. **下载完整离线包**  
   前往右侧或顶部的 [**GitHub Releases 页面**](https://github.com/JIN-www147/JIN-s-Hub-PUBG/releases/latest)，下载最新发布的绿色免安装压缩包：  
   `PUBG-Measure-Distance-v2.0.0-Win64-Offline.zip`（已内置完整 9 张高清地图瓦片与可执行文件）。
2. **解压即用**  
   将压缩包完整解压到电脑任意位置（如 `D:\PUBG Measure Distance` 或 U 盘），直接双击运行 **`PUBG Measure Distance.exe`**（也可右键发送到桌面快捷方式）。
3. **推荐游戏内显示设置**  
   在 PUBG 游戏设置中将「显示模式」设为 **「无边框（Borderless）」**，对局中通过 `Alt+Tab` 即可毫秒级丝滑切换查看。

---

## 🎮 使用说明与快捷键指南

### 1. 鼠标测距操作

| 操作步骤 | 鼠标动作 | 效果说明 |
| :--- | :--- | :--- |
| **① 定炮位（起点 A）** | **鼠标左键** 第 1 次点击地图 | 在点击位置落下绿色 **`A`** 标记（我方迫击炮架设位置） |
| **② 测目标（终点 B）** | **鼠标左键** 第 2 次点击地图 | 落下琥珀色 **`B`** 标记，自动绘制连线并直接显示**迫击炮应调刻度（米）** |
| **③ 微调点位** | 按住地图上的 **`A`** 或 **`B`** 圆点拖拽 | 连线与迫击炮米数随鼠标拖动**实时刷新**，方便精确卡房区墙角/反斜坡 |
| **④ 清空重测** | **鼠标右键** 单击任意处（或左键点第 3 下） | 立即清空当前点位，准备下一轮测量 |
| **⑤ 缩放与平移** | **鼠标滚轮** 缩放 / **左键按住空白处** 拖动 | 放大后自动浮现 **100m × 100m 白色标准小方格**，右下角实时提示当前小格像素宽度 |

### 2. 键盘快捷键

| 按键 | 功能说明 |
| :---: | :--- |
| `1` ~ `9` | 一键快速切换顶部 9 张地图（自动记忆上次选择的地图） |
| `G` | 开启 / 隐藏 `1 km` 黄线主网格与 `100 m` 白线标准小格 |
| `Esc` | 一键清空当前地图上的测距点位与连线 |

### 3. 迫击炮射程状态提示

PUBG 游戏内迫击炮的有效射程为 **`121 m` ~ `700 m`**：
- 🟢 **`121 m ~ 700 m`（正常可打）**：右上角显示绿色 `✅ 迫击炮拧至 XXX m`，直接在游戏内按此数值调整密位即可。
- 🟡 **`< 121 m`（过近盲区）**：显示黄色 `⚠️ 距离过近 (<121m 迫击炮盲区)`，提示目标处于迫击炮最小仰角盲区内。
- 🔴 **`> 700 m`（超出射程）**：连线与读数自动变红并提示 `❌ 超出迫击炮最大射程 (上限 700m)`，防止误拧到 700m 打空。

---

## 🗺️ 支持的九张地图与标定参数

所有比例尺数据统一由 [`data/maps.json`](./data/maps.json) 驱动，绝无硬编码估算值：

| 快捷键 | 地图名称 | 英文 ID | 游玩网格 | 源图实际覆盖跨度 (`extentM`) | 源图比例尺 (`mPerPx`) |
| :---: | :--- | :--- | :---: | :---: | :---: |
| `1` | **艾伦格** | `erangel` | 8 × 8 km | 8160 m | `0.9960938 m/px` |
| `2` | **米拉玛** | `miramar` | 8 × 8 km | 8160 m | `0.9960938 m/px` |
| `3` | **维寒迪** | `vikendi` | 8 × 8 km | 8160 m | `0.9960938 m/px` |
| `4` | **泰戈** | `taego` | 8 × 8 km | 8160 m | `0.9960938 m/px` |
| `5` | **帝斯顿** | `deston` | 8 × 8 km | 8160 m | `0.9960938 m/px` |
| `6` | **荣都** | `rondo` | 8 × 8 km | 8160 m | `0.9960938 m/px` |
| `7` | **萨诺** | `sanhok` | 4 × 4 km | 4080 m | `0.4980469 m/px` |
| `8` | **帕拉莫** | `paramo` | 3 × 3 km | 3060 m | `0.3735352 m/px` |
| `9` | **卡拉金** | `karakin` | 2 × 2 km | 2040 m | `0.2490234 m/px` |

---

## 🛠️ 工程结构与自行构建（开发者参考）

本仓库保持**零前端打包工具依赖**（原生 HTML5 + CSS3 + Vanilla JS + 本地内置 Leaflet 1.9.4），启动器使用 Windows 系统原生内置的 .NET `csc.exe` 编译，无需额外安装庞大的 Visual Studio 或 Electron 工具链。

```text
JIN-s-Hub-PUBG/
├── app.ico                     # 7 级分辨率 (16px~256px) 无边框透明 60mm 迫击炮弹图标
├── index.html                  # 纯离线主页面入口（支持 file:// 协议免服务直开）
├── package.json                # 项目配置与自检脚本
├── 使用说明.txt                 # 随绿色包附带的纯文本速查说明
├── assets/
│   └── preview-screenshot.png  # 软件实机界面预览图
├── data/
│   ├── maps.json               # 9 张地图权威比例尺与射程参数源数据
│   └── maps-data.js            # 免服务 file:// 本地直读数据脚本
├── scripts/
│   ├── Launcher.cs             # 零黑框原生 Windows C# 独立窗口启动器源码
│   ├── build-exe.ps1           # 一键编译 PUBG Measure Distance.exe 的 PowerShell 脚本
│   └── check-tiles.mjs         # 9 图 12,285 块瓦片完整性自检脚本
├── src/
│   ├── app.js                  # 100m 标准网格渲染与两点可拖拽测距核心逻辑
│   ├── style.css               # 全屏高对比度战术暗色样式
│   └── shell-icon.png          # 高清锐化无边框 60mm 迫击炮弹 PNG 图标
├── vendor/
│   └── leaflet/                # 本地内置的 Leaflet 1.9.4 离线引擎
└── tiles/                      # 离线 WebP 地图瓦片目录（请从 Releases 完整包获取）
```

### 从源码构建启动器 `.exe`

```powershell
# 1. 克隆本仓库
git clone https://github.com/JIN-www147/JIN-s-Hub-PUBG.git
cd JIN-s-Hub-PUBG

# 2. 将 Releases 下载包中的 tiles/ 目录放入项目根目录，可运行完整性校验：
node scripts/check-tiles.mjs

# 3. 使用 Windows 内置编译器一键生成 PUBG Measure Distance.exe
powershell -ExecutionPolicy Bypass -File scripts/build-exe.ps1
```

---

## 📜 许可证与版权声明

- 本仓库源代码采用 [MIT License](./LICENSE) 开源许可。
- 游戏地图影像与迫击炮弹图标素材版权归 **KRAFTON, Inc.** 所有，仅供个人学习与游戏离线战术测距交流使用，请勿用于任何商业用途。
