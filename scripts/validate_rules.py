#!/usr/bin/env python3
"""ChaJian 规则自动校验：重复、四个客户端一致、条数、红线域名、IP 规则，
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
        m = re.match(r"(DOMAIN-SUFFIX|DOMAIN-KEYWORD|DOMAIN|IP-CIDR|host-suffix|host-keyword|host|ip-cidr)\s*,\s*([^,]+?)\s*,\s*([A-Za-z]+)", s)
        if m:
            typ = m.group(1).upper().replace("HOST", "DOMAIN")
            out.append((typ, m.group(2).lower(), m.group(3).upper()))
    return out

def rewrites(path):
    out = []
    for line in (ROOT / path).read_text(encoding="utf-8").splitlines():
        s = line.strip().strip("'- ")
        if s.startswith("^http") and re.search(r"(?:url\s+reject|_ reject|- reject)$", s):
            out.append(re.split(r"\s+(?:url\s+reject|_ reject|- reject)", s)[0])
    return out

FAN = {
    "QX": "FanQieNovel/FanQieNovelFL.snippet",
    "Loon": "FanQieNovel/FanQieNovelLoon.plugin",
    "Shadowrocket": "FanQieNovel/FanQieNovelShadowrocket.module",
    "Stash": "FanQieNovel/FanQieNovelStash.stoverride",
}
OKX = {
    "QX": "OKX/OKXQuantumultX.snippet",
    "Loon": "OKX/OKXLoon.plugin",
    "Shadowrocket": "OKX/OKXShadowrocket.module",
    "Stash": "OKX/OKXStash.stoverride",
}
RW = {
    "QX": "FanQieNovel/FanQieNovelCX.qxrewrite",
    "Loon": "FanQieNovel/FanQieNovelLoon.plugin",
    "Shadowrocket": "FanQieNovel/FanQieNovelShadowrocket.module",
    "Stash": "FanQieNovel/FanQieNovelStash.stoverride",
}
# 红线按类型判定：整后缀/宽关键词过滤 bytedance/zijieapi/fqnovelvod/snssdk 全域，
# 精确主机过滤 i/is/ichannel 测试项与封面图源。子域精确规则（如 ads.zijieapi.com）不在红线内。
REDLINE_SUFFIX = {"bytedance.com", "zijieapi.com", "fqnovelvod.com", "snssdk.com",
                  "i.snssdk.com", "is.snssdk.com", "ichannel.snssdk.com"}
REDLINE_KEYWORD = {"bytedance", "zijieapi", "fqnovelvod", "snssdk"}
REDLINE_EXACT = {"i.snssdk.com", "is.snssdk.com", "ichannel.snssdk.com",
                 "p3-reading-sign.fqnovelpic.com"}

def is_redline(rule):
    typ, val, _ = rule
    if typ == "DOMAIN-SUFFIX":
        return val in REDLINE_SUFFIX
    if typ == "DOMAIN-KEYWORD":
        return val in REDLINE_KEYWORD
    return val in REDLINE_EXACT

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
    for k, v in parsed.items():
        if v != base:
            errors.append(f"{name} {k} 与 QX 不一致: 多 {sorted(set(v)-set(base))} 少 {sorted(set(base)-set(v))}")
    return base

fan = check_group("番茄", FAN)
okx = check_group("OKX", OKX)

bad = [x for x in fan if is_redline(x)]
if bad:
    errors.append(f"番茄规则混入红线域名: {bad}")

rw = {k: rewrites(p) for k, p in RW.items()}
for k, v in rw.items():
    dups = [x for x, c in Counter(v).items() if c > 1]
    if dups:
        errors.append(f"重写 {k} 有重复: {dups}")
    if set(v) != set(rw["QX"]):
        errors.append(f"重写 {k} 与 QX 不一致: 多 {sorted(set(v)-set(rw['QX']))} 少 {sorted(set(rw['QX'])-set(v))}")

# 单脚本引用检查：四个客户端均指向同一 fanqie_filter.js URL 路径且版本参一致
SCRIPT_URL = re.compile(r"https://raw\.githubusercontent\.com/SuzukiCN/ChaJian/main/FanQieNovel/fanqie_filter\.js\?v=([A-Za-z0-9]+)")
versions = set()
for k, path in RW.items():
    text = (ROOT / path).read_text(encoding="utf-8")
    found = SCRIPT_URL.findall(text)
    if not found:
        errors.append(f"番茄 {k} 未引用 fanqie_filter.js 完整 URL（路径/版本参）")
    url_refs = re.findall(r"https?://\S*fanqie_filter\.js\S*", text)
    if len(url_refs) != len(found):
        errors.append(f"番茄 {k} 有 fanqie_filter.js URL 不是完整形式: {url_refs}")
    versions.update(found)
if len(versions) > 1:
    errors.append(f"fanqie_filter.js 版本参四个客户端不一致: {sorted(versions)}")
if not (ROOT / "FanQieNovel/fanqie_filter.js").exists():
    errors.append("fanqie_filter.js 不存在")

readme = (ROOT / "README.md").read_text(encoding="utf-8")
m = re.search(r"四个客户端均为 (\d+) 条规则 \+ (\d+) 条重写", readme)
if not m or (int(m.group(1)), int(m.group(2))) != (len(fan), len(rw["QX"])):
    errors.append(f"README 番茄条数与实际不符: 实际 {len(fan)}+{len(rw['QX'])}")
m = re.search(r"OKX直连为 (\d+) 条", readme)
if not m or int(m.group(1)) != len(okx):
    errors.append(f"README OKX 条数与实际不符: 实际 {len(okx)}")

# 说明同步检查：README 里的 raw 链接必须对应仓库内真实文件，条数口径不许过期
for doc in ("README.md", "FanQieNovel/README.md", "OKX/README.md", "Tip/README.md"):
    text = (ROOT / doc).read_text(encoding="utf-8")
    for link in re.findall(r"raw\.githubusercontent\.com/SuzukiCN/ChaJian/main/([^)\s`]+)", text):
        if not (ROOT / link).exists():
            errors.append(f"{doc} 链接指向不存在的文件: {link}")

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
print(f"校验通过: 番茄过滤 {len(fan)} 条 + {len(rw['QX'])} 条重写, OKX {len(okx)} 条, 四个客户端一致无重复")
