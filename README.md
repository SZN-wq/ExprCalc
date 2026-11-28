# Calculator 计算器（三端）

一个离线优先的计算器，提供三个产品端：**网页版**、**Android APK**、**Windows EXE**，功能与版本保持一致。

## 产品端

| 端 | 位置 | 说明 |
|---|---|---|
| 网页版 | `apk_verify_site/calc/index.html` | 在线计算台，即开即用，也可本地打开 |
| Android | `Calculator_26.2.15.apk` | 安卓安装包，可离线安装 |
| Windows | `Calculator_26.2.15.exe` | Electron 桌面安装包 |

在线校验站：`apk_verify_site/index.html`（核对 APK 签名指纹，防止改装包）。

## 核心文件

- `Calculator.js` — 计算引擎主文件（单一数据源）
- `check_all.py` — 端到端一致性检测（132 项）
- `check_versions.py` — 版本门禁（24 项）
- `.version_baseline.json` — 版本基线

## 目录说明

- `apk_verify_site/` — 校验站 + 网页计算台 + 交付包 + 账本 `verify.json`
- `calculator-desktop/` — Electron 桌面版源码（`main.js`、`src/index.html`）
- `calculator-apk/` — APK 备用交付目录
- `calculator-exe/` — EXE 备用交付目录
- 顶层 `File_Saver.js`、`File_Type.js`、`Local_Storage.js`、`Variable_Creator.js`、`showModal.js` 等 — Scratch/TurboWarp 扩展源码

## 版本

当前版本 **26.2.15**（versionCode 260215）。

版本号规则：`年.本年更新次序.补丁`。每次发版需同步三端版本号、账本与版本基线，并通过所有检测。

## 安全说明

- APK 签名证书指纹以 `verify.json` 账本为准。
- 签名密钥 `*.keystore` / `*.pem` / `*.pk8` **不纳入版本管理**，已加入 `.gitignore`。
- 历史版本安装包与备份文件不入库，仅保留当前交付包。
