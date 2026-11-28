#!/usr/bin/env node
/**
 * sb3 扩展 id 迁移工具
 * ---------------------------------------------------------------
 * 背景：Scratch/TurboWarp 的扩展积木在 project.json 里以
 *   "<扩展id>_<opcode>"  作为 opcode 存储（例如 files_saveFile）。
 * 扩展 id 一旦改变，项目里已有的积木就会变成「找不到积木」。
 * 这个脚本把 .sb3 项目里属于旧 id 的部分整体改名，让积木继续可用。
 *
 * 依据 scratch-vm 源码确认的三处命名：
 *   1. 积木 opcode        ： `${extensionId}_${opcode}`      (engine/runtime.js)
 *   2. 扩展菜单 id        ： `${extensionId}_menu_${menuName}` (engine/runtime.js)
 *   3. project.json 的 extensions 数组：直接存扩展 id        (serialization/sb3.js)
 *
 * 用法：
 *   node migrate_sb3.js 项目.sb3                # 就地改写（自动备份 .bak）
 *   node migrate_sb3.js 项目.sb3 输出.sb3        # 另存为新文件
 *   node migrate_sb3.js 项目.sb3 --no-backup     # 就地改写且不备份
 *
 * 选项：
 *   --from=旧id   指定旧扩展 id（默认 files）
 *   --to=新id     指定新扩展 id（默认 filesaver）
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// ---- 默认值 ----
let FROM = 'files';
let TO = 'filesaver';
let noBackup = false;
let outPath = null;

// ---- 解析命令行 ----
const args = process.argv.slice(2);
const positional = [];
for (const a of args) {
  if (a === '--no-backup') { noBackup = true; continue; }
  if (a.startsWith('--from=')) { FROM = a.slice(7); continue; }
  if (a.startsWith('--to=')) { TO = a.slice(5); continue; }
  if (a.startsWith('--')) { console.error('未知选项: ' + a); process.exit(2); }
  positional.push(a);
}
if (positional.length < 1) {
  console.error('用法: node migrate_sb3.js <项目.sb3> [输出.sb3] [--from=旧id] [--to=新id] [--no-backup]');
  process.exit(2);
}
const srcPath = path.resolve(positional[0]);
if (positional[1]) outPath = path.resolve(positional[1]);

if (!fs.existsSync(srcPath)) {
  console.error('找不到文件: ' + srcPath);
  process.exit(1);
}

if (FROM === TO) {
  console.error('旧 id 与新 id 相同，无需迁移。');
  process.exit(0);
}

// ---- 需要替换的三类前缀 ----
const OPCODE_PREFIX = FROM + '_';          // files_saveFile
const MENU_PREFIX = FROM + '_menu_';       // files_menu_BOOL
// 注意：extensions 数组里是裸 id（files），不带下划线，需要精确匹配

const stats = {
  opcode: 0,       // 积木 opcode
  menu: 0,         // 扩展菜单 id（作为 shadow 类型出现）
  extensions: 0,   // extensions 数组里的 id
  other: 0         // 其他字符串位置（如字段名等）
};

/**
 * 递归遍历 JSON，对字符串做精确的扩展 id 替换。
 * 只替换「以旧 id 加下划线开头」的前缀，避免误伤普通文本。
 */
function walk(node, key) {
  if (typeof node === 'string') {
    // extensions 数组里是裸 id
    if (node === FROM) {
      stats.extensions++;
      return TO;
    }
    if (node.startsWith(MENU_PREFIX)) {
      stats.menu++;
      return TO + '_menu_' + node.slice(MENU_PREFIX.length);
    }
    if (node.startsWith(OPCODE_PREFIX)) {
      stats.opcode++;
      return TO + '_' + node.slice(OPCODE_PREFIX.length);
    }
    return node;
  }
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) node[i] = walk(node[i], key);
    return node;
  }
  if (node && typeof node === 'object') {
    for (const k of Object.keys(node)) node[k] = walk(node[k], k);
    return node;
  }
  return node;
}

// ---- 读取 sb3（zip）里的 project.json ----
function readProjectJson(sb3Path) {
  const list = execFileSync('unzip', ['-Z1', sb3Path], { encoding: 'utf8' })
    .split('\n').map(s => s.trim()).filter(Boolean);
  const entry = list.find(n => n === 'project.json');
  if (!entry) {
    throw new Error('这个文件里没有 project.json，可能不是有效的 sb3 项目：' + sb3Path);
  }
  const raw = execFileSync('unzip', ['-p', sb3Path, entry], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  return { raw, list };
}

function writeSb3(srcSb3Path, outSb3Path, newProjectJson) {
  // 先把新的 project.json 写到临时目录，再重建 zip
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'sb3mig-'));
  try {
    const projPath = path.join(tmp, 'project.json');
    fs.writeFileSync(projPath, newProjectJson, 'utf8');

    // 解包【原项目】到临时目录（保留其他资源）
    const work = path.join(tmp, 'x');
    fs.mkdirSync(work);
    execFileSync('unzip', ['-q', srcSb3Path, '-d', work]);

    // 用新 project.json 覆盖
    fs.copyFileSync(projPath, path.join(work, 'project.json'));

    // 重新打包到输出路径（先删旧文件，避免 zip 把旧内容追加进去）
    if (fs.existsSync(outSb3Path)) fs.rmSync(outSb3Path);
    execFileSync('zip', ['-q', '-X', '-r', outSb3Path, '.'], { cwd: work });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// ---- 主流程 ----
let projectJson;
try {
  projectJson = readProjectJson(srcPath);
} catch (e) {
  console.error('读取失败: ' + (e && e.message ? e.message : e));
  process.exit(1);
}

let obj;
try {
  obj = JSON.parse(projectJson.raw);
} catch (e) {
  console.error('project.json 解析失败（文件可能已损坏）: ' + (e && e.message ? e.message : e));
  process.exit(1);
}

// 迁移前先记录一下原来有哪些扩展，便于报告
const beforeExtensions = Array.isArray(obj.extensions) ? obj.extensions.slice() : [];

obj = walk(obj, null);

const changed = stats.opcode + stats.menu + stats.extensions;
if (changed === 0) {
  console.log('没有发现任何与旧 id「' + FROM + '」相关的积木，无需迁移。');
  console.log('项目内扩展列表: ' + (beforeExtensions.length ? beforeExtensions.join(', ') : '(空)'));
  process.exit(0);
}

const newJson = JSON.stringify(obj);

// 写回
const finalOut = outPath || srcPath;
if (!outPath && !noBackup) {
  const bak = srcPath + '.bak';
  fs.copyFileSync(srcPath, bak);
  console.log('已备份原文件: ' + bak);
}

try {
  writeSb3(srcPath, finalOut, newJson);
} catch (e) {
  console.error('写回失败: ' + (e && e.message ? e.message : e));
  process.exit(1);
}

console.log('迁移完成: ' + finalOut);
console.log('  积木 opcode 改名 (' + stats.opcode + ' 个) : ' + FROM + '_xxx  →  ' + TO + '_xxx');
console.log('  扩展菜单 id 改名 (' + stats.menu + ' 个) : ' + FROM + '_menu_xxx  →  ' + TO + '_menu_xxx');
console.log('  extensions 数组改名 (' + stats.extensions + ' 个) : ' + FROM + '  →  ' + TO);
if (beforeExtensions.length) {
  console.log('  迁移前扩展列表: ' + beforeExtensions.join(', '));
}
const after = Array.isArray(obj.extensions) ? obj.extensions : [];
if (after.length) {
  console.log('  迁移后扩展列表: ' + after.join(', '));
}
console.log('');
console.log('接下来：重新加载这个项目，并在扩展列表里删掉旧的扩展、加入新的 ' + TO + ' 扩展。');
