#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""三端计算器 - 资源增量包发布工具。

设计要点（务必遵守，否则老客户端会坏）：
  * CalculatorRes.dat 永远是「四文件全量兼容包」，verify.json 的 res* 永远指向它。
    老客户端不读清单、走全量替换模型，下载它即可拿到完整四件套。
  * CalculatorResManifest.json 是独立 RSA 签名的清单，新客户端读它做增量补齐；
    老客户端完全忽略此文件 → 无需改 RESHIST1、不撑大 verify.json。
  * CalculatorRes_<ver>.dat 是「该版本实际改动的增量包」，f 字段标明含哪些文件。

模式：
  baseline <ver>              —— 用站点现有 CalculatorRes.dat 作为 <ver> 全量基线包
  inc      <ver> <codes...>   —— 发布增量包，codes 取 i/r/c/k

  codes: i=index.html  r=renderer.js  c=Calculator.js  k=icon.png
"""
import sys, os, io, json, hashlib, base64, zipfile, tempfile, shutil
from cryptography.hazmat.primitives import serialization, hashes
from cryptography.hazmat.primitives.asymmetric import padding

SITE = '/workspace/apk_verify_site'
SRC = '/tmp/resnew'
KEY_PATH = '/tmp/sign_key_plain.pk8'
# 26.2.6: 资源包收缩为仅计算内核 Calculator.js。
# index.html / renderer.js / icon.png 只随 APK 发布，不再进资源包通道。
# 老客户端走 check() 全量兜底，只覆盖 Calculator.js，不影响其计算。
FILE_MAP = {'c': 'Calculator.js'}
FILE_ORDER = ['c']

key = serialization.load_der_private_key(open(KEY_PATH, 'rb').read(), password=None)


def rsa_b64(payload):
    return base64.b64encode(key.sign(payload, padding.PKCS1v15(), hashes.SHA256())).decode()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def load_vj():
    return json.load(open(os.path.join(SITE, 'verify.json'), encoding='utf-8'))


def save_vj(vj):
    # 26.2.6: 保持单行压缩格式，避免老客户端 16KB 抓取上限被格式化空白撑爆
    open(os.path.join(SITE, 'verify.json'), 'w', encoding='utf-8').write(
        json.dumps(vj, ensure_ascii=False, separators=(',', ':')))


def ledger_pack(vj, ver):
    for e in vj.get('history', {}).get('res', []):
        if e.get('v') == ver and e.get('sha'):
            return {'v': ver, 'h': e['sha'], 's': e['size'], 'g': e['sig']}
    return None


def load_manifest():
    p = os.path.join(SITE, 'CalculatorResManifest.json')
    if not os.path.exists(p):
        return None
    return json.load(open(p, encoding='utf-8'))


def canon_of(packs):
    lines = ['RESMANIFEST1']
    for p in packs:
        lines.append('|'.join(['p', p['v'], p['h'], str(p['s']), p['g'], p['f']]))
    return ('\n'.join(lines) + '\n').encode('utf-8')


def sign_manifest(man):
    man['sig'] = rsa_b64(canon_of(man['packs']))
    return man


def write_manifest(man):
    json.dump(man, open(os.path.join(SITE, 'CalculatorResManifest.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=2)


def zip_bytes(entries):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        for arc, src in entries:
            z.write(src, arc)
    return buf.getvalue()


def baseline(ver):
    vj = load_vj()
    data = open(os.path.join(SITE, 'CalculatorRes.dat'), 'rb').read()
    h, s = sha(data), len(data)
    lp = ledger_pack(vj, ver)
    g = lp['g'] if lp else rsa_b64(data)
    if lp is not None and (lp['h'] != h or lp['s'] != s):
        raise SystemExit('CalculatorRes.dat 与账本记录不符，拒绝生成基线')
    pack = {'v': ver, 'h': h, 's': s, 'g': g, 'f': ''.join(FILE_ORDER)}
    man = {'schema': 'RESMANIFEST1', 'rv': ver, 'files': FILE_MAP, 'packs': [pack]}
    sign_manifest(man)
    write_manifest(man)
    with open(os.path.join(SITE, 'CalculatorRes_%s.dat' % ver), 'wb') as fp:
        fp.write(data)
    print('BASELINE', ver, h, s, 'f=' + pack['f'])
    print('  manifest.sig =', man['sig'][:32])


def inc(ver, codes):
    codes = [c for c in FILE_ORDER if c in codes]
    if not codes:
        raise SystemExit('没有有效的改动文件码')
    vj = load_vj()
    man = load_manifest()
    if man is None:
        raise SystemExit('先运行 baseline 建立清单')

    # 1) 增量包：只含本次改动的文件
    data_inc = zip_bytes([(FILE_MAP[c], os.path.join(SRC, FILE_MAP[c])) for c in codes])
    h_i, s_i, g_i = sha(data_inc), len(data_inc), rsa_b64(data_inc)
    f_i = ''.join(codes)

    # 2) 全量兼容包：把改动文件覆盖进当前全量快照
    tmp = tempfile.mkdtemp(prefix='resmerge_')
    try:
        with zipfile.ZipFile(io.BytesIO(open(os.path.join(SITE, 'CalculatorRes.dat'), 'rb').read())) as z:
            z.extractall(tmp)
        for c in codes:
            shutil.copy2(os.path.join(SRC, FILE_MAP[c]), os.path.join(tmp, FILE_MAP[c]))
        data_all = zip_bytes([(FILE_MAP[c], os.path.join(tmp, FILE_MAP[c])) for c in FILE_ORDER])
        h_a, s_a, g_a = sha(data_all), len(data_all), rsa_b64(data_all)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    # 3) 版本化增量包 + 刷新全量兼容包
    with open(os.path.join(SITE, 'CalculatorRes_%s.dat' % ver), 'wb') as fp:
        fp.write(data_inc)
    with open(os.path.join(SITE, 'CalculatorRes.dat'), 'wb') as fp:
        fp.write(data_all)
    with open(os.path.join(SITE, 'CalculatorRes.zip'), 'wb') as fp:
        fp.write(data_all)

    # 4) 清单追加本次增量条目（26.2.6: files 收缩为仅 c，历史 packs 保留兼容老客户端）
    man['rv'] = ver
    man['files'] = FILE_MAP
    man['packs'].append({'v': ver, 'h': h_i, 's': s_i, 'g': g_i, 'f': f_i})
    sign_manifest(man)
    write_manifest(man)

    # 5) verify.json：res* 指向全量包，账本追加，重签 resHistorySig
    vj['resVersion'] = ver
    vj['resSha256'] = h_a
    vj['resSize'] = s_a
    vj['resSignature'] = g_a
    vj['history']['res'].append({'v': ver, 'sha': h_a, 'size': s_a, 'sig': g_a})
    lines = ['RESHIST1']
    for e in vj['history']['res']:
        lines.append('|'.join(['res', e['v'], e['sha'], str(e['size']), e['sig']]))
    vj['resHistorySig'] = rsa_b64(('\n'.join(lines) + '\n').encode('utf-8'))
    save_vj(vj)
    print('INC', ver, 'f=' + f_i)
    print('  inc pack :', h_i, s_i)
    print('  full pack:', h_a, s_a)


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    mode, ver = sys.argv[1], sys.argv[2]
    if mode == 'baseline':
        baseline(ver)
    elif mode == 'inc':
        inc(ver, sys.argv[3:])
    else:
        raise SystemExit('未知模式: ' + mode)
