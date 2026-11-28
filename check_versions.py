#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
版本号一致性 + 递增门禁检测程序
================================================
【硬性规则】每一个提示词的修改，都必须 bump 版本号（修订号或大小版本）。
本程序把这条规则固化为自动检查，靠"交付基线"拦截漏改：

  交付基线 .version_baseline.json 记录上次交付时的:
    - 版本码 versionCode / exeVersionCode
    - 受管源码的内容哈希汇总 contentHash

  每次运行本程序:
    1. 若受管源码内容与基线不同（说明本轮改过东西），则当前版本码必须
       严格大于基线版本码，否则 FAIL —— 强制"改了就 bump"。
    2. 若源码未变，门禁跳过（允许纯查询/复检）。
    3. 同时扫描三端所有版本号显示点与打包常量，逐一比对是否一致。

  交付流程:
    python3 check_versions.py            # 复检（含递增门禁）
    python3 check_versions.py --commit   # 全部通过后，推进基线到当前版本

权威版本来自 apk_verify_site/verify.json:
  APK    version=version,     versionCode
  桌面版  version=exeVersion,  exeVersionCode
  网页版  期望 = 全局最高版本

用法：  python3 /workspace/check_versions.py [--commit]
退出码：0 = 全部一致且门禁通过；1 = 存在不一致或漏 bump
"""
import json
import os
import re
import sys
import hashlib

ROOT = "/workspace"
VERIFY = os.path.join(ROOT, "apk_verify_site", "verify.json")
BASELINE = os.path.join(ROOT, ".version_baseline.json")

# ---------------- 读取权威版本 ----------------
with open(VERIFY, encoding="utf-8") as f:
    AUTH = json.load(f)

APK_V  = AUTH["version"]              # 当前 APK 版本
APK_VC = int(AUTH["versionCode"])
EXE_V  = AUTH["exeVersion"]
EXE_VC = int(AUTH["exeVersionCode"])

def ver_tuple(v):
    return tuple(int(x) for x in re.findall(r"\d+", v))

LATEST_V = APK_V if ver_tuple(APK_V) >= ver_tuple(EXE_V) else EXE_V
LATEST_VC = max(APK_VC, EXE_VC)

# ---------------- 受管源码（内容变化即视为"本轮有修改"） ----------------
MANAGED_FILES = [
    "/workspace/Calculator.js",                          # 引擎源码
    "/workspace/apk_verify_site/calc/Calculator.js",     # 网页/线上压缩引擎
    "/tmp/apk_extract/assets/Calculator.js",             # APK 内压缩引擎
    "/workspace/Calculator试算台.html",
    "/workspace/apk_verify_site/calc/index.html",
    "/workspace/calculator-desktop/src/index.html",
    "/tmp/apk_extract/assets/index.html",
    "/tmp/apk_extract/assets/renderer.js",
    "/workspace/calculator-desktop/main.js",
    "/workspace/calculator-desktop/package.json",
]

def compute_content_hash():
    """对受管源码内容做汇总哈希（与版本号文字无关的部分也算内容）。"""
    h = hashlib.sha256()
    for p in MANAGED_FILES:
        if os.path.exists(p):
            data = open(p, "rb").read()
            h.update(os.path.relpath(p, ROOT).encode("utf-8", "replace"))
            h.update(hashlib.sha256(data).digest())
    return h.hexdigest()

def load_baseline():
    if not os.path.exists(BASELINE):
        return None
    try:
        return json.load(open(BASELINE, encoding="utf-8"))
    except Exception:
        return None

def save_baseline(content_hash):
    data = {
        "apk_version": APK_V,
        "apk_versionCode": APK_VC,
        "exe_version": EXE_V,
        "exe_versionCode": EXE_VC,
        "res_version": str(AUTH.get("resVersion", "")),
        "contentHash": content_hash,
        "note": "交付基线：受管源码内容哈希 + 版本码；源码改动后必须 bump 版本才能通过门禁",
    }
    with open(BASELINE, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    return data

cur_hash = compute_content_hash()

# ---------------- --commit：推进基线 ----------------
if "--commit" in sys.argv:
    save_baseline(cur_hash)
    print("已提交交付基线 -> %s" % BASELINE)
    print("  APK %s (%d) / EXE %s (%d)" % (APK_V, APK_VC, EXE_V, EXE_VC))
    print("  contentHash = %s" % cur_hash[:16] + "...")
    sys.exit(0)

baseline = load_baseline()

print("=" * 72)
print("版本号一致性 + 递增门禁检测")
print("=" * 72)
print(f"权威来源: {VERIFY}")
print(f"  APK    : v{APK_V}  (code {APK_VC})")
print(f"  桌面EXE: v{EXE_V} (code {EXE_VC})")
print(f"  网页载体期望最新 : v{LATEST_V}")
if baseline:
    print(f"交付基线: APK {baseline.get('apk_version')}({baseline.get('apk_versionCode')}) "
          f"/ EXE {baseline.get('exe_version')}({baseline.get('exe_versionCode')})")
else:
    print("交付基线: (未建立，运行 python3 check_versions.py --commit 建立)")
print("-" * 72)

results = []  # (状态, 文件, 位置, 当前, 期望)

def add(ok, file, pos, cur, exp):
    results.append((ok, file, pos, cur, exp))

def scan_file(path, checks):
    """checks: list of (位置名, 正则, 期望值) —— 正则用第1个捕获组取版本号"""
    if not os.path.exists(path):
        add(False, path, "文件", "缺失", "应存在")
        return
    with open(path, encoding="utf-8", errors="replace") as f:
        text = f.read()
    for pos, pattern, expect in checks:
        m = re.search(pattern, text)
        if not m:
            add(False, path, pos, "未找到", expect)
            continue
        cur = m.group(1)
        add(cur == str(expect), path, pos, cur, str(expect))

# ---------- 各显示点 ----------
HTML_APK_DL  = (r"下载安卓安装包 \(v([\d.]+)\)", APK_V)
HTML_WIN_DL  = (r"下载 Windows 安装包 \(v([\d.]+)\)", EXE_V)
HTML_VER_TAG = (r'<span class="ver">[^<]*?v([\d.]+)[^<]*?</span>', None)

scan_file(os.path.join(ROOT, "Calculator试算台.html"), [
    ("安卓下载按钮 title", HTML_APK_DL[0], APK_V),
    ("Windows 下载按钮 title", HTML_WIN_DL[0], EXE_V),
    ("网页版本体标签", HTML_VER_TAG[0], LATEST_V),
])
scan_file(os.path.join(ROOT, "apk_verify_site", "calc", "index.html"), [
    ("安卓下载按钮 title", HTML_APK_DL[0], APK_V),
    ("Windows 下载按钮 title", HTML_WIN_DL[0], EXE_V),
    ("网页版本体标签", HTML_VER_TAG[0], LATEST_V),
])
scan_file(os.path.join(ROOT, "calculator-desktop", "src", "index.html"), [
    # 26.1.14：桌面版删除了"下载Windows版"按钮（下载apkDownloadBtn已移除），不再扫描下载按钮 title
    ("桌面版本体标签", HTML_VER_TAG[0], EXE_V),
])
scan_file("/tmp/apk_extract/assets/index.html", [
    ("安卓版本体标签", HTML_VER_TAG[0], APK_V),
])
scan_file(os.path.join(ROOT, "calculator-desktop", "main.js"), [
    ("APP_VERSION_CODE 常量", r"APP_VERSION_CODE\s*=\s*(\d+)", APK_VC if APK_VC==EXE_VC else EXE_VC),
    ("APP_VERSION 注释", r"app\.getVersion\(\);\s*//\s*([\d.]+)", EXE_V),
])
scan_file(os.path.join(ROOT, "calculator-desktop", "package.json"), [
    ("package version", r'"version"\s*:\s*"([\d.]+)"', EXE_V),
])
scan_file(VERIFY, [
    ("APK version 字段", r'"version"\s*:\s*"([\d.]+)"', APK_V),
    ("APK versionCode 字段", r'"versionCode"\s*:\s*(\d+)', APK_VC),
    ("EXE version 字段", r'"exeVersion"\s*:\s*"([\d.]+)"', EXE_V),
    ("EXE versionCode 字段", r'"exeVersionCode"\s*:\s*(\d+)', EXE_VC),
])

# ---------- AndroidManifest / apktool.yml 版本（兼容文本 XML 与二进制 AXML） ----------
manifest = "/tmp/apk_extract/AndroidManifest.xml"
found_v = False
if os.path.exists(manifest):
    raw = open(manifest, "rb").read()
    # 二进制 AXML：UTF-16LE 字符串
    if APK_V in raw.decode("utf-16-le", errors="ignore"):
        found_v = True
    # 文本 XML：直接 UTF-8
    if not found_v and APK_V in raw.decode("utf-8", errors="ignore"):
        found_v = True
# apktool 反编译把版本放在 apktool.yml 的 versionInfo（manifest 内无该属性），作为兜底来源
yml = "/tmp/apk_extract/apktool.yml"
if not found_v and os.path.exists(yml):
    ytxt = open(yml, encoding="utf-8", errors="ignore").read()
    found_v = ("versionName: " + APK_V) in ytxt and ("versionCode: " + str(APK_VC)) in ytxt
add(found_v, manifest, f"versionName ({APK_V})", "有" if found_v else "无", "有")

# ---------- 账本完整性：末条版本码 == 顶层版本码，且严格递增 ----------
for side, top_vc in (("apk", APK_VC), ("exe", EXE_VC)):
    entries = AUTH.get("history", {}).get(side, [])
    vcs = [int(e["vc"]) for e in entries]
    last_ok = bool(vcs) and vcs[-1] == top_vc
    add(last_ok, "verify.json", f"账本{side.upper()}末条vc==顶层", vcs[-1] if vcs else "空", top_vc)
    inc_ok = all(vcs[i] < vcs[i+1] for i in range(len(vcs)-1))
    add(inc_ok, "verify.json", f"账本{side.upper()}版本码严格递增", "是" if inc_ok else "否", "是")

# ---------- 26.2.6: 资源版本改为 10 位秒级时间戳，且账本末条==顶层 ----------
RES_V = str(AUTH.get("resVersion", ""))
res_ts_ok = (RES_V.isdigit() and len(RES_V) == 10 and int(RES_V) < 2147483647)
add(res_ts_ok, "verify.json", "资源版本=10位时间戳(<int上限)", RES_V, "10位且<2147483647")
res_led = AUTH.get("history", {}).get("res", [])
res_last_ok = bool(res_led) and str(res_led[-1].get("v")) == RES_V
add(res_last_ok, "verify.json", "资源账本RES末条v==顶层",
    str(res_led[-1].get("v")) if res_led else "空", RES_V)
res_hist_vals = [str(e.get("v", "")) for e in res_led]
res_inc_ok = all((len(res_hist_vals[i]) != 10 or len(res_hist_vals[i+1]) != 10) or
                 (int(res_hist_vals[i]) < int(res_hist_vals[i+1]))
                 for i in range(len(res_hist_vals)-1))
add(res_inc_ok, "verify.json", "资源账本时间戳段严格递增", "是" if res_inc_ok else "否", "是")

# ---------- 递增门禁：源码变了就必须 bump ----------
if baseline is None:
    add(False, ".version_baseline.json", "递增门禁", "基线缺失", "先运行 --commit 建立")
else:
    changed = (cur_hash != baseline.get("contentHash"))
    base_vc = max(int(baseline.get("apk_versionCode", 0)), int(baseline.get("exe_versionCode", 0)))
    if changed:
        ok = LATEST_VC > base_vc
        add(ok, ".version_baseline.json", "源码已改动→必须bump",
            f"vc={LATEST_VC} > 基线{base_vc}" if ok else f"vc={LATEST_VC} ≤ 基线{base_vc}",
            "必须递增")
    else:
        add(True, ".version_baseline.json", "源码未改动→门禁跳过", "无改动", "skip")

# ---------------- 输出报告 ----------------
print("\n{:<4} {:<40} {:<28} {:<16} {:<12}".format("状态", "文件", "位置", "当前", "期望"))
print("-" * 104)
fails = 0
for ok, file, pos, cur, exp in results:
    short = file.replace(ROOT + os.sep, "").replace("/tmp/", "")
    status = "PASS" if ok else "FAIL"
    if not ok:
        fails += 1
    print("{:<4} {:<40} {:<28} {:<16} {:<12}".format(status, short, pos, str(cur), str(exp)))

print("-" * 104)
print(f"源码内容哈希: {cur_hash[:24]}...")
if fails == 0:
    print(f"结论: 全部 {len(results)} 项一致，递增门禁通过 ✅")
    print("提示: 交付后运行 python3 check_versions.py --commit 推进基线")
    print("提示: 每一次修改后必跑总检测 python3 /workspace/check_all.py（哈希/签名/指纹/AXML）")
    sys.exit(0)
else:
    print(f"结论: {fails}/{len(results)} 项不一致，需修复 ❌")
    print("\n需修复清单:")
    for ok, file, pos, cur, exp in results:
        if not ok:
            short = file.replace(ROOT + os.sep, "").replace("/tmp/", "")
            print(f"  • {short}  [{pos}]  {cur}  →  {exp}")
    sys.exit(1)
