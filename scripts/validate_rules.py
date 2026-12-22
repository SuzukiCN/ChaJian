#!/usr/bin/env python3
"""ChaJian 规则自动校验：重复、四边一致、条数、红线域名、IP 规则，
并串联可达性审计、仓库范围扫描与单元测试（借鉴 ACL4SSR-Redux）。
每次推送由 GitHub Actions 运行；本地也可直接 python3 scripts/validate_rules.py
"""
import pathlib, re, sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent.parent
errors = []

def rules(path):
    out = []
    for line in (ROOT / path).read_text(encoding="utf-8").splitlines():
        s = line.strip().strip("'- ")
        # QUIC 逻辑规则归一化：AND,((PROTOCOL|NETWORK,UDP),(DST|DEST-PORT,443),(DOMAIN-SUFFIX,fqnovel.com)),REJECT-NO-DROP
        if re.match(r"AND,\(\((PROTOCOL|NETWORK),UDP\),\((DST|DEST)-PORT,443\),\(DOMAIN-SUFFIX,fqnovel\.com\)\),REJECT-NO-DROP", s):
            out.append(("AND-QUIC", "fqnovel.com", "REJECT-NO-DROP"))
            continue
        m = re.match(r"(DOMAIN-SUFFIX|DOMAIN-KEYWORD|DOMAIN|IP-CIDR|host-suffix|host-keyword|host|ip-cidr)\s*,\s*([^,]+?)\s*,\s*([A-Za-z]+)", s)
        if m:
            typ = m.group(1).upper().replace("HOST", "DOMAIN")
            out.append((typ, m.group(2).lower(), m.group(3).upper()))
    return out

def rewrites(path):
    out = []
    for line in (ROOT / path).read_text(encoding="utf-8").splitlines():
        s = line.strip().strip("'- ")
        if s.startswith("^http"):
            out.append(re.split(r"\s+(?:url\s+reject|_ reject|- reject)", s)[0])
    return out

FAN = {
    "QX": "FanQieNovel/Rule/FanQieNovelFL.snippet",
    "Loon": "FanQieNovel/Rule/FanQieNovelLoon.plugin",
    "Shadowrocket": "FanQieNovel/Rule/FanQieNovelShadowrocket.module",
    "Stash": "FanQieNovel/Rule/FanQieNovelStash.stoverride",
}
OKX = {
    "QX": "OKX/OKXQuantumultX.snippet",
    "Loon": "OKX/OKXLoon.plugin",
    "Shadowrocket": "OKX/OKXShadowrocket.module",
    "Stash": "OKX/OKXStash.stoverride",
}
RW = {
    "QX": "FanQieNovel/Rule/FanQieNovelCX.qxrewrite",
    "Loon": "FanQieNovel/Rule/FanQieNovelLoon.plugin",
    "Shadowrocket": "FanQieNovel/Rule/FanQieNovelShadowrocket.module",
    "Stash": "FanQieNovel/Rule/FanQieNovelStash.stoverride",
}
REDLINE = {"bytedance.com", "zijieapi.com", "i.snssdk.com", "is.snssdk.com",
           "fqnovelvod.com", "p3-reading-sign.fqnovelpic.com"}

def check_group(name, files):
    parsed = {k: rules(p) for k, p in files.items()}
    for k, v in parsed.items():
        dups = [x for x, c in Counter(v).items() if c > 1]
        if dups:
            errors.append(f"{name} {k} 有重复规则: {dups}")
        ips = [x for x in v if x[0] == "IP-CIDR"]
        if ips:
            errors.append(f"{name} {k} 含 IP 规则（2026-12-22 已决定删除）: {ips}")
    base = parsed["QX"]
    if name == "番茄脚本版":
        # 已知差异：QX 分流规则无 scoped UDP/QUIC 逻辑规则写法（官方仅全局 udp_drop_list），
        # fqnovel QUIC 拦截只在其余三边；校验三边都有、QX 没有，其余规则仍须四边一致。
        quic = ("AND-QUIC", "fqnovel.com", "REJECT-NO-DROP")
        for k, v in parsed.items():
            if k == "QX" and quic in v:
                errors.append("番茄脚本版 QX 不应含 QUIC 逻辑规则（QX 不支持）")
            if k != "QX" and quic not in v:
                errors.append(f"番茄脚本版 {k} 缺 fqnovel QUIC 拦截规则")
            parsed[k] = [x for x in v if x != quic]
        cmp_base = parsed["QX"]
        for k, v in parsed.items():
            if v != cmp_base:
                errors.append(f"{name} {k} 与 QX 不一致: 多 {sorted(set(v)-set(cmp_base))} 少 {sorted(set(cmp_base)-set(v))}")
        return cmp_base + [quic]
    for k, v in parsed.items():
        if v != base:
            errors.append(f"{name} {k} 与 QX 不一致: 多 {sorted(set(v)-set(base))} 少 {sorted(set(base)-set(v))}")
    return base

fan = check_group("番茄", FAN)
okx = check_group("OKX", OKX)
SCRIPT = {
    "QX": "FanQieNovel/Script/FanQieNovelQXScriptFL.snippet",
    "Loon": "FanQieNovel/Script/FanQieNovelLoonScript.plugin",
    "Shadowrocket": "FanQieNovel/Script/FanQieNovelShadowrocketScript.module",
    "Stash": "FanQieNovel/Script/FanQieNovelStashScript.stoverride",
}
script = check_group("番茄脚本版", SCRIPT)

bad = [x for x in fan + script if x[1] in REDLINE]
if bad:
    errors.append(f"番茄规则混入红线域名: {bad}")

rw = {k: rewrites(p) for k, p in RW.items()}
for k, v in rw.items():
    dups = [x for x, c in Counter(v).items() if c > 1]
    if dups:
        errors.append(f"重写 {k} 有重复: {dups}")
    if set(v) != set(rw["QX"]):
        errors.append(f"重写 {k} 与 QX 不一致: 多 {sorted(set(v)-set(rw['QX']))} 少 {sorted(set(rw['QX'])-set(v))}")

readme = (ROOT / "README.md").read_text(encoding="utf-8")
m = re.search(r"四边均为 (\d+) 条规则 \+ (\d+) 条重写", readme)
if not m or (int(m.group(1)), int(m.group(2))) != (len(fan), len(rw["QX"])):
    errors.append(f"README 番茄条数与实际不符: 实际 {len(fan)}+{len(rw['QX'])}")
m = re.search(r"OKX直连为 (\d+) 条", readme)
if not m or int(m.group(1)) != len(okx):
    errors.append(f"README OKX 条数与实际不符: 实际 {len(okx)}")

# 说明同步检查：README 里的 raw 链接必须对应仓库内真实文件，条数口径不许过期
for doc in ("README.md", "FanQieNovel/README.md", "FanQieNovel/Script/README.md", "FanQieNovel/Rule/README.md"):
    text = (ROOT / doc).read_text(encoding="utf-8")
    for link in re.findall(r"raw\.githubusercontent\.com/SuzukiCN/ChaJian/main/([^)\s`]+)", text):
        if not (ROOT / link).exists():
            errors.append(f"{doc} 链接指向不存在的文件: {link}")
    if "与 92 条规则版" in text or "与 88 条规则版" in text or "与 87 条规则版" in text:
        errors.append(f"{doc} 条数口径过期（应为 94 条规则版）")

# 串联审计/扫描/测试（已有 Actions 工作流只跑本脚本，一并覆盖）
import os, subprocess
for cmd in ([sys.executable, str(ROOT / "scripts/audit_rules.py")],
            [sys.executable, str(ROOT / "scripts/check_repo_scope.py")],
            [sys.executable, "-m", "unittest", "discover", "-s", str(ROOT / "tests"), "-q"]):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace",
                       env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    tail = (r.stdout + r.stderr).strip().splitlines()
    print(tail[-1] if tail else cmd[-1])
    if r.returncode != 0:
        errors.append(f"{cmd[-1]} 失败:\n" + "\n".join(tail[-15:]))

if errors:
    print("校验失败:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print(f"校验通过: 番茄规则版 {len(fan)} 条 + {len(rw['QX'])} 条重写, 脚本版 {len(script)} 条, OKX {len(okx)} 条, 四边一致无重复")
