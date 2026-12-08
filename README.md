# 表达式计算

一个离线优先的免费表达式计算工具，提供 **网页版**、**安卓版**、**Windows 版** 三个版本，功能与版本保持一致。

## 三个版本

| 版本 | 获取方式 | 说明 |
|---|---|---|
| 网页版 | 打开 [shenzn.de5.net/evaluate](https://shenzn.de5.net/evaluate) | 即开即用，无需安装 |
| 安卓版 | 下载 APK 安装包 | 安装后可离线使用 |
| Windows 版 | 下载在线安装器（约 7MB） | 双击后从本站联网获取完整包，再打开安装向导选择目录安装 |

安装包与校验账本默认从 [本站下载中心](https://shenzn.de5.net/evaluate/app/) 获取（国内直连、无需访问 GitHub）；本仓库的 [Releases](https://github.com/SZN-wq/ExprCalc/releases) 保留完整备份，安装器在无法连接本站时会自动切换到 GitHub。

> **发布目录约定**：网页版与下载资源一律发布到 `evaluate/`（网页入口 `shenzn.de5.net/evaluate/`、资源目录 `shenzn.de5.net/evaluate/app/`），与主页「表达式计算」卡片入口保持一致。
> **旧文件清理约定**：删除或迁移旧文件时，不直接留空（会导致 404），而是在站点根目录的 `_redirects` 中登记「旧路径 → 新路径」的 301 重定向；涉及 `calc/app/` 这类在线更新资源目录时保持 200 直出、不做重定向，以免 EXE/Bootstrap 的自动更新因不跟随 301 而失效。
> **兼容层观察期**：`calc/app/` 作为 EXE/Bootstrap 在线更新的 200 直出兼容层暂不移除，保留至 2027-02（约两个月观察期）。期间确认线上客户端均已升级到支持跳转跟随的版本、且无旧版本更新请求后，再评估将其 301 到 `evaluate/app/` 并清理。

## 当前版本

**26.3.1**

## 安装说明

- **安卓**：首次安装需在系统设置中允许「安装未知来源应用」。安装过程中若弹出授权提示，请开启允许后返回，安装会自动继续。
- **Windows**：下载在线安装器后双击运行，程序会自动联网下载并校验完整安装包，随后打开图形安装向导，可在向导中选择安装目录。

## 校验值（v26.3.1）

下载后可用 SHA-256 核对文件是否完整、未被篡改：

| 文件 | SHA-256 |
|---|---|
| ExprCalc_26.3.1.apk | `c11d872ea42b0473a25f6103b5de674df662a945a3478e8ed16e1024db0dd710` |
| 完整 Windows 安装包 | `146b7563cddb412e4ff84d2c31d510bb2e2cab263e48cc340f2746df365a1815` |
| ExprCalc-Setup-Bootstrap.exe（在线安装器） | `0f01e1e21aa59ed222bd8bd70141eba54ebc17bfefa30784439ebefd607719c9` |

官方签名证书指纹（SHA-256）：`22c465b783ea65182d3d531206a3158826b8a4401e723de09891d44588d19292`

安装器下载清单与账本的逐项哈希见本站下载中心的 `manifest.json` 与 `verify.json`（GitHub Releases 中同步保留）。

## 源码结构

- `ExprCalc-android/` — 安卓版源码（AndroidManifest、smali、assets、资源）
- `ExprCalc-win/` — Windows 版源码（Electron 主程序 + Go 在线安装引导器）
- `calc_web_publish/` — 网页版源码（`ExprCalc.js` 内核 + `app.js`/`i18n.js` 等模块），部署于 [shenzn.de5.net/evaluate](https://shenzn.de5.net/evaluate/)；无独立远端仓库，以本站部署产物为准

## 安全校验

提供在线校验入口，可核对安装包的签名信息，确认下载到的是官方原版、未被篡改的安装包。
