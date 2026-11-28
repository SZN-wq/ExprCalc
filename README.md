# Calculator 计算器（三端）

一个离线优先的计算器，提供三个产品端：**网页版**、**Android APK**、**Windows EXE**，功能与版本保持一致。

## 产品端

| 端 | 位置 | 说明 |
|---|---|---|
| 网页版 | `index.html` / `apk_verify_site/calc/index.html` | 在线计算台，即开即用，也可本地打开 |
| Android | `apk_verify_site/Calculator_26.2.15.apk` | 安卓安装包，可离线安装 |
| Windows | 计算台「下载 Windows 安装包」按钮 | Electron 桌面安装包，从外部分享链接下载 |

> Windows EXE 约 74MiB，超过部署平台单文件 25MiB 上限，因此不纳入仓库；安装包的下载入口在计算台页面内。

在线校验站：`apk_verify_site/index.html`（核对 APK 签名指纹，防止改装包）。

## 核心文件

- `Calculator.js` — 计算引擎主文件（单一数据源）

## 目录说明

- `apk_verify_site/` — 校验站 + 网页计算台 + APK 交付包 + 账本 `verify.json`
- `calculator-desktop/` — Electron 桌面版源码（`main.js`、`src/index.html`）
- `calculator-apk/` — APK 备用交付目录
- `calculator-exe/` — EXE 备用交付目录

## 版本

当前版本 **26.2.15**（versionCode 260215）。

版本号规则：`年.本年更新次序.补丁`。每次发版需同步三端版本号与账本。

## 安全说明

- APK 签名证书指纹以 `verify.json` 账本为准。
- 签名密钥 `*.keystore` / `*.pem` / `*.pk8` **不纳入版本管理**，已加入 `.gitignore`。
- 历史版本安装包与备份文件不入库；EXE 因体积超过部署平台 25MiB 上限也不入库，仅保留当前 APK 交付包。
