# Calculator 计算器（三端）

一个离线优先的计算器，提供三个产品端：**网页版**、**Android APK**、**Windows EXE**，功能与版本保持一致。

## 产品端

| 端 | 位置 | 说明 |
|---|---|---|
| 网页版 | `index.html` / `apk_verify_site/calc/index.html` | 在线计算台，即开即用，也可本地打开 |
| Android | `apk_verify_site/Calculator_26.2.15.apk` | 安卓安装包，可离线安装 |
| Windows | 计算台「下载 Windows 版」按钮 | 约 5MB 的在线安装器，双击后自动从本站获取完整包并安装 |

> Windows 完整包约 74MiB，超过部署平台单文件 25MiB 上限。因此改为**在线安装器**：用户下载约 5MB 的引导器（`installer/Calculator-Setup-Bootstrap.exe`），双击后由引导器从本站 `installer/` 目录下载 5 个分片、逐片 SHA-256 校验、拼接、整体校验后静默安装。

在线校验站：`apk_verify_site/index.html`（核对 APK 签名指纹，防止改装包）。

## 核心文件

- `Calculator.js` — 计算引擎主文件（单一数据源）
- `bootstrap-installer/main.go` — Windows 在线安装器（引导器）Go 源码

## 目录说明

- `apk_verify_site/` — 校验站 + 网页计算台 + APK 交付包 + 账本 `verify.json`
- `apk_verify_site/installer/` — Windows 在线安装器：引导器 exe、`manifest.json`、完整包分片 `*.part1~5`
- `calculator-desktop/` — Electron 桌面版源码（`main.js`、`src/index.html`）
- `calculator-apk/` — APK 备用交付目录
- `calculator-exe/` — EXE 备用交付目录
- `bootstrap-installer/` — Windows 引导器源码；改域名后需在此重编译 exe 并覆盖到 `installer/`

### Windows 在线安装器工作原理

1. 用户从计算台下载约 5MB 的 `Calculator-Setup-Bootstrap.exe`。
2. 引导器读取内置下载地址（`https://calc.us.ci/installer/`，可用同目录 `server.txt` 覆盖），拉取 `manifest.json`。
3. 按清单下载 5 个分片，逐片校验 SHA-256，拼接为完整安装包，再校验整体 SHA-256。
4. 校验通过后以 `/S` 静默启动 NSIS 安装。任一环节校验失败即中止，防止损坏或篡改的安装包被安装。

## 部署说明

部署平台为 Cloudflare Workers（Static assets，静态站点），站点根目录为本仓库根，线上域名 `https://calc.us.ci`。

- Cloudflare Workers 单文件上限 **25 MiB**；仓库内最大文件为 15 MiB 的分片，符合要求。
- **不得**把约 74 MiB 的完整安装包 `Calculator_26.2.15.exe` 放进仓库或站点目录，否则部署会报 `Asset too large`。完整包已在仓库中移除，改为在线安装器 + 分片分发。
- 入口页为仓库根 `index.html`（计算台）；`calc/index.html` 为同内容副本；`installer/` 目录供 Windows 在线安装器下载。
- 若部署日志仍报 `Calculator_26.2.15.exe` 过大，说明构建拉取的是旧快照，需在部署平台清除构建缓存后重新部署，或重新 push 触发全新克隆。

## 版本

当前版本 **26.2.15**（versionCode 260215）。

版本号规则：`年.本年更新次序.补丁`。每次发版需同步三端版本号与账本。

## 安全说明

- APK 签名证书指纹以 `verify.json` 账本为准。
- 签名密钥 `*.keystore` / `*.pem` / `*.pk8` **不纳入版本管理**，已加入 `.gitignore`。
- 历史版本安装包与备份文件不入库；仅保留当前 APK 交付包。
- Windows 引导器内置下载地址为 `https://calc.us.ci/installer/`；部署到其他域名时，需重新编译或在 `installer/` 放一个 `server.txt`（单行写新地址，以 `/` 结尾）。**注意：`server.txt` 请不要包含本机测试地址**。
