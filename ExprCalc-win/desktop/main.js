'use strict';
// 表达式计算 桌面版主进程：启动签名校验 + 自动更新（与 APK 同一信任根）
const { app, BrowserWindow, dialog, shell, ipcMain, session } = require('electron');
const crypto = require('crypto');
const https = require('https');
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

// ===== 混淆信任根（运行时还原，源码无明文）=====
// 与 APK / JS 热更新使用同一把官方 RSA 公钥与签名指纹
const PUB_ENC = [0x6A,0xAD,0x9D,0x53,0x6A,0x22,0x9A,0x78,0x70,0xA9,0xD4,0xF7,0xAD,0x22,0x9D,0x70,0x5B,0x2A,0x9C,0x72,0xD8,0x2E,0x93,0x71,0x6A,0xAD,0x9D,0x7B,0x58,0xAD,0x9D,0x70,0x5A,0xFC,0x52,0x6E,0x7C,0x62,0x8B,0xFE,0xED,0xBC,0x77,0x53,0x04,0x8C,0x62,0x9B,0xFD,0xE8,0xD5,0x01,0x31,0xE2,0xA2,0x57,0x36,0x10,0x29,0xF2,0x6B,0x40,0x55,0x80,0xFA,0xBB,0xE9,0x69,0x9C,0x3A,0x98,0xFB,0xD0,0x78,0x7E,0x8D,0x07,0xBE,0x5D,0xBE,0x71,0xA4,0x50,0xA9,0xD5,0xFD,0xED,0x66,0xB2,0x2C,0xA7,0x31,0x53,0x1D,0x8D,0x9B,0x38,0xF7,0x13,0x63,0x98,0x3C,0xE1,0x5E,0x4F,0x4F,0xEE,0x16,0xF2,0xAD,0x66,0xF5,0xBE,0xD1,0x7F,0x33,0x40,0xAD,0xA3,0x67,0xE3,0xAB,0xAA,0x37,0xF0,0xBA,0xA9,0x2F,0xFD,0xE4,0xA3,0xBC,0xC2,0xF2,0x28,0xF5,0x38,0x0E,0xDA,0x25,0x5C,0xB4,0xA0,0x95,0xFE,0xE1,0xDA,0x65,0xEB,0xC1,0x2E,0x8D,0xA1,0x6D,0x81,0xCA,0x85,0xCB,0x7C,0xC6,0x6D,0x50,0x14,0xD4,0xA8,0x77,0xCB,0x48,0xB9,0x34,0x65,0x6F,0x15,0x84,0xB3,0x7B,0x87,0x43,0x29,0x68,0xFE,0xA3,0x65,0x26,0x12,0x99,0xD4,0x8E,0x18,0x3C,0xE8,0xAC,0xB0,0xC3,0xC8,0xB8,0xF7,0xBF,0x1A,0x78,0xBA,0xA7,0x61,0x29,0xF1,0x30,0xA2,0x20,0xD6,0x81,0xCC,0x62,0x40,0xA2,0x19,0xF1,0xE5,0x25,0xED,0xB6,0x60,0x0A,0x07,0x67,0x52,0x91,0xD9,0xD0,0xA3,0x68,0x6F,0xC4,0x3C,0xD0,0x64,0x8A,0x83,0xB5,0xE3,0x36,0x2D,0xD9,0xEF,0x1E,0xFA,0xD0,0x5F,0xD0,0x10,0x80,0x41,0x11,0x9D,0x41,0x01,0x78,0x5E,0xBA,0xA6,0x73,0xA2,0x79,0x80,0x25,0x44,0x05,0xBD,0x49,0x99,0x5A,0xB0,0x27,0xD1,0x05,0xBD,0x53,0x25,0x43,0xCE,0x13,0x8B,0xE6,0x0C,0x44,0xB4,0x33,0x26,0x6E,0x57,0x2D,0x9F,0x70,0x5A,0x2E];
const PUB_KEY = [0x5A,0x2F,0x9C,0x71];
const FP_ENC = [0x29,0x4C,0x50,0x92,0x2D,0x4B,0x51,0x91,0x23,0x4D,0x56,0xC7,0x2D,0x4B,0x02,0x9E,0x29,0x1A,0x00,0xC2,0x2E,0x4D,0x02,0x94,0x2B,0x48,0x52,0x95,0x2A,0x4B,0x0B,0x9E,0x29,0x48,0x51,0x9E,0x7A,0x4A,0x07,0x96,0x2A,0x1B,0x04,0x94,0x28,0x1A,0x56,0x96,0x22,0x46,0x0A,0x97,0x7F,0x4A,0x07,0x93,0x23,0x46,0x57,0x97,0x22,0x4C,0x0A,0x94];
const FP_KEY = [0x1B,0x7E,0x33,0xA6];
const SHARE_ENC = [0x7F,0x3C,0x66,0x7D,0x72,0x23,0x07,0x61,0x70,0x58];
const SHARE_KEY = [0x3C,0x6B,0x51,0x2E];
// 校验端点（分段拼接）：默认走本站下载站，GitHub Releases 作备用
const VERIFY_BASES = [
  'https://shenzn.de5.net/calc/app/verify.json?sharecode=',
  'https://github.com/SZN-wq/ExprCalc/releases/download/v26.2.25/verify.json?sharecode='
];

function deobf(enc, key) {
  return Buffer.from(enc.map((b, i) => b ^ key[i % key.length]));
}
const OFFICIAL_PUB = deobf(PUB_ENC, PUB_KEY);           // DER 公钥
const OFFICIAL_FP = deobf(FP_ENC, FP_KEY).toString('ascii').toLowerCase();
const SHARE = deobf(SHARE_ENC, SHARE_KEY).toString('ascii');
const VERIFY_URL = VERIFY_BASES[0] + SHARE;   // 主源：本站；下游拼接沿用此 URL 的 host 与 query

// 依次尝试各校验端点，任一成功即返回；全部失败才 reject。
// 避免单个源超时导致"检查更新"毫无反应（历史上 GitHub 直连常超时）。
function httpGetVerify(timeoutMs) {
  const urls = VERIFY_BASES.map(function (b) { return b + SHARE; });
  return new Promise(function (resolve, reject) {
    var i = 0;
    function attempt() {
      if (i >= urls.length) { reject(new Error('all verify endpoints failed')); return; }
      const url = urls[i++];
      httpGet(url, timeoutMs || 9000, false).then(function (buf) { resolve(buf); }, function () { attempt(); });
    }
    attempt();
  });
}

// 当前 exe 版本（与 verify.json 的 exeVersionCode 比较）
const APP_VERSION = app.getVersion();               // 26.2.25
const APP_VERSION_CODE = 260225;

let mainWindow = null;

// 26.2.3: 把更新检查各节点推送给渲染层写入运行日志（主进程直写文件 UI 读不到）
function pushLog(level, cat, action, msg) {
  try { if (mainWindow) mainWindow.webContents.send('log-add', { level, cat, action, msg }); } catch (e) {}
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 980,
    height: 760,
    minWidth: 420,
    minHeight: 520,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  // 所有 http(s) 外链一律交给系统浏览器，不在应用内打开（带外核对）
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    return { action: 'allow' };
  });
  // 日志导出改由渲染层通过 IPC 交给主进程：弹一次保存对话框并直接写盘。
  // 不再使用 <a download> blob + will-download 管道（该管道在 Windows 上会重复落盘一次）。
  mainWindow.on('ready-to-show', () => {
    // 26.2.3: 自动检查改由渲染层按"自动更新开关"控制（开关关闭时不自动检查）
  });
}

// ===== 工具函数 =====
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

function verifySignature(contentBuf, sigBase64) {
  try {
    const sig = Buffer.from(sigBase64, 'base64');
    const keyObj = crypto.createPublicKey({ key: OFFICIAL_PUB, format: 'der', type: 'spki' });
    return crypto.verify('sha256', contentBuf, { key: keyObj, padding: crypto.constants.RSA_PKCS1_PADDING }, sig);
  } catch (e) { return false; }
}

// 统一 GET 内核：自动跟随 301/302/303/307/308，兼容 http/https，最终只接受 2xx。
// 旧实现只认 200 且完全不跟随跳转，站点一旦把旧路径做成 301，在线更新就会直接失败。
// onResponse(res, done) 可选：用于带进度的流式下载；done(err, buffer)。
function requestGet(url, timeoutMs, onResponse) {
  return new Promise((resolve, reject) => {
    const budget = timeoutMs || 9000;
    const started = Date.now();
    let hops = 0;
    const MAX_HOPS = 5;

    let initialQuery = '';
    try { initialQuery = new URL(url).search; } catch (e) {}

    function go(target) {
      let u;
      try { u = new URL(target); } catch (e) { return reject(new Error('bad URL: ' + target)); }
      if (u.protocol !== 'http:' && u.protocol !== 'https:') {
        return reject(new Error('unsupported protocol: ' + u.protocol));
      }
      const mod = u.protocol === 'https:' ? https : http;
      // Node 的 timeout 是 socket 空闲超时；用剩余总预算避免多次跳转累计拖死请求。
      const remaining = Math.max(1000, budget - (Date.now() - started));
      const req = mod.get(u, { timeout: remaining }, (res) => {
        const code = res.statusCode || 0;
        if ((code === 301 || code === 302 || code === 303 || code === 307 || code === 308) && res.headers.location) {
          res.resume();
          if (++hops > MAX_HOPS) return reject(new Error('too many redirects'));
          let next;
          try {
            next = new URL(res.headers.location, u);
            // 同源跳转且目标未带 query 时继承原 query，保留 sharecode 访问码
            if (next.origin === u.origin && !next.search && initialQuery) next.search = initialQuery;
          } catch (e) { return reject(new Error('bad redirect location')); }
          go(next.toString());
          return;
        }
        if (code < 200 || code >= 300) { res.resume(); return reject(new Error('HTTP ' + code)); }
        if (typeof onResponse === 'function') {
          onResponse(res, (err, value) => { if (err) reject(err); else resolve(value); });
        } else {
          const chunks = [];
          res.on('data', (c) => chunks.push(c));
          res.on('error', reject);
          res.on('end', () => resolve(Buffer.concat(chunks)));
        }
      });
      req.on('timeout', () => { req.destroy(new Error('timeout')); });
      req.on('error', reject);
    }

    go(url);
  });
}

function httpGet(url, timeoutMs, isBinary) {
  return requestGet(url, timeoutMs, null);
}

// 带进度的流式下载：onProgress(loadedBytes, totalBytes, percent)，percent 为 -1 表示总量未知
function httpGetWithProgress(url, timeoutMs, onProgress) {
  return requestGet(url, timeoutMs, (res, done) => {
    const total = parseInt(res.headers['content-length'], 10) || 0;
    const chunks = [];
    let loaded = 0;
    let lastPct = -1;
    res.on('data', (c) => {
      chunks.push(c);
      loaded += c.length;
      if (typeof onProgress === 'function') {
        if (total > 0) {
          let pct = Math.floor(loaded * 100 / total);
          if (pct > 100) pct = 100;
          if (pct !== lastPct) { lastPct = pct; onProgress(loaded, total, pct); }
        } else if (loaded - (lastPct < 0 ? 0 : lastPct) >= 512 * 1024) {
          lastPct = loaded; onProgress(loaded, 0, -1);
        }
      }
    });
    res.on('error', (e) => done(e));
    res.on('end', () => {
      if (typeof onProgress === 'function') onProgress(loaded, total, total > 0 ? 100 : -1);
      done(null, Buffer.concat(chunks));
    });
  });
}

// 更新动作前的轻量网络预检：确认设备能否联网，避免断网时闷头等两轮 9 秒拉账本超时。
// 同时探测主站极小端点与 GitHub，任一可达即视为联网；2.5 秒短超时快速失败。
// 只判断连通性，不解析内容；探测失败仅返回 false，由调用方决定提示方式。
async function netPrecheck() {
  const probes = [
    'https://shenzn.de5.net/evaluate/_deploy.json?probe=' + Date.now(),
    'https://api.github.com/repos/SZN-wq/ExprCalc?probe=' + Date.now()
  ];
  const results = await Promise.allSettled(probes.map(function (u) { return httpGet(u, 2500, false); }));
  return results.some(function (r) { return r.status === 'fulfilled'; });
}

function jsonValue(json, key) {
  const m = new RegExp('"' + key + '"\\s*:\\s*("([^"]*)"|(\\d+))').exec(json);
  if (!m) return null;
  return m[2] !== undefined ? m[2] : m[3];
}

// ===== 版本指纹历史账本（防降级 + 留档）=====
// 从 verify.json 解析 history.apk[] / history.exe[]，重建规范化串并用内置公钥验签，
// 再要求顶层声明的 (versionCode, sha256, signature) 与账本中对应条目完全一致。
function parseHistoryEntries(json, kind) {
  // 定位 "apk":[ ... ] 或 "exe":[ ... ] 的方括号内容
  const m = new RegExp('"' + kind + '"\\s*:\\s*\\[([\\s\\S]*?)\\]').exec(json);
  if (!m) return [];
  const body = m[1];
  const out = [];
  const objRe = /\{([^{}]*)\}/g;
  let om;
  while ((om = objRe.exec(body)) !== null) {
    const raw = '{' + om[1] + '}';
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) { continue; }
    out.push(parsed);
  }
  return out;
}

function rebuildHistoryCanon(json) {
  const apk = parseHistoryEntries(json, 'apk');
  const exe = parseHistoryEntries(json, 'exe');
  const lines = ['CALCHIST1'];
  for (const e of apk) lines.push(['apk', e.vc, e.v, e.sha, e.size].join('|'));
  for (const e of exe) lines.push(['exe', e.vc, e.v, e.sha, e.size, e.sig].join('|'));
  return lines.join('\n') + '\n';
}

// 返回 { ok, reason }：账本签名有效，且 exe 顶层版本在账本中且哈希/签名一致
function verifyHistoryLedger(json, topCode, topSha, topSig) {
  const histSig = jsonValue(json, 'historySig');
  if (!histSig) return { ok: false, reason: '缺少历史账本签名' };
  const canon = rebuildHistoryCanon(json);
  if (!verifySignature(Buffer.from(canon, 'utf-8'), histSig)) {
    return { ok: false, reason: '历史账本签名校验失败' };
  }
  const exe = parseHistoryEntries(json, 'exe');
  const entry = exe.find(e => String(e.vc) === String(topCode));
  if (!entry) return { ok: false, reason: '目标版本不在官方历史账本中' };
  if (String(entry.sha || '').toLowerCase() !== String(topSha || '').toLowerCase()) {
    return { ok: false, reason: '目标版本哈希与历史账本不一致' };
  }
  if (String(entry.sig || '') !== String(topSig || '')) {
    return { ok: false, reason: '目标版本签名与历史账本不一致' };
  }
  return { ok: true };
}

// ===== 资源版本体系（26.1.14 新增）=====
// 资源版本为四段 "年.次序.补丁.资源序号"：0=内置基准，>=1=独立资源包
const RES_STATE_FILE = 'calc_res_state.json';   // 用户数据目录下的本地资源状态
const RES_SUBDIR = 'resupdate';                  // 应用数据目录下资源覆盖目录
// 增量资源清单：文件码 → 文件名（与签名清单 files 映射、APK ResLoader 三方一致）
const RES_FILE_ORDER = ['i', 'r', 'c', 'k'];
const RES_FILE_NAMES = { i: 'index.html', r: 'renderer.js', c: 'ExprCalc.js', k: 'icon.png' };

function resStatePath() { return path.join(app.getPath('userData'), RES_STATE_FILE); }
function resDir() { return path.join(app.getPath('userData'), RES_SUBDIR); }

function compareResVersion(a, b) {
  const pa = String(a || '').split('.').map(Number);
  const pb = String(b || '').split('.').map(Number);
  for (let i = 0; i < 4; i++) {
    const x = pa[i] || 0, y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

// 资源版本号显示格式化：10位秒级时间戳 -> 北京时间 yyyy-mm-dd hh:mm:ss；历史四段版本保持原样。
// 只用于日志/弹窗/进度文案，比较、账本、文件名仍用原始版本字符串。
function fmtResVer(v) {
  const s = String(v == null ? '' : v);
  if (/^\d{10}$/.test(s)) {
    const d = new Date(parseInt(s, 10) * 1000 + 8 * 3600 * 1000);
    const p2 = n => (n < 10 ? '0' + n : '' + n);
    return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) +
           ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ':' + p2(d.getUTCSeconds());
  }
  return s;
}

function readResState() {
  try { return JSON.parse(fs.readFileSync(resStatePath(), 'utf-8')); }
  catch (e) { return { version: '26.1.14.0', sha: '', sig: '' }; }
}

// 资源账本独立签名（RESHIST1），与本体 historySig 完全分开
function rebuildResHistoryCanon(json) {
  const res = parseHistoryEntries(json, 'res');
  const lines = ['RESHIST1'];
  for (const e of res) lines.push(['res', e.v, e.sha || '', e.size || 0, e.sig || ''].join('|'));
  return lines.join('\n') + '\n';
}

function verifyResHistoryLedger(json, topVer, topSha, topSig) {
  const sig = jsonValue(json, 'resHistorySig');
  if (!sig) return { ok: false, reason: '缺少资源账本签名' };
  const canon = rebuildResHistoryCanon(json);
  if (!verifySignature(Buffer.from(canon, 'utf-8'), sig)) {
    return { ok: false, reason: '资源账本签名校验失败' };
  }
  const res = parseHistoryEntries(json, 'res');
  const entry = res.find(e => String(e.v) === String(topVer));
  if (!entry) return { ok: false, reason: '目标资源版本不在官方资源账本中' };
  if (String(entry.sha || '').toLowerCase() !== String(topSha || '').toLowerCase()) {
    return { ok: false, reason: '资源版本哈希与资源账本不一致' };
  }
  if (String(entry.sig || '') !== String(topSig || '')) {
    return { ok: false, reason: '资源版本签名与资源账本不一致' };
  }
  return { ok: true };
}

// 资源包/清单/版本包下载 URL：与 verify.json 同目录（站点网关禁 .zip，改用 .dat 同字节）
function verifyBaseUrl() {
  const q = VERIFY_URL.indexOf('?');
  const beforeQuery = VERIFY_URL.substring(0, q);
  const slash = beforeQuery.lastIndexOf('/');
  return { base: beforeQuery.substring(0, slash + 1), query: VERIFY_URL.substring(q) };
}
function deriveResUrl() {
  const b = verifyBaseUrl();
  return b.base + 'ExprCalcRes.dat' + b.query;
}
function deriveManifestUrl() {
  const b = verifyBaseUrl();
  return b.base + 'ExprCalcResManifest.json' + b.query;
}
function derivePackUrl(ver) {
  const b = verifyBaseUrl();
  return b.base + 'ExprCalcRes_' + ver + '.dat' + b.query;
}

// 增量清单 canonical：RESMANIFEST1\n + 每行 p|v|h|s|g|f\n（与 gen_res_release.py / APK 一致）
function rebuildManifestCanon(man) {
  const lines = ['RESMANIFEST1'];
  for (const p of (man.packs || [])) {
    lines.push(['p', p.v, p.h || '', String(p.s || 0), p.g || '', p.f || ''].join('|'));
  }
  return lines.join('\n') + '\n';
}

// 加载并校验签名清单；失败抛错由调用方回退全量路径
async function loadResManifest(rv) {
  const raw = (await httpGet(deriveManifestUrl(), 9000, false)).toString('utf-8');
  const man = JSON.parse(raw);
  if (man.schema !== 'RESMANIFEST1') throw new Error('清单 schema 不正确');
  if (String(man.rv) !== String(rv)) throw new Error('清单 rv 与资源版本不一致');
  const fm = man.files || {};
  for (const code of RES_FILE_ORDER) {
    if (fm[code] !== RES_FILE_NAMES[code]) throw new Error('清单文件映射不正确');
  }
  if (!Array.isArray(man.packs) || man.packs.length === 0) throw new Error('清单缺少 packs');
  for (const p of man.packs) {
    if (!p.v || !p.h || !p.g || !p.s || !p.f) throw new Error('清单 pack 字段不全');
  }
  if (!verifySignature(Buffer.from(rebuildManifestCanon(man), 'utf-8'), man.sig)) {
    throw new Error('清单签名校验失败');
  }
  return man;
}

// 规划每个文件的最佳来源：取「f 含该文件的pack」中版本号最高者；本地已有则标记 local，否则待下载
function planResFiles(man, localState) {
  const plan = [];
  const downloadSet = {};
  for (const code of RES_FILE_ORDER) {
    const name = RES_FILE_NAMES[code];
    let best = null;
    for (const p of man.packs) {
      if (String(p.f).indexOf(code) < 0) continue;
      if (best === null || compareResVersion(p.v, best.v) > 0) best = p;
    }
    if (best === null) {
      plan.push({ code, name, src: 'keep' });   // 所有包都无此文件 → 保持本地现状
      continue;
    }
    // 本地历史目录是否已有该来源文件（叠加式历史，resDir()/<v下划线>/）
    const localDir = path.join(resDir(), String(best.v).replace(/\./g, '_'));
    const localFile = path.join(localDir, name);
    if (fs.existsSync(localFile) && fs.statSync(localFile).size > 0) {
      plan.push({ code, name, src: 'local', file: localFile, ver: best.v });
    } else {
      plan.push({ code, name, src: 'download', ver: best.v, pack: best });
      downloadSet[best.v] = best;
    }
  }
  return { plan, downloadSet };
}

// 解压 zip 到目标目录（Windows 自带 PowerShell Expand-Archive，避免新增依赖）
function unzipToDir(zipPath, destDir) {
  try {
    if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
    const ps = 'Expand-Archive -LiteralPath \'' + zipPath.replace(/'/g, "''") +
      '\' -DestinationPath \'' + destDir.replace(/'/g, "''") + '\' -Force';
    const out = require('child_process').execSync(
      'powershell.exe -NoProfile -NonInteractive -Command ' + JSON.stringify(ps),
      { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, timeout: 60000 });
    return true;
  } catch (e) { return false; }
}

// 资源更新主流程：检查资源版本 → 下载 → SHA256+RSA 校验 → 解压 → 写状态 → 下次启动生效
async function checkResUpdate(silentWhenLatest) {
  // 更新前先做网络预检：没网时手动检查明确弹窗，自动检查只写日志不打扰
  const online = await netPrecheck();
  if (!online) {
    pushLog('WARN', 'runtime', '资源更新', '网络预检失败：当前未连接网络，跳过资源检查');
    if (!silentWhenLatest) {
      dialog.showMessageBox(mainWindow, { type: 'warning', title: '资源更新', message: '当前无法连接网络，请检查网络后重试。' });
    }
    return;
  }
  let json;
  try { json = (await httpGetVerify(9000)).toString('utf-8'); }
  catch (e) {
    pushLog('WARN', 'runtime', '资源更新', '无法连接更新服务器，跳过资源检查');
    if (!silentWhenLatest) {
      dialog.showMessageBox(mainWindow, { type: 'warning', title: '资源更新', message: '无法连接更新服务器，请检查网络后重试。' });
    }
    return;
  }
  const onlineFp = jsonValue(json, 'fingerprint');
  if (!onlineFp || onlineFp.toLowerCase() !== OFFICIAL_FP) {
    pushLog('WARN', 'runtime', '资源更新', '元数据未通过官方指纹校验，已取消');
    dialog.showMessageBox(mainWindow, { type: 'warning', title: '资源更新', message: '更新元数据未通过官方指纹校验，已取消。' });
    return;
  }
  const remoteVer = jsonValue(json, 'resVersion');
  if (!remoteVer) {
    dialog.showMessageBox(mainWindow, { type: 'warning', title: '资源更新', message: '更新元数据缺少资源版本信息。' });
    return;
  }
  const local = readResState();
  const localVer = local.version || '26.1.14.0';
  // 无新版本才提示已是最新（哨兵默认为内置的 26.1.14.0，线上 26.1.15.0 会真实触发下载）
  if (compareResVersion(remoteVer, localVer) <= 0) {
    pushLog('INFO', 'op', '资源更新', '已是最新版本 ' + fmtResVer(localVer));
    dialog.showMessageBox(mainWindow, {
      type: 'info', title: '资源已是最新', buttons: ['确定'],
      message: '当前资源已是最新（' + fmtResVer(localVer) + '），无需更新。',
      detail: '线上资源版本未高于本地版本。'
    });
    return;
  }
  const sha = jsonValue(json, 'resSha256');
  const sig = jsonValue(json, 'resSignature');
  const sizeStr = jsonValue(json, 'resSize');
  if (!sha || !sig) {
    dialog.showMessageBox(mainWindow, { type: 'warning', title: '资源更新', message: '资源元数据不完整，已取消。' });
    return;
  }
  const ledger = verifyResHistoryLedger(json, remoteVer, sha, sig);
  if (!ledger.ok) {
    pushLog('ERROR', 'runtime', '资源更新', '资源账本校验失败：' + ledger.reason);
    dialog.showMessageBox(mainWindow, {
      type: 'warning', title: '资源更新已阻止',
      message: '资源元数据未通过资源账本校验，已取消。',
      detail: '原因：' + ledger.reason + '。'
    });
    return;
  }
  const answer = await dialog.showMessageBox(mainWindow, {
    type: 'info', buttons: ['立即更新', '稍后再说'], defaultId: 0, cancelId: 1,
    title: '发现新资源', message: '发现新资源包 ' + fmtResVer(remoteVer) + '，是否下载并存档？',
    detail: '资源包经 SHA-256 哈希与官方签名校验通过后，会安全存档到本地。桌面版当前界面不受影响，资源包供配套应用使用。'
  });
  if (answer.response !== 0) return;

  const sendProgress = (loaded, total, pct) => {
    try { mainWindow.webContents.send('update-progress', { phase: 'progress', loaded, total, pct }); } catch (e) {}
  };
  const tmpZip = path.join(os.tmpdir(), 'calculator-res-' + remoteVer.replace(/\./g, '_') + '.zip');
  try {
    pushLog('INFO', 'runtime', '资源更新', '开始下载资源包 ' + fmtResVer(remoteVer));
    mainWindow.webContents.send('update-progress', { phase: 'start', label: '正在下载资源包 ' + fmtResVer(remoteVer) + '…' });

    // ── 增量路径（优先）：读签名清单，逐文件取最高来源版本，本地已有则跳过下载 ──
    let incrementalOk = false;
    try {
      const man = await loadResManifest(remoteVer);
      const { plan, downloadSet } = planResFiles(man, local);

      // 先下载所有需要的"来源包"，每个都做 sha/sig/size 三重校验 + 解压到版本目录
      for (const ver of Object.keys(downloadSet)) {
        const p = downloadSet[ver];
        const buf = await httpGetWithProgress(derivePackUrl(ver), 120000, sendProgress);
        if (String(p.h).toLowerCase() !== sha256(buf)) throw new Error('来源包 ' + ver + ' 完整性校验失败');
        if (!verifySignature(buf, p.g)) throw new Error('来源包 ' + ver + ' 签名校验失败');
        if (parseInt(p.s, 10) > 0 && buf.length !== parseInt(p.s, 10)) throw new Error('来源包 ' + ver + ' 大小校验失败');
        const pzip = path.join(os.tmpdir(), 'calculator-res-pack-' + ver.replace(/\./g, '_') + '.zip');
        fs.writeFileSync(pzip, buf);
        const pdir = path.join(resDir(), ver.replace(/\./g, '_'));
        if (!unzipToDir(pzip, pdir)) throw new Error('来源包 ' + ver + ' 解压失败');
      }

      // 叠加合并到目标版本目录：keep 文件保持本地现状，不写入
      const target = path.join(resDir(), remoteVer.replace(/\./g, '_'));
      if (!fs.existsSync(target)) fs.mkdirSync(target, { recursive: true });
      const appliedFiles = {};
      for (const it of plan) {
        if (it.src === 'keep') continue;
        const srcFile = it.src === 'local' ? it.file : path.join(resDir(), String(it.ver).replace(/\./g, '_'), it.name);
        if (!fs.existsSync(srcFile) || fs.statSync(srcFile).size === 0) throw new Error('来源文件缺失：' + it.name);
        fs.copyFileSync(srcFile, path.join(target, it.name));
        appliedFiles[it.name] = it.ver;
      }
      fs.writeFileSync(resStatePath(), JSON.stringify({
        version: remoteVer, sha, sig, dir: target, mode: 'incremental', files: appliedFiles
      }, null, 2));
      incrementalOk = true;
    } catch (ie) {
      incrementalOk = false;   // 清单路径任何异常都回退全量兜底
    }

    // ── 全量兜底路径（原逻辑，保证老清单/网络异常时仍可用）──
    if (!incrementalOk) {
      const buf = await httpGetWithProgress(deriveResUrl(), 120000, sendProgress);
      if (sha.toLowerCase() !== sha256(buf)) throw new Error('资源包完整性校验失败');
      if (!verifySignature(buf, sig)) throw new Error('资源包签名校验失败');
      if (sizeStr && parseInt(sizeStr, 10) > 0 && buf.length !== parseInt(sizeStr, 10)) throw new Error('资源包大小校验失败');
      fs.writeFileSync(tmpZip, buf);
      const target = path.join(resDir(), remoteVer.replace(/\./g, '_'));
      if (!unzipToDir(tmpZip, target)) throw new Error('资源包解压失败');
      fs.writeFileSync(resStatePath(), JSON.stringify({ version: remoteVer, sha, sig, dir: target, mode: 'full' }, null, 2));
    }

    pushLog('INFO', 'op', '资源更新', '资源包 ' + fmtResVer(remoteVer) + ' 校验通过并存档（' + (incrementalOk ? '增量补齐' : '全量') + '）');
    mainWindow.webContents.send('update-progress', { phase: 'end' });
    dialog.showMessageBox(mainWindow, {
      type: 'info', title: '资源已就绪', buttons: ['确定'],
      message: '资源包 ' + fmtResVer(remoteVer) + ' 已下载并通过校验。',
      detail: '资源包已安全存档到本地（' + (incrementalOk ? '增量补齐' : '全量') + '），当前界面不受影响。'
    });
  } catch (e) {
    mainWindow.webContents.send('update-progress', { phase: 'end' });
    pushLog('ERROR', 'runtime', '资源更新', '下载或校验失败：' + String(e.message || e));
    dialog.showMessageBox(mainWindow, { type: 'error', title: '资源更新失败', message: '资源包校验或应用失败，已取消。', detail: String(e.message || e) });
  }
}

// 从校验端点推导 APK/EXE 下载 URL（不信任元数据里的地址字段）
function deriveDownloadUrl(kind) {
  // VERIFY_URL = https://host/<path>/verify.json?sharecode=...
  // 下载文件与 verify.json 同目录：base 必须截到最后一个 '/'，不能保留 verify.json 文件名
  const q = VERIFY_URL.indexOf('?');
  const beforeQuery = VERIFY_URL.substring(0, q);            // https://host/<path>/verify.json
  const slash = beforeQuery.lastIndexOf('/');
  const base = beforeQuery.substring(0, slash + 1);          // https://host/<path>/
  const query = VERIFY_URL.substring(q);                     // ?sharecode=...
  const name = kind === 'exe' ? 'ExprCalc_26.2.25.exe' : 'ExprCalc_26.2.25.apk';
  return base + name + query;
}

// ===== 自动更新主流程 =====
async function checkUpdate(silentWhenLatest) {
  // 更新前先做网络预检：没网时手动检查明确弹窗，自动检查只写日志不打扰
  const online = await netPrecheck();
  if (!online) {
    pushLog('WARN', 'runtime', '软件更新', '网络预检失败：当前未连接网络，跳过更新检查');
    if (!silentWhenLatest) {
      dialog.showMessageBox(mainWindow, {
        type: 'warning', buttons: ['确定'], defaultId: 0, cancelId: 0,
        title: '未连接网络',
        message: '当前无法连接网络，请检查网络后重试。'
      });
    }
    return;
  }
  let json;
  try {
    const buf = await httpGetVerify(9000);
    json = buf.toString('utf-8');
  } catch (e) {
    // 所有校验端点都连不上：启动自动检查保持静默；手动检查则明确提示，避免"点了没反应"
    if (!silentWhenLatest) {
      dialog.showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['确定'],
        defaultId: 0,
        cancelId: 0,
        title: '检查更新失败',
        message: '无法连接更新服务器，请检查网络后重试。'
      });
    }
    return;
  }

  // 信任根：在线签名指纹必须等于内置官方指纹，否则不信任元数据、不检查更新
  const onlineFp = jsonValue(json, 'fingerprint');
  if (!onlineFp || onlineFp.toLowerCase() !== OFFICIAL_FP) {
    pushLog('WARN', 'runtime', '软件更新', '元数据未通过官方指纹校验，已取消');
    return;
  }

  const verStr = jsonValue(json, 'exeVersionCode');
  if (!verStr) return;
  const remoteCode = parseInt(verStr, 10);
  if (!(remoteCode > APP_VERSION_CODE)) {
    // 启动时自动检查（silentWhenLatest=true）：已是最新则静默，不打扰用户
    if (silentWhenLatest) return;
    // 手动点"检查更新"：已是最新也明确弹窗反馈，避免"点了却毫无反应"
    const remoteVer = jsonValue(json, 'exeVersion') || APP_VERSION;
    pushLog('INFO', 'op', '软件更新', '已是最新版本 v' + APP_VERSION + '（线上 v' + remoteVer + '）');
    dialog.showMessageBox(mainWindow, {
      type: 'info',
      buttons: ['确定'],
      defaultId: 0,
      cancelId: 0,
      title: '已是最新版本',
      message: '当前已是最新版本，无需更新。',
      detail: '当前版本 v' + APP_VERSION + '（版本码 ' + APP_VERSION_CODE + '）。\n线上版本 v' + remoteVer + '（版本码 ' + (Number.isFinite(remoteCode) ? remoteCode : '未知') + '）。'
    });
    return;
  }

  const sha = jsonValue(json, 'exeSha256');
  const sig = jsonValue(json, 'exeSignature');
  const sizeStr = jsonValue(json, 'exeSize');
  if (!sha || sha.length < 32 || !sig) return;

  // 历史账本校验：账本签名必须有效，且目标版本(版本码+哈希+签名)必须在账本内。
  // 即使攻击者篡改 verify.json 顶层元数据，也无法伪造带官方签名的账本条目。
  const ledger = verifyHistoryLedger(json, remoteCode, sha, sig);
  if (!ledger.ok) {
    pushLog('ERROR', 'runtime', '软件更新', '历史账本校验失败：' + ledger.reason);
    dialog.showMessageBox(mainWindow, {
      type: 'warning', title: '更新已阻止',
      message: '更新元数据未通过历史账本校验，已取消。',
      detail: '原因：' + ledger.reason + '。为保护你的设备，仅安装官方发布过的版本。'
    });
    return;
  }

  const remoteVer = jsonValue(json, 'exeVersion') || ('v' + remoteCode);
  pushLog('INFO', 'runtime', '软件更新', '发现新版本 ' + remoteVer + '，账本与指纹校验通过');
  const answer = await dialog.showMessageBox(mainWindow, {
    type: 'info',
    buttons: ['立即更新', '稍后再说'],
    defaultId: 0,
    cancelId: 1,
    title: '发现新版本',
    message: '发现新版本 ' + remoteVer + '，是否下载并安装？',
    detail: '当前版本 ' + APP_VERSION + '。下载后将校验文件哈希与官方签名，通过后启动安装。'
  });
  if (answer.response !== 0) return;

  // 下载到临时目录（显示进度弹窗）
  const dest = path.join(os.tmpdir(), 'calculator-update-' + remoteCode + '.exe');
  const sendProgress = (loaded, total, pct) => {
    try { mainWindow.webContents.send('update-progress', { phase: 'progress', loaded, total, pct }); } catch (e) {}
  };
  const closeProgress = () => {
    try { mainWindow.webContents.send('update-progress', { phase: 'end' }); } catch (e) {}
  };
  try {
    pushLog('INFO', 'runtime', '软件更新', '开始下载新版本 ' + remoteVer);
    mainWindow.webContents.send('update-progress', { phase: 'start', label: '正在下载新版本 ' + remoteVer + '…' });
    const buf = await httpGetWithProgress(deriveDownloadUrl('exe'), 120000, sendProgress);
    // 校验一：文件 SHA-256
    if (sha.toLowerCase() !== sha256(buf)) throw new Error('完整性校验失败');
    // 校验二：RSA 签名（信任根在内置公钥，元数据被攻破也伪造不出）
    if (!verifySignature(buf, sig)) throw new Error('签名校验失败');
    // 大小辅助核对
    if (sizeStr && parseInt(sizeStr, 10) > 0 && buf.length !== parseInt(sizeStr, 10)) throw new Error('大小校验失败');
    fs.writeFileSync(dest, buf);
    pushLog('INFO', 'runtime', '软件更新', '下载完成，SHA-256/签名/大小校验通过');
    closeProgress();
  } catch (e) {
    closeProgress();
    pushLog('ERROR', 'runtime', '软件更新', '下载或校验失败：' + String(e.message || e));
    dialog.showMessageBox(mainWindow, { type: 'error', title: '更新失败', message: '更新包校验失败，已取消。', detail: String(e.message || e) });
    return;
  }

  // 校验通过：拉起安装程序并退出当前应用
  const r = await dialog.showMessageBox(mainWindow, {
    type: 'info', buttons: ['安装并重启', '取消'], defaultId: 0, cancelId: 1,
    title: '更新已就绪', message: '新版本已下载并通过校验，是否立即安装？'
  });
  if (r.response === 0) {
    // 以脱离进程方式启动安装器：当前应用退出后安装器仍能独立跑完，
    // NSIS 安装结束会按 runAfterFinish（默认 true）自动拉起新版本。
    // 关键：detached + unref，避免安装器随主进程退出被系统回收；
    // 用 app.quit() 平滑退出，替代原先的 app.exit(0) 硬退出。
    try {
      const child = spawn(dest, [], { detached: true, stdio: 'ignore' });
      child.unref();
      pushLog('INFO', 'op', '软件更新', '已启动安装程序，应用即将重启');
    } catch (e) {
      pushLog('ERROR', 'runtime', '软件更新', '安装程序启动失败：' + String(e.message || e));
      dialog.showMessageBox(mainWindow, {
        type: 'error', title: '无法启动安装',
        message: '安装程序启动失败，请手动运行下载的安装包。',
        detail: String(e.message || e)
      });
      return;
    }
    app.quit();
  }
}

// ===== IPC：渲染层请求 =====
ipcMain.handle('get-app-info', () => ({ version: APP_VERSION, versionCode: APP_VERSION_CODE }));
ipcMain.handle('check-update', (_e, silentWhenLatest) => checkUpdate(!!silentWhenLatest));
ipcMain.handle('get-res-info', () => ({ version: (readResState().version || '26.1.14.0') }));
ipcMain.handle('check-res-update', (_e, silentWhenLatest) => checkResUpdate(!!silentWhenLatest));
ipcMain.handle('open-external', (_e, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) shell.openExternal(url);
});
ipcMain.handle('get-download-url', (_e, kind) => deriveDownloadUrl(kind === 'apk' ? 'apk' : 'exe'));
// 日志导出：主进程弹一次保存对话框并直接写盘，保证"点一次只落一个文件"
ipcMain.handle('export-log', async (_e, fname, text) => {
  const downloads = app.getPath('downloads');
  const res = await dialog.showSaveDialog(mainWindow, {
    title: '保存日志',
    defaultPath: path.join(downloads, fname || 'calculator-log.log'),
    filters: [{ name: '日志文件', extensions: ['log', 'txt'] }, { name: '所有文件', extensions: ['*'] }]
  });
  if (res.canceled || !res.filePath) return { ok: false, canceled: true };
  try {
    fs.writeFileSync(res.filePath, String(text == null ? '' : text), 'utf-8');
    return { ok: true, name: path.basename(res.filePath) };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
