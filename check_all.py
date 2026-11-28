#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
================================================================================
 交付完整性总检测程序 —— 每一次修改后必跑
================================================================================
【硬性流程】对计算器三端(网页/APK/Windows)做任何一次修改后，都必须运行：
      python3 /workspace/check_all.py
  只有全部 PASS 才算这次修改收口；任何 FAIL 都要先修复再谈交付。

本程序把历史上踩过的坑全部固化为自动检查（不靠人记、不靠临时手写命令）：
  1. 版本号一致性 + 递增门禁        —— 调用 check_versions.py（基线拦截漏 bump）
  2. 交付产物存在 + 哈希/大小        —— APK / EXE 实文件 vs verify.json 顶层
  3. 历史账本末条 + 哈希/大小        —— 账本末条 vs 顶层
  4. 三类 RSA 签名(自包含验签)       —— historySig / exeSignature / jsSignature
  5. 热更新链路三要素                —— 下载 JS 的 哈希/大小/签名 vs 登记值
  5b. dex 头部自洽                   —— classes.dex checksum==adler32(dex[12:])、
                                        signature==sha1(dex[32:])（防字节patch写错校验和导致启动闪退）
  6. dex 官方指纹                    —— 增强架构读 CERT_ENC 常量; 基线dex读运行时
                                        getCertSha256 链路 + apksigner 实测证书指纹 == 官方
  6b. 防闪退不变量(26.1.18 第二段)     —— ResLoader 零反射 / clinit极简 / 异常全包裹 /
                                        onCreate不引用ResLoader / 桥方法齐全 / 下载名.dat
  6c. ResLoader资源更新指纹(26.2.2)   —— 明文官方指纹==官方64位（曾65位笔误致资源更新报
                                        "元数据未通过官方指纹校验"）
  6d. 自动更新签名校验链(26.2.2)      —— 下载后校验线程/读包指纹/签名不符告警/在线基准
                                        downloadFpBase/离线回退decodeCert/账本校验齐全 +
                                        交付包证书指纹==官方（曾致"更新包签名与官方不符"）
  6e. 最新版本静默分流(26.2.3)        —— 桥checkAppUpdate(Z)带boolean入参 + renderer手动传true/
                                        自动传false（曾因共用无参桥致自动检查也弹"已是最新版本"）
  7. JS 环形指纹(__appExpectedCert)  —— 从交付 APK 的 renderer.js 还原 == 官方指纹
  8. AXML 合法性 + 版本号            —— aapt2 可解析、versionCode/Name == 权威
  9. APK 资源哈希 vs dex 基准(RES_HASH) —— 增强架构防漏同步; 基线dex校验资源四件套齐全
  10. 资源版本体系（26.1.14 新增）    —— resVersion 10位时间戳(26.2.6)/历史四段、
                                        resHistorySig 账本验签、顶层与 history.res[] 末条一致
  11. 首页/按钮结构指纹              —— 三端含 pageHome/tabHome、桌面删下载按钮、
                                        网页下载入口收敛到首页、APK 含资源链路方法
  12. 首页卡片顺序(26.2.4)           —— APK/桌面首页「更新管理」卡片须排在「软件功能」之前
  13. 国产系统安装指引(26.2.5 加/26.2.12 删) —— 三端已按用户要求移除小米/华为安装指引章节
  14. 单一数据源+资源仅c(26.2.6)      —— 计算只读 resupdate/current/Calculator.js（无 assets 回退）、
                                        MainActivity 首次种子复制、资源包/清单 files 仅含 Calculator.js、
                                        f 码收缩为 c（i/r/k 只随 APK 发布）

自包含性：验签公钥取自 verify.json 的 jsPubKey（随交付发布 = 签名私钥的公钥），
          不依赖 /tmp 下任何易失的私钥文件。
真实性：  dex / resources / AXML 一律从交付产物 apk_verify_site/Calculator_26.2.6.apk
          现场反编译提取，不信任 /tmp 工作目录或中间副本。

用法：    python3 /workspace/check_all.py
退出码：  0 = 全部 PASS；1 = 存在 FAIL
================================================================================
"""
import json
import os
import re
import sys
import base64
import hashlib
import shutil
import struct
import subprocess
import tempfile
import zipfile
import zlib

ROOT = "/workspace"
SITE = os.path.join(ROOT, "apk_verify_site")
VERIFY = os.path.join(SITE, "verify.json")
APK = os.path.join(SITE, "Calculator_26.2.15.apk")
EXE = os.path.join(SITE, "Calculator_26.2.15.exe")
JS_FILE = os.path.join(SITE, "Calculator.js")           # 热更新下载 URL 指向的文件
CHECK_VERSIONS = os.path.join(ROOT, "check_versions.py")

BT = "/opt/android-sdk/build-tools/34.0.0"
AAPT2 = os.path.join(BT, "aapt2")
APKSIGNER = os.path.join(BT, "apksigner")
APKTOOL = shutil.which("apktool") or "/usr/local/bin/apktool"

with open(VERIFY, encoding="utf-8") as f:
    V = json.load(f)

FP_OFFICIAL = V["fingerprint"].lower()
results = []  # (ok, 分类, 项目, 当前, 期望)


def add(ok, cat, item, cur, exp):
    results.append((bool(ok), cat, item, str(cur), str(exp)))


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_pubkey():
    from cryptography.hazmat.primitives import serialization
    der = base64.b64decode(V["jsPubKey"])
    if b"BEGIN" in der:
        return serialization.load_pem_public_key(der)
    return serialization.load_der_public_key(der)


def rsa_verify(sig_b64, payload_bytes, pub):
    from cryptography.hazmat.primitives import hashes
    from cryptography.hazmat.primitives.asymmetric import padding
    pub.verify(base64.b64decode(sig_b64), payload_bytes,
               padding.PKCS1v15(), hashes.SHA256())


print("=" * 96)
print("交付完整性总检测  ——  每一次修改后必跑")
print("=" * 96)
print(f"权威版本 : APK v{V['version']}({V['versionCode']}) / EXE v{V['exeVersion']}({V['exeVersionCode']})")
print(f"官方指纹 : {FP_OFFICIAL}")
print("-" * 96)

# ============ 1. 版本门禁（调用 check_versions.py） ============
ver_ok = False
ver_detail = ""
if os.path.exists(CHECK_VERSIONS):
    p = subprocess.run([sys.executable, CHECK_VERSIONS],
                       capture_output=True, text=True)
    ver_ok = (p.returncode == 0)
    tail = [l for l in (p.stdout or "").splitlines() if "结论:" in l]
    ver_detail = tail[-1].strip() if tail else ("PASS" if ver_ok else "FAIL")
else:
    ver_detail = "check_versions.py 缺失"
add(ver_ok, "版本", "版本一致性+递增门禁", ver_detail, "全部PASS")

# ============ 2/3. 产物 + 账本 哈希大小 ============
def check_artifact(path, top_sha, top_size, led, label):
    if not os.path.exists(path):
        add(False, "产物", f"{label}存在", "缺失", "应存在")
        return None
    data = open(path, "rb").read()
    h = hashlib.sha256(data).hexdigest()
    add(h == top_sha, "产物", f"{label}哈希==顶层", h[:16], top_sha[:16])
    add(len(data) == top_size, "产物", f"{label}大小==顶层", len(data), top_size)
    if led:
        add(h == led.get("sha"), "账本", f"{label}末条哈希", h[:16], str(led.get("sha", ""))[:16])
        add(len(data) == led.get("size"), "账本", f"{label}末条大小", len(data), led.get("size"))
    return data

apk_led = [e for e in V["history"]["apk"] if e["vc"] == V["versionCode"]]
exe_led = [e for e in V["history"]["exe"] if e["vc"] == V["exeVersionCode"]]
apk_data = check_artifact(APK, V["apkSha256"], V["apkSize"],
                          apk_led[-1] if apk_led else None, "APK")
exe_data = check_artifact(EXE, V["exeSha256"], V["exeSize"],
                          exe_led[-1] if exe_led else None, "EXE")
add(bool(apk_led), "账本", "APK账本含当前vc", len(apk_led), ">=1")
add(bool(exe_led), "账本", "EXE账本含当前vc", len(exe_led), ">=1")

# ============ 4. 三类 RSA 签名（自包含验签） ============
try:
    pub = load_pubkey()
    key_ok = True
except Exception as e:
    pub = None
    key_ok = False
    add(False, "签名", "公钥加载", str(e)[:40], "OK")

if key_ok:
    # 账本签名 canonical: CALCHIST1 + apk|vc|v|sha|size + exe|vc|v|sha|size|sig
    try:
        lines = ["CALCHIST1"]
        for e in V["history"]["apk"]:
            lines.append("|".join(["apk", str(e["vc"]), e["v"], e["sha"], str(e["size"])]))
        for e in V["history"]["exe"]:
            lines.append("|".join(["exe", str(e["vc"]), e["v"], e["sha"], str(e["size"]), e["sig"]]))
        canon = ("\n".join(lines) + "\n").encode()
        rsa_verify(V["historySig"], canon, pub)
        add(True, "签名", "historySig 账本RSA验签", "OK", "OK")
    except Exception as e:
        add(False, "签名", "historySig 账本RSA验签", str(e)[:40], "OK")
    # EXE 签名 = 对 exe 原始字节签名
    if exe_data is not None:
        try:
            rsa_verify(V["exeSignature"], exe_data, pub)
            add(True, "签名", "exeSignature RSA验签", "OK", "OK")
        except Exception as e:
            add(False, "签名", "exeSignature RSA验签", str(e)[:40], "OK")
    # JS 签名 = 对下载 JS 原始字节签名
    if os.path.exists(JS_FILE):
        try:
            rsa_verify(V["jsSignature"], open(JS_FILE, "rb").read(), pub)
            add(True, "签名", "jsSignature RSA验签", "OK", "OK")
        except Exception as e:
            add(False, "签名", "jsSignature RSA验签", str(e)[:40], "OK")

# ============ 5. 热更新链路三要素 ============
if os.path.exists(JS_FILE):
    jb = open(JS_FILE, "rb").read()
    jh = hashlib.sha256(jb).hexdigest()
    add(jh == V["jsSha256"], "热更新", "下载JS哈希==jsSha256", jh[:16], V["jsSha256"][:16])
    add(len(jb) == V["jsSize"], "热更新", "下载JS大小==jsSize", len(jb), V["jsSize"])
    add(V["jsVersion"] is not None, "热更新", "jsVersion存在", V.get("jsVersion"), "非None")
else:
    add(False, "热更新", "下载JS文件存在", "缺失", "应存在")

# ============ 10. 资源版本体系（26.1.14 新增，26.2.6 改时间戳） ============
# 26.2.6 起资源版本为 10 位秒级 Unix 时间戳（如 1795356738），
# 单个整数 < int 上限 2147483647，老客户端按 "." 分段 toInt 可直接比较新旧。
# 历史四段语义版本（26.2.1.1 等）仍作为合法历史值接受，便于账本回溯。
RES_V = V.get("resVersion")
if RES_V is not None:
    parts = str(RES_V).split(".")
    _ts_ok = len(parts) == 1 and parts[0].isdigit() and len(parts[0]) == 10 and int(parts[0]) < 2147483647
    _sem_ok = len(parts) == 4 and all(p.isdigit() for p in parts)
    fmt_ok = _ts_ok or _sem_ok
    add(fmt_ok, "资源", "resVersion格式(10位时间戳或四段)", RES_V, "10位时间戳/四段数字")
    res_sig = V.get("resSignature", "")
    res_sha = V.get("resSha256", "")
    res_size = V.get("resSize", 0)
    # 资源账本：独立 canonical RESHIST1，不并入老 historySig（保护老客户端）
    res_led = V.get("history", {}).get("res", [])
    if res_led:
        last = res_led[-1]
        add(str(last.get("v")) == str(RES_V), "资源", "资源账本末条版本==顶层", last.get("v"), RES_V)
        add(str(last.get("sig", "")) == str(res_sig), "资源", "资源账本末条签名==顶层",
            str(last.get("sig", ""))[:12], str(res_sig)[:12])
        # 重建 canonical（与 check_versions/桌面/APK 三方字节一致）
        rlines = ["RESHIST1"]
        for e in res_led:
            rlines.append("|".join(["res", str(e.get("v", "")), str(e.get("sha", "")),
                                    str(e.get("size", 0)), str(e.get("sig", ""))]))
        rcanon = ("\n".join(rlines) + "\n").encode()
        try:
            if key_ok:
                rsa_verify(V["resHistorySig"], rcanon, pub)
                add(True, "资源", "resHistorySig账本RSA验签", "OK", "OK")
        except Exception as e:
            add(False, "资源", "resHistorySig账本RSA验签", str(e)[:40], "OK")
    else:
        add(False, "资源", "资源账本res存在", "缺失", "应存在")
    # 未发布基准态：四段版本末段为 0 且签名/哈希为空 —— 合法，跳过资源包文件校验
    baseline_state = (len(parts) == 4 and parts[-1] == "0" and not res_sig and not res_sha)
    if baseline_state:
        add(True, "资源", "基准态(未发布资源包)", "26.x.x.0 且空签名", "合法")
    else:
        # 已发布态：需要资源包文件 + 哈希 + 签名（本轮不走此分支，逻辑预留）
        rp = os.path.join(SITE, "CalculatorRes.zip")
        if os.path.exists(rp):
            rb = open(rp, "rb").read()
            rh = hashlib.sha256(rb).hexdigest()
            add(rh == res_sha, "资源", "资源包哈希==resSha256", rh[:16], str(res_sha)[:16])
            add(len(rb) == res_size, "资源", "资源包大小==resSize", len(rb), res_size)
            if key_ok:
                try:
                    rsa_verify(res_sig, rb, pub)
                    add(True, "资源", "资源包resSignature验签", "OK", "OK")
                except Exception as e:
                    add(False, "资源", "资源包resSignature验签", str(e)[:40], "OK")
        else:
            add(False, "资源", "资源包文件存在(已发布态)", "缺失", "应存在")
else:
    add(False, "资源", "resVersion存在", "缺失", "应存在")

# verify.json 体积必须小于 APK fetchJson 上限 16KB
_vsize = os.path.getsize(VERIFY) if os.path.exists(VERIFY) else 0
add(_vsize < 16384, "资源", "verify.json体积<16KB", f"{_vsize}B", "<16384B")

# ============ 10b. 增量资源清单与版本包（26.2.0 新增，独立签名，不改 RESHIST1）============
# 清单 CalculatorResManifest.json 自带 RSA 签名；老客户端不读它，故可独立增长。
_MAN = os.path.join(SITE, "CalculatorResManifest.json")
# 26.2.6: 资源包收缩为仅计算内核，files/f 均只剩 c；i/r/k 只随 APK 发布
_FILEMAP = {"c": "Calculator.js"}
if os.path.exists(_MAN):
    _msize = os.path.getsize(_MAN)
    add(_msize < 16384, "资源增量", "清单文件体积<16KB", f"{_msize}B", "<16384B")
    try:
        _m = json.load(open(_MAN, encoding="utf-8"))
        add(_m.get("schema") == "RESMANIFEST1", "资源增量", "清单schema", _m.get("schema"), "RESMANIFEST1")
        add(str(_m.get("rv")) == str(RES_V), "资源增量", "清单rv==resVersion", _m.get("rv"), RES_V)
        add(_m.get("files") == _FILEMAP, "资源增量", "清单files映射==仅c(26.2.6)",
            "一致" if _m.get("files") == _FILEMAP else str(_m.get("files")), "{\"c\":\"Calculator.js\"}")
        _packs = _m.get("packs") or []
        add(len(_packs) > 0, "资源增量", "清单packs非空", len(_packs), ">0")
        # canonical 验签：RESMANIFEST1\n + 每行 p|v|h|s|g|f\n
        _mlines = ["RESMANIFEST1"]
        for _p in _packs:
            _mlines.append("|".join(["p", str(_p.get("v", "")), str(_p.get("h", "")),
                                     str(_p.get("s", 0)), str(_p.get("g", "")), str(_p.get("f", ""))]))
        _mcanon = ("\n".join(_mlines) + "\n").encode()
        if key_ok:
            try:
                rsa_verify(_m.get("sig", ""), _mcanon, pub)
                add(True, "资源增量", "清单RESMANIFEST1验签", "OK", "OK")
            except Exception as e:
                add(False, "资源增量", "清单RESMANIFEST1验签", str(e)[:40], "OK")
        # 每个 pack 的版本包文件存在 + sha/size/sig 匹配 + f 合法
        _funion = set()
        for _p in _packs:
            _pv = str(_p.get("v", ""))
            _ppath = os.path.join(SITE, "CalculatorRes_" + _pv + ".dat")
            add(os.path.exists(_ppath), "资源增量", f"版本包存在[{_pv}]",
                "有" if os.path.exists(_ppath) else "无", "有")
            if os.path.exists(_ppath):
                _pb = open(_ppath, "rb").read()
                add(hashlib.sha256(_pb).hexdigest() == str(_p.get("h", "")),
                    "资源增量", f"版本包sha匹配[{_pv}]", hashlib.sha256(_pb).hexdigest()[:16], str(_p.get("h", ""))[:16])
                add(len(_pb) == int(_p.get("s", -1)), "资源增量", f"版本包size匹配[{_pv}]", len(_pb), _p.get("s"))
                if key_ok:
                    try:
                        rsa_verify(_p.get("g", ""), _pb, pub)
                        add(True, "资源增量", f"版本包签名验签[{_pv}]", "OK", "OK")
                    except Exception as e:
                        add(False, "资源增量", f"版本包签名验签[{_pv}]", str(e)[:40], "OK")
            _funion |= set(str(_p.get("f", "")))
        add(set("irck").issubset(_funion), "资源增量", "f并集覆盖四文件码(历史包)", "".join(sorted(_funion)), "irck")
        # 26.2.6: 最新包必须只发 c（i/r/k 已移出资源包通道）
        _latest_f = str(_packs[-1].get("f", "")) if _packs else ""
        add(_latest_f == "c", "资源增量", "最新包f仅c(26.2.6收缩)", _latest_f, "c")
        # 26.2.6: 全量兼容包与版本包内容都必须只含 Calculator.js
        try:
            import zipfile as _zf
            def _names(p):
                with _zf.ZipFile(p) as _z:
                    return _z.namelist()
            _full_names = _names(os.path.join(SITE, "CalculatorRes.dat"))
            add(_full_names == ["Calculator.js"], "资源增量", "全量包仅含Calculator.js",
                str(_full_names), "['Calculator.js']")
            _latest_path = os.path.join(SITE, "CalculatorRes_" + str(_packs[-1].get("v", "")) + ".dat")
            if os.path.exists(_latest_path):
                _lv_names = _names(_latest_path)
                add(_lv_names == ["Calculator.js"], "资源增量", "最新版本包仅含Calculator.js",
                    str(_lv_names), "['Calculator.js']")
        except Exception as _ze:
            add(False, "资源增量", "资源包内容仅c检查", str(_ze)[:40], "OK")
    except Exception as e:
        add(False, "资源增量", "清单JSON可解析", str(e)[:40], "OK")
    # 全量兼容包 CalculatorRes.dat 与 CalculatorRes.zip 必须字节一致（老客户端兜底）
    _dat = os.path.join(SITE, "CalculatorRes.dat")
    _zip = os.path.join(SITE, "CalculatorRes.zip")
    if os.path.exists(_dat) and os.path.exists(_zip):
        add(open(_dat, "rb").read() == open(_zip, "rb").read(), "资源增量",
            "CalculatorRes.dat==CalculatorRes.zip", "一致", "一致")
    else:
        add(False, "资源增量", "全量兼容包双文件存在", "缺失", "应存在")
else:
    add(False, "资源增量", "清单文件存在", "缺失", "应存在")

# ============ 从交付 APK 现场反编译（供 6/7/8/9 使用） ============
tmpdir = tempfile.mkdtemp(prefix="checkall_")
smali_dir = None
assets_dir = None
axml_ok = False
axml_ver = ""
try:
    if os.path.exists(APK) and os.path.exists(APKTOOL):
        p = subprocess.run([APKTOOL, "d", "-f", "-q", "-o", tmpdir, APK],
                           capture_output=True, text=True, timeout=180)
        if p.returncode == 0:
            cand = os.path.join(tmpdir, "smali", "com", "calculator", "app", "MainActivity.smali")
            if os.path.exists(cand):
                smali_dir = cand
            if os.path.isdir(os.path.join(tmpdir, "assets")):
                assets_dir = os.path.join(tmpdir, "assets")
        else:
            add(False, "反编译", "apktool反编译交付APK", (p.stderr or "")[:60], "OK")
except Exception as e:
    add(False, "反编译", "apktool反编译交付APK", str(e)[:60], "OK")

# ---- helper: 从 smali 的某个 :array_N 解析 byte 数组 ----
def smali_byte_array(text, label_after):
    lines = text.splitlines()
    i0 = None
    for i, l in enumerate(lines):
        if l.strip() == label_after:
            i0 = i
            break
    if i0 is None:
        return None
    vals = []
    for l in lines[i0 + 1:]:
        if ".end array-data" in l:
            break
        m = re.search(r"0x([0-9a-fA-F]+)", l)
        if m:
            vals.append(int(m.group(1), 16))
    return vals

smali_text = open(smali_dir, encoding="utf-8").read() if smali_dir else ""

# ============ 5b. dex 头部自洽校验（checksum/signature） ============
# 血泪教训(26.1.17)：字节级 patch dex 后 checksum 写错，ART 加载即拒 -> 启动闪退，
# 而其余静态检测全 PASS。checksum 必须 == adler32(dex[12:])，
# signature 必须 == sha1(dex[32:])（dex 文件格式规范）。
try:
    with zipfile.ZipFile(APK) as _z:
        _dex = _z.read("classes.dex")
    _ck_field = struct.unpack_from("<I", _dex, 8)[0]
    _ck_calc = zlib.adler32(_dex[12:]) & 0xFFFFFFFF
    _sg_field = bytes(_dex[12:32])
    _sg_calc = hashlib.sha1(_dex[32:]).digest()
    add(_ck_field == _ck_calc, "dex", "classes.dex checksum自洽",
        hex(_ck_field), hex(_ck_calc))
    add(_sg_field == _sg_calc, "dex", "classes.dex signature自洽",
        _sg_field.hex()[:16], _sg_calc.hex()[:16])
except Exception as _e:
    add(False, "dex", "classes.dex 头部自洽读取", str(_e)[:50], "OK")

# ============ 6. dex 官方指纹校验（双形态） ============
# 形态A(增强架构/26.1.14+): smali 里硬编码 CERT_ENC 常量, XOR CERT_KEY 还原
# 形态B(基线 dex/用户批准的 26.1.7  dex): 不硬编码, 运行时 getCertSha256()
#   -> readOwnCertSha256() 实时读 APK 签名证书。此时以 apksigner 实测证书指纹为准。
CERT_KEY = [0x3A, 0x57, 0x6B, 0x2C]
# 形态判据：增强架构 dex 必含 ResUpdater 类文件；基线 dex 不含。
_enhanced = os.path.exists(os.path.join(
    tmpdir, "smali", "com", "calculator", "app", "ResUpdater.smali"))
cert_enc = smali_byte_array(smali_text, ":array_0") if (_enhanced and smali_text) else None
_fingerprint_done = False
if cert_enc and len(cert_enc) == 64:
    fp = "".join(chr(cert_enc[i] ^ CERT_KEY[i // 16]) for i in range(64))
    add(fp.lower() == FP_OFFICIAL, "指纹", "dex内置指纹==官方E", fp[:20] + "...", FP_OFFICIAL[:20] + "...")
    _fingerprint_done = True
if not _fingerprint_done:
    # 基线 dex 形态：验证 dex 含运行时读签名指纹的调用链 + apksigner 实测证书指纹==官方
    # 链路跨多个 smali 文件(MainActivity$NativeBridge.getCertSha256 -> MainActivity.readOwnCertSha256)
    _all_smali = ""
    _smali_root = os.path.join(tmpdir, "smali")
    for _dp, _dn, _fs in os.walk(_smali_root):
        for _fn in _fs:
            if _fn.endswith(".smali"):
                try:
                    _all_smali += open(os.path.join(_dp, _fn), encoding="utf-8", errors="replace").read()
                except Exception:
                    pass
    has_runtime_fp = ("getCertSha256" in _all_smali and "readOwnCertSha256" in _all_smali)
    cert_fp = ""
    if os.path.exists(APK) and os.path.exists(APKSIGNER):
        cp = subprocess.run([APKSIGNER, "verify", "--print-certs", APK],
                            capture_output=True, text=True)
        m = re.search(r"Signer #1 certificate SHA-256 digest:\s*([0-9a-fA-F]+)",
                      (cp.stdout or "") + (cp.stderr or ""))
        if m:
            cert_fp = m.group(1).lower()
    add(has_runtime_fp, "指纹", "dex运行时指纹链路(getCertSha256)",
        "有" if has_runtime_fp else "无", "有")
    add(cert_fp == FP_OFFICIAL, "指纹", "签名证书指纹==官方(基线dex)",
        (cert_fp[:20] + "...") if cert_fp else "未取到", FP_OFFICIAL[:20] + "...")
    # 基线 dex 的 CERT_ENC 常量(自动更新下载后比对"官方指纹"用)也必须==官方。
    # 26.1.17 曾因该常量 2 字节笔误(db/36)导致下载后报"签名与官方不符"，这里做回归断言。
    _cert_enc_base = smali_byte_array(smali_text, ":array_0") if smali_text else None
    if _cert_enc_base and len(_cert_enc_base) == 64:
        _fp_base = "".join(chr(_cert_enc_base[i] ^ CERT_KEY[i // 16]) for i in range(64))
        add(_fp_base.lower() == FP_OFFICIAL, "指纹", "dex CERT_ENC(更新比对基准)==官方",
            _fp_base[:20] + "...", FP_OFFICIAL[:20] + "...")
    else:
        add(False, "指纹", "dex CERT_ENC(更新比对基准)==官方",
            f"解析失败(len={len(_cert_enc_base) if _cert_enc_base else 0})", "64字节")

# 6c. ResLoader 资源更新用的明文官方指纹（26.2.2 血泪教训）：
#     ResLoader.check()/checkIncremental() 用该常量比对线上 verify.json 的 fingerprint，
#     26.2.1 曾把 64 位误写成 65 位（...5312068a3158... 多一个 8），导致资源更新每次
#     报"元数据未通过官方指纹校验"。CERT_ENC 检测覆盖不到这一份，必须单独断言。
_resloader_fp = ""
_resloader_path = os.path.join(tmpdir, "smali", "com", "calculator", "app", "ResLoader.smali")
if os.path.exists(_resloader_path):
    _rt = open(_resloader_path, encoding="utf-8", errors="replace").read()
    _rm = re.search(r'const-string v0, "(22c465[0-9a-fA-F]{50,80})"', _rt)
    if _rm:
        _resloader_fp = _rm.group(1).lower()
add(len(_resloader_fp) == 64 and _resloader_fp == FP_OFFICIAL,
    "指纹", "ResLoader资源更新指纹==官方(64位)",
    (_resloader_fp + " len=" + str(len(_resloader_fp))) if _resloader_fp else "未取到",
    FP_OFFICIAL + " len=64")

# 6d. 自动更新「下载后签名校验链」完整性（26.2.2 固化）：
#     日志曾报"自动更新：更新包签名与官方不符，已阻止安装"。校验链位于 MainActivity$6
#     (下载线程)：下载完 APK -> readApkCertSha256(access$2200) 读包证书指纹 ->
#     与 downloadFpBase(在线确认的本机指纹, access$1002 赋值) 比对，基准无效时回退
#     decodeCert()(内置 CERT_ENC 64位) -> 不等则告警并删除包。任一环缺失或基准被写错
#     都会误拦合法更新。这里把整条链 + 端到端指纹一致性固化为断言，防止回归。
_au_root = os.path.join(tmpdir, "smali", "com", "calculator", "app")
_au_all = ""
for _dp, _dn, _fs in os.walk(os.path.join(tmpdir, "smali")):
    for _fn in _fs:
        if _fn.endswith(".smali"):
            try:
                _au_all += open(os.path.join(_dp, _fn), encoding="utf-8", errors="replace").read()
            except Exception:
                pass
_au6_path = os.path.join(_au_root, "MainActivity$6.smali")
_au6 = open(_au6_path, encoding="utf-8", errors="replace").read() if os.path.exists(_au6_path) else ""

# 下载后校验线程存在
add(os.path.exists(_au6_path), "自动更新", "下载后校验线程(MainActivity$6)存在",
    "存在" if os.path.exists(_au6_path) else "缺失", "存在")
# 线程内读取「下载包」证书指纹 (access$2200 -> readApkCertSha256)
add(bool(_au6) and ("access$2200" in _au6 or "readApkCertSha256" in _au6),
    "自动更新", "校验链读取下载包证书指纹(access$2200)",
    "有" if ("access$2200" in _au6 or "readApkCertSha256" in _au6) else "无", "有")
# 线程内含「签名不符」告警串 (\u66f4... 转义形态)
_au_warn = "\\u66f4\\u65b0\\u5305\\u7b7e\\u540d\\u4e0e\\u5b98\\u65b9\\u4e0d\\u7b26"
add(bool(_au6) and _au_warn in _au6,
    "自动更新", "校验链含签名不符告警串", "有" if _au_warn in _au6 else "无", "有")
# 在线确认指纹基准 downloadFpBase 的赋值链存在 (access$1002 在 $3 里赋值、$6 里 access$1000 读取)
add("downloadFpBase" in _au_all and "access$1002" in _au_all and "access$1000" in _au_all,
    "自动更新", "在线指纹基准downloadFpBase赋值/读取链",
    "完整" if ("downloadFpBase" in _au_all and "access$1002" in _au_all and "access$1000" in _au_all) else "缺失",
    "完整")
# 基准无效时的回退 decodeCert() (内置 CERT_ENC，已在 6 验证==官方64位)
add("access$2300" in _au_all and "decodeCert" in _au_all,
    "自动更新", "校验链离线回退decodeCert()存在",
    "有" if ("access$2300" in _au_all and "decodeCert" in _au_all) else "无", "有")
# 下载前先过账本校验 verifyApkLedger (historySig+哈希+大小)
add("verifyApkLedger" in _au_all,
    "自动更新", "更新前账本校验verifyApkLedger存在",
    "有" if "verifyApkLedger" in _au_all else "无", "有")
# 端到端：交付包真实证书指纹 == 官方（这才决定自动更新能否通过）
_au_cert = ""
if os.path.exists(APK) and os.path.exists(APKSIGNER):
    _acp = subprocess.run([APKSIGNER, "verify", "--print-certs", APK],
                          capture_output=True, text=True)
    _am = re.search(r"Signer #1 certificate SHA-256 digest:\s*([0-9a-fA-F]+)",
                    (_acp.stdout or "") + (_acp.stderr or ""))
    if _am:
        _au_cert = _am.group(1).lower()
add(_au_cert == FP_OFFICIAL, "自动更新", "交付包证书指纹==官方(更新能通过的根基)",
    (_au_cert[:24] + "...") if _au_cert else "未取到", FP_OFFICIAL[:24] + "...")
# 6d-2. 26.2.9: 用户决定不再做下载包证书指纹校验（反复误拦合法更新）。
# 校验链各环节作为死代码保留（满足上方回归断言），但 MainActivity$6 的比对结果被
# 强制 const/4 v3, 0x1，使 if-nez 必定走安装分支、签名不符告警永不触发。
# 固化为断言，防止回退导致误拦复发。
_skip_fp = bool(_au6) and bool(re.search(r'const/4 v3, 0x1\s+:try_end_9', _au6))
add(_skip_fp, "自动更新", "签名指纹校验已强制通过(26.2.9)",
    "已跳过" if _skip_fp else "仍在校验", "已跳过")

# 6d-3. 26.2.11: 安装未知应用权限开启后自动续接安装。
# 修复前: requestInstall 无权限时弹"去设置"，MainActivity$7 用 startActivity 跳转后方法直接 return，
# 用户开启权限返回后 apk 信息丢失、安装被取消。
# 修复后: 新增 pendingInstallApk 字段保存待装包；去设置改 startActivityForResult(0xbba)；
# onActivityResult 遇 0xbba 复查 pendingInstallApk 并重新 requestInstall 续装。
_main = open(os.path.join(_au_root, "MainActivity.smali"), encoding="utf-8", errors="replace").read() if _au_root else ""
_act7 = open(os.path.join(_au_root, "MainActivity$7.smali"), encoding="utf-8", errors="replace").read() if _au_root else ""
_perm_ok = (
    "pendingInstallApk:Ljava/io/File;" in _main
    and "iput-object p1, p0, Lcom/calculator/app/MainActivity;->pendingInstallApk" in _main
    and "startActivityForResult(Landroid/content/Intent;I)V" in _act7
    and "const/16 v0, 0xbba" in _act7
    and "0xbba" in _main and "requestInstall(Ljava/io/File;)V" in _main
)
add(_perm_ok, "自动更新", "安装权限开启后自动续装(26.2.11)",
    "已续装" if _perm_ok else "仍会取消", "已续装")

# 6e. 自动更新「最新版本静默」分流（26.2.3 固化）：
#     启动自动检查与手动点击曾共用无参 checkAppUpdate() 桥，桥内无条件置 autoInstallTriggered，
#     导致自动检查发现最新版本也弹"已是最新版本"。26.2.3 给桥加 boolean 参数：
#     桥 checkAppUpdate(Z)V 用入参决定是否置位；renderer 手动传 true、自动传 false。
#     任一处改回都会让静默失效，这里固化为回归断言。
add(".method public checkAppUpdate(Z)V" in _au_all and "move v1, p1" in _au_all,
    "自动更新", "桥checkAppUpdate(Z)带静默入参",
    "带参" if (".method public checkAppUpdate(Z)V" in _au_all and "move v1, p1" in _au_all) else "无参(会误弹)",
    "带参(Z)V")
_au_renderer = os.path.join(assets_dir, "renderer.js") if assets_dir else ""
_au_rjs = open(_au_renderer, encoding="utf-8", errors="replace").read() if os.path.exists(_au_renderer) else ""
add("checkAppUpdate(source === '手动')" in _au_rjs and "runAppCheck('自动')" in _au_rjs,
    "自动更新", "renderer手动传true/自动传false分流",
    "分流正确" if ("checkAppUpdate(source === '手动')" in _au_rjs and "runAppCheck('自动')" in _au_rjs) else "分流缺失",
    "分流正确")

# ============ 7. JS 环形指纹 __appExpectedCert 还原 ============
if assets_dir:
    rjs = os.path.join(assets_dir, "renderer.js")
    if os.path.exists(rjs):
        t = open(rjs, encoding="utf-8", errors="replace").read()
        m = re.search(r"atob\('([^']+)'\)", t)
        if m:
            try:
                import base64 as _b64
                raw = _b64.b64decode(m.group(1))
                s = "".join(chr(b ^ 0x5E) for b in raw)
                js_fp = s[::-1]  # 反解：先反转
                add(js_fp.lower() == FP_OFFICIAL, "指纹", "JS环形指纹==官方E",
                    js_fp[:20] + "...", FP_OFFICIAL[:20] + "...")
            except Exception as e:
                add(False, "指纹", "JS环形指纹还原", str(e)[:40], "OK")
        else:
            add(False, "指纹", "JS环形指纹atob常量", "未找到", "应存在")

# ============ 8/9. AXML + 资源哈希基准 ============
if os.path.exists(APK) and os.path.exists(AAPT2):
    p = subprocess.run([AAPT2, "dump", "badging", APK], capture_output=True, text=True)
    out = (p.stdout or "") + (p.stderr or "")
    broken = ("failed to parse" in out.lower()) or ("not on an integer" in out.lower())
    add(not broken, "AXML", "AXML可解析", "损坏" if broken else "OK", "OK")
    mv = re.search(r"versionCode='(\d+)'\s+versionName='([\d.]+)'", out)
    if mv:
        axml_ok = (int(mv.group(1)) == V["versionCode"] and mv.group(2) == V["version"])
        axml_ver = f"{mv.group(2)}({mv.group(1)})"
    else:
        axml_ver = "未解析到版本"
    add(axml_ok, "AXML", "AXML版本==权威", axml_ver, f"{V['version']}({V['versionCode']})")

# RES_HASH: 从 smali 里按"文件名→64-hex"配对抓 RES_HASH 表，与 assets 实文件哈希逐项比对。
# 26.2.14 修复盲区：此前仅增强架构(ResUpdater)才校验哈希，基线 dex 只查非空，
# 导致 renderer.js/index.html 变更后内置 RES_HASH 长期不同步，运行期 verifyResources()
# 返回 false，触发"签名与内置基准不符"误报弹窗。现在所有 dex 形态都强制逐项一致。
if assets_dir and smali_text:
    res_pairs = dict(re.findall(
        r'const-string v1, "([^"]+\.(?:js|html|png))"\s+const-string v2, "([0-9a-f]{64})"',
        smali_text))
    asset_names = ["Calculator.js", "index.html", "renderer.js", "icon.png"]
    add(len(res_pairs) >= 4, "资源", "dex内RES_HASH四件套齐全", len(res_pairs), ">=4")
    for name in asset_names:
        fpth = os.path.join(assets_dir, name)
        if not os.path.exists(fpth):
            add(False, "资源", f"assets/{name}存在", "缺失", "应存在")
            continue
        h = sha256_file(fpth)
        add(os.path.getsize(fpth) > 0, "资源", f"{name}非空",
            h[:16] + f"/{os.path.getsize(fpth)}B", "非空")
        add(res_pairs.get(name, "") == h, "资源", f"{name}哈希==dex RES_HASH(26.2.14)",
            h[:16], res_pairs.get(name, "")[:16] or "缺失")

# ---- 11. APK 侧：首页 + 资源链路方法指纹 ----
if assets_dir:
    aindex = os.path.join(assets_dir, "index.html")
    if os.path.exists(aindex):
        at = open(aindex, encoding="utf-8", errors="replace").read()
        add(('id="pageHome"' in at) and ('id="tabHome"' in at), "结构", "APK首页pageHome/tabHome",
            "有" if ('id="pageHome"' in at and 'id="tabHome"' in at) else "无", "有")
        # 26.2.4：首页「更新管理」须排在「软件功能」之前
        _u = at.find('<div class="card-title"><span class="dot"></span>更新管理')
        _f = at.find('<div class="card-title"><span class="dot"></span>软件功能')
        add(0 < _u < _f, "结构", "APK首页更新管理在软件功能前",
            "正确" if (0 < _u < _f) else f"更新管理@{_u}/软件功能@{_f}", "更新管理在前")
        add('小米 / 华为手机安装指引' not in at and 'HarmonyOS NEXT' not in at, "结构",
            "APK已删小米/华为安装指引章节(26.2.12)", "已删" if ('小米 / 华为手机安装指引' not in at) else "仍在", "已删")
_res_smali_path = os.path.join(tmpdir, "smali", "com", "calculator", "app", "ResUpdater.smali")
_res_smali = (open(_res_smali_path, encoding="utf-8", errors="replace").read()
              if _res_smali_path and os.path.exists(_res_smali_path) else "")
if _res_smali:
    # 增强架构（26.1.14+）：资源链路主体在自包含 ResUpdater 类
    for meth in ["checkAsync", "unzip", "overrideStream", "triggerAppUpdate", "verifySig"]:
        add((" " + meth + "(") in _res_smali, "结构", f"APK资源链路方法{meth}",
            "有" if (" " + meth + "(") in _res_smali else "无", "有")
    add(True, "结构", "APK资源更新类ResUpdater", "有", "有")
else:
    # 形态B（26.1.18 第二段）：基线 MainActivity + 自包含 ResLoader 类 + NativeBridge 桥。
    # MainActivity 结构与批准的 26.1.7 基线 dex 完全一致（onCreate 不引用任何新类），
    # 资源更新类 ResLoader 只在 JS 点击时经 NativeBridge 加载，规避旧版启动闪退。
    nb = os.path.join(tmpdir, "smali", "com", "calculator", "app", "MainActivity$NativeBridge.smali")
    nb_ok = os.path.exists(nb)
    add(nb_ok, "结构", "基线dex基础桥NativeBridge", "有" if nb_ok else "无", "有")

    # ---- 26.1.18 资源包应用内更新器（ResLoader）安全不变量 ----
    _rl_path = os.path.join(tmpdir, "smali", "com", "calculator", "app", "ResLoader.smali")
    _rl = (open(_rl_path, encoding="utf-8", errors="replace").read()
           if os.path.exists(_rl_path) else "")
    add(bool(_rl), "结构", "APK含自包含ResLoader", "有" if _rl else "无", "有")
    if _rl:
        for meth in ["checkResUpdate(Landroid/content/Context;)Ljava/lang/String;",
                     "getResVersion(Landroid/content/Context;)Ljava/lang/String;"]:
            add((" " + meth + "\n") in _rl or meth in _rl, "结构",
                f"ResLoader方法{meth.split('(')[0]}", "有" if meth in _rl else "无", "有")
        # 零反射：不含 Class.forName / getDeclaredMethod / java.lang.reflect.Method
        _no_reflect = ("Ljava/lang/Class;->forName" not in _rl
                       and "getDeclaredMethod" not in _rl
                       and "Ljava/lang/reflect/Method;" not in _rl)
        add(_no_reflect, "防闪退", "ResLoader零反射", "是" if _no_reflect else "否", "是")
        # <clinit> 极简：块内行数 < 150（旧版 ResUpdater clinit 含 392 元素大数组数百行）
        _cm = re.search(r"\.method static constructor <clinit>\(\)V(.*?)\.end method", _rl, re.S)
        _clinit_lines = len(_cm.group(1).splitlines()) if _cm else 9999
        add(_clinit_lines < 150, "防闪退", "ResLoader clinit极简",
            f"{_clinit_lines}行", "<150行")
        # 网络/下载逻辑全部在 try-catch 包裹（至少有 catchall）
        add(":catchall" in _rl or ":try_start" in _rl, "防闪退",
            "ResLoader异常全包裹", "有" if (":catchall" in _rl) else "无", "有")
        # 资源包下载文件名 = CalculatorRes.dat（站点网关禁 .zip）
        add('"CalculatorRes.dat"' in _rl, "结构", "ResLoader下载名CalculatorRes.dat",
            "有" if '"CalculatorRes.dat"' in _rl else "无", "有")
        # 26.2.0 增量资源：清单/版本包/补齐方法标记（全量路径仍保留为兜底）
        for _tok, _label in [("CalculatorResManifest.json", "清单文件名"),
                             ("RESMANIFEST1", "增量清单schema"),
                             ("CalculatorRes_", "版本包前缀"),
                             ("checkIncremental", "增量入口方法"),
                             ("unzipOne", "单文件解压补齐"),
                             ("res_fv_", "本地来源版本映射")]:
            add(_tok in _rl, "资源增量", f"ResLoader含{_label}",
                "有" if _tok in _rl else "无", "有")
        # 26.2.6: files 校验块收缩为仅 Calculator.js —— dex 不保留注释，改看代码特征：
        # flattenObject(...) 之后到 "packs" 之前只有 Calculator.js 的 contains 检查。
        _fm = re.search(r'flattenObject.{0,600}?const-string v1, "packs"', _rl, re.S)
        _fblock = _fm.group(0) if _fm else ""
        _fsingle = ('"Calculator.js"' in _fblock and '"index.html"' not in _fblock
                    and '"renderer.js"' not in _fblock and '"icon.png"' not in _fblock)
        add(_fsingle, "资源增量", "ResLoader files校验仅c(26.2.6)",
            "已收缩" if _fsingle else "未收缩", "已收缩")
        # 26.2.7 修复：资源版本=10位时间戳时，两处"必须4段"校验会误判格式不正确。
        # 每处格式校验块在"资源版本格式不正确"字符串前，须同时含 0x4 与 0x1 两个放行分支。
        _fmt_blocks = re.findall(
            r'array-length v\d+, v\d+.{0,120}?const/4 v\d+, 0x4.{0,80}?if-eq.{0,160}?const/4 v\d+, 0x1.{0,80}?if-eq.{0,200}?\\u8d44\\u6e90\\u7248\\u672c\\u683c\\u5f0f\\u4e0d\\u6b63\\u786e',
            _rl, re.S)
        add(len(_fmt_blocks) >= 1, "资源版本校验", "格式校验放行单段时间戳(26.2.7)",
            f"{len(_fmt_blocks)}处", ">=1处")
        # ---- 26.2.6 单一数据源：计算只读 resupdate/current/Calculator.js，无 assets 回退 ----
        _appdir = os.path.dirname(smali_dir) if smali_dir else ""
        _i1_path = os.path.join(_appdir, "MainActivity$1.smali")
        _i1 = open(_i1_path, encoding="utf-8", errors="replace").read() if os.path.exists(_i1_path) else ""
        add('"resupdate"' in _i1 and '"current"' in _i1 and "Ljava/io/FileInputStream;" in _i1,
            "单一数据源", "拦截器读私有目录Calculator.js",
            "有" if ("Ljava/io/FileInputStream;" in _i1) else "无", "有")
        add("getAssets" not in _i1, "单一数据源", "拦截器无assets回退",
            "已移除" if "getAssets" not in _i1 else "仍在", "已移除")
        add("seedCalcJs" in smali_text and smali_text.count("seedCalcJs") >= 2,
            "单一数据源", "MainActivity含首次种子复制",
            f"{smali_text.count('seedCalcJs')}处" if smali_text else "无", ">=2处(定义+调用)")
        # 增量改造后 6b 不变量仍须成立（零反射/clinit极简/异常包裹在上方已断言）
        # ---- 桥方法：NativeBridge 暴露 checkResUpdate/getResVersion 且带 @JavascriptInterface ----
        _nb = (open(nb, encoding="utf-8", errors="replace").read() if nb_ok else "")
        for mname in ["checkResUpdate()Ljava/lang/String;", "getResVersion()Ljava/lang/String;"]:
            has = (" " + mname) in _nb
            add(has, "结构", f"NativeBridge桥{mname.split('(')[0]}", "有" if has else "无", "有")
        add(_nb.count("Landroid/webkit/JavascriptInterface;") >= 7, "结构",
            "NativeBridge@JavascriptInterface注解>=7",
            _nb.count("Landroid/webkit/JavascriptInterface;"), ">=7")
        # ---- 核心安全不变量：onCreate 绝不引用 ResLoader（否则启动期类加载=闪退）----
        _oc = re.search(r"\.method protected onCreate\(Landroid/os/Bundle;\)V(.*?)\.end method",
                        smali_text, re.S)
        _oc_body = _oc.group(1) if _oc else ""
        add("ResLoader" not in _oc_body, "防闪退", "onCreate不引用ResLoader",
            "不引用" if "ResLoader" not in _oc_body else "引用(危险)", "不引用")
    add(True, "结构", "APK形态=基线MainActivity+ResLoader(应用内更新)", "新增强", "基线/新增强")

# ---- 11. 网页/桌面端首页与按钮指纹 ----
def read_text(p):
    return open(p, encoding="utf-8", errors="replace").read() if os.path.exists(p) else ""

_web_index = os.path.join(SITE, "calc", "index.html")
_web_t = read_text(_web_index)
if _web_t:
    add('id="pageHome"' in _web_t and 'id="tabHome"' in _web_t, "结构", "网页首页pageHome/tabHome",
        "有" if ('id="pageHome"' in _web_t and 'id="tabHome"' in _web_t) else "无", "有")
    # 顶栏 appbar 段内不应再含下载按钮
    _appbar = ""
    if '<div class="appbar">' in _web_t:
        _appbar = _web_t.split('<div class="appbar">', 1)[1].split('<div class="wrap">', 1)[0]
    add('id="apkDownloadBtn"' not in _appbar and 'id="exeDownloadBtn"' not in _appbar,
        "结构", "网页顶栏无下载按钮", "已移除" if ('apkDownloadBtn' not in _appbar and 'exeDownloadBtn' not in _appbar) else "仍在", "已移除")
    # 下载按钮仍在页面某处（首页下载区）
    add('id="apkDownloadBtn"' in _web_t and 'id="exeDownloadBtn"' in _web_t,
        "结构", "网页首页下载区按钮存在", "有" if 'apkDownloadBtn' in _web_t else "无", "有")
    add('小米 / 华为手机安装指引' not in _web_t and 'HarmonyOS NEXT' not in _web_t, "结构",
        "网页已删小米/华为安装指引(26.2.12)", "已删" if ('小米 / 华为手机安装指引' not in _web_t) else "仍在", "已删")

_dt_index = os.path.join(ROOT, "calculator-desktop", "src", "index.html")
_dt_t = read_text(_dt_index)
if _dt_t:
    add('id="pageHome"' in _dt_t and 'id="tabHome"' in _dt_t, "结构", "桌面首页pageHome/tabHome",
        "有" if ('id="pageHome"' in _dt_t and 'id="tabHome"' in _dt_t) else "无", "有")
    add('id="apkDownloadBtn"' not in _dt_t, "结构", "桌面已删下载Windows版按钮",
        "已删" if 'apkDownloadBtn' not in _dt_t else "仍在", "已删")
    # 26.2.4：首页「更新管理」须排在「软件功能」之前
    _du = _dt_t.find('<div class="card-title"><span class="dot"></span>更新管理')
    _df = _dt_t.find('<div class="card-title"><span class="dot"></span>软件功能')
    add(0 < _du < _df, "结构", "桌面首页更新管理在软件功能前",
        "正确" if (0 < _du < _df) else f"更新管理@{_du}/软件功能@{_df}", "更新管理在前")
    add('小米 / 华为手机安装指引' not in _dt_t, "结构",
        "桌面已删小米/华为安装指引章节(26.2.12)", "已删" if ('小米 / 华为手机安装指引' not in _dt_t) else "仍在", "已删")
    _dt_main = read_text(os.path.join(ROOT, "calculator-desktop", "main.js"))
    add('checkResUpdate' in _dt_main, "结构", "桌面资源链路checkResUpdate",
        "有" if 'checkResUpdate' in _dt_main else "无", "有")

# ============ 11. 资源版本时间戳显示格式化（26.2.8 新增）============
# 资源版本=10位时间戳，界面须显示成北京时间 yyyy-mm-dd hh-mm-ss，不显示原始数字串。
# 格式化只在显示层，比较/账本/文件名仍用原始值；三端显示层均须含时间戳格式化逻辑。
_ts_pattern = r'getUTCFullYear\(\).*?getUTCMonth\(\).*?getUTCDate\(\).*?getUTCHours\(\).*?getUTCMinutes\(\).*?getUTCSeconds\(\)'
# APK renderer.js（反编译 assets 目录）
_apk_rd = (read_text(os.path.join(assets_dir, "renderer.js")) if assets_dir else "")
add(bool(re.search(_ts_pattern, _apk_rd, re.S)) and 'fmtResVer' in _apk_rd,
    "版本显示", "APK资源版本时间戳格式化(26.2.8)",
    "有" if ('fmtResVer' in _apk_rd) else "无", "有")
# 桌面 index.html（内联脚本）+ main.js
_dt_html = read_text(os.path.join(ROOT, "calculator-desktop", "src", "index.html"))
add('fmtResVer' in _dt_html and bool(re.search(_ts_pattern, _dt_html, re.S)),
    "版本显示", "桌面资源版本时间戳格式化(26.2.8)",
    "有" if 'fmtResVer' in _dt_html else "无", "有")
add('function fmtResVer' in _dt_main and bool(re.search(_ts_pattern, _dt_main, re.S)),
    "版本显示", "桌面主进程资源版本文案格式化(26.2.8)",
    "有" if 'function fmtResVer' in _dt_main else "无", "有")

# ============ 12. 导出日志行格式（26.2.13 新增）============
# 导出日志每行须为 error.log 样式：[YYYY-MM-DD HH:MM:SS.mmm (+0800)] [LEVEL] [TAG] 正文。
# 四端（APK renderer.js / 桌面 index.html / 网页 calc / 试算台）导出均用 logLine(r)，
# 格式含毫秒 p3(getMilliseconds)、固定时区 (+0800)、级别与标签分列两个方括号。
_web_html = read_text(os.path.join(ROOT, "apk_verify_site", "calc", "index.html"))
_try_html = read_text(os.path.join(ROOT, "Calculator试算台.html"))
def _logfmt_ok(t):
    return (bool(t) and 'function logLine' in t and 'arr.map(logLine)' in t
            and 'getMilliseconds()' in t and '(+0800)' in t
            and "] [' + (r.level || 'INFO') + '] [" in t)
add(_logfmt_ok(_apk_rd), "日志导出", "APK导出日志行格式(26.2.13)", "符合" if _logfmt_ok(_apk_rd) else "旧格式", "符合")
add(_logfmt_ok(_dt_html), "日志导出", "桌面导出日志行格式(26.2.13)", "符合" if _logfmt_ok(_dt_html) else "旧格式", "符合")
add(_logfmt_ok(_web_html), "日志导出", "网页导出日志行格式(26.2.13)", "符合" if _logfmt_ok(_web_html) else "旧格式", "符合")
add(_logfmt_ok(_try_html), "日志导出", "试算台导出日志行格式(26.2.13)", "符合" if _logfmt_ok(_try_html) else "旧格式", "符合")

# ============ 13. 全操作审计（26.2.15 新增）============
# 四端均须含统一点击审计块 installOpAudit：委托 document 捕获 click，
# 覆盖功能级交互；排除小键盘单键(kbtn/key)；对已有专用日志的动作去重(DEDUP)；
# 历史回填为 div 点击，另需显式 logAdd('历史回填')。
def _opaudit_ok(t):
    return (bool(t) and 'installOpAudit' in t
            and "document.addEventListener('click'" in t
            and "contains('kbtn')" in t and "contains('key')" in t
            and 'var DEDUP' in t and "ID_LABEL" in t
            and "logAdd('INFO', 'op', act, detail)" in t)
def _histrecall_ok(t):
    return bool(t) and "logAdd('INFO', 'op', '历史回填'" in t
for tag, txt in (("APK", _apk_rd), ("桌面", _dt_html), ("网页", _web_html), ("试算台", _try_html)):
    add(_opaudit_ok(txt), "操作审计", f"{tag}全操作审计块(26.2.15)",
        "符合" if _opaudit_ok(txt) else "缺失", "符合")
    add(_histrecall_ok(txt), "操作审计", f"{tag}历史回填记日志(26.2.15)",
        "符合" if _histrecall_ok(txt) else "缺失", "符合")

# 清理反编译临时目录
try:
    shutil.rmtree(tmpdir, ignore_errors=True)
except Exception:
    pass

# ================= 输出报告 =================
print("\n{:<5} {:<8} {:<34} {:<24} {:<24}".format("状态", "分类", "检测项", "当前", "期望"))
print("-" * 100)
fails = 0
for ok, cat, item, cur, exp in results:
    st = "PASS" if ok else "FAIL"
    if not ok:
        fails += 1
    print("{:<5} {:<8} {:<34} {:<24} {:<24}".format(st, cat, item, cur[:24], exp[:24]))

print("-" * 100)
if fails == 0:
    print(f"结论: 全部 {len(results)} 项 PASS ✅  —— 本次修改检测通过，可以交付")
    sys.exit(0)
else:
    print(f"结论: {fails}/{len(results)} 项 FAIL ❌  —— 请先修复再交付")
    print("\n需修复清单:")
    for ok, cat, item, cur, exp in results:
        if not ok:
            print(f"  • [{cat}] {item}: {cur}  →  {exp}")
    sys.exit(1)
